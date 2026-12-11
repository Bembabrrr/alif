'use strict';
/* Le téléphone comme télécommande de la page tv.html : envoie la diapo, les sons, tient les scores des joueurs.
   tv.js fournit window.TVState() (écran en cours) et appelle ALRemote.sync() à chaque changement. */
const ALRemote = (() => {
  const R = {on: false, room: null, tvAt: 0, players: {}, done: {}, timer: null, last: ''};

  const board = st => Object.values(R.players)
    .map(p => ({id: p.id, n: p.n, s: p.s, a: st && p.k === st.qid ? 1 : 0, ok: st && st.shown && p.k === st.qid && p.r ? 1 : 0, b: st && st.shown && p.k === st.qid && p.b ? 1 : 0}))
    .sort((a, b) => b.s - a.s);

  function state() {
    const st = window.TVState && TVState(); if (!st) return null;
    // première révélation de la question : on corrige et on compte les points
    if (st.qid && st.shown && !R.done[st.qid]) {
      R.done[st.qid] = 1;
      Object.values(R.players).forEach(p => { p.b = 0; if (p.k === st.qid) { p.r = !!TVCheck(p.a); if (p.r) p.s++; } });
      // jeux de vitesse : le plus rapide parmi les bonnes réponses gagne 1 point de plus
      if (st.fast) { const ok = Object.values(R.players).filter(p => p.k === st.qid && p.r).sort((x, y) => x.t - y.t); if (ok.length) { ok[0].s++; ok[0].b = 1; } }
    }
    if (st.qid && !st.shown && R.done[st.qid]) delete st.pq; // question déjà corrigée : plus de réponses
    return Object.assign({}, st, {board: board(st)});
  }

  function sync() {
    if (!R.on || !R.room) return;
    const st = state(); if (!st) return;
    const j = JSON.stringify(st);
    if (j !== R.last) { R.last = j; R.room.send('h', st, true); }
    status(st);
  }

  function status(st) {
    const root = $('#tv'); if (!root) return;
    let e = $('#tvLink'); if (!e) { root.insertAdjacentHTML('afterbegin', '<div id="tvLink"></div>'); e = $('#tvLink'); }
    const ok = Date.now() - R.tvAt < 13000, n = st.board.length;
    const c = $('#tvCnt'); if (c) c.textContent = !st.pq ? '' : st.shown ? 'Réponse affichée' : n ? st.board.filter(p => p.a).length + ' / ' + n + ' ont répondu' : 'Personne n’a rejoint';
    e.className = ok ? 'ok' : '';
    e.textContent = (ok ? '📺 Télé connectée' : '⏳ En attente de la télé… (code ' + R.room.code + ')')
      + (n ? ` · ${n} joueur${n > 1 ? 's' : ''}` : '') + (st.pq && !st.shown && n ? ` · ${st.board.filter(p => p.a).length}/${n} ont répondu` : '');
  }

  function style() {
    R.room.send('css', {css: $$('style').map(s => s.textContent).join('\n'), theme: document.documentElement.dataset.theme || ''}, true);
  }

  function onMsg(topic, m) {
    if (!m) return;
    if (m.t === 'tv') { if (m.c) style(); const was = Date.now() - R.tvAt < 13000; R.tvAt = Date.now(); if (!was) sync(); return; }
    const id = String(m.mid || '').slice(0, 12); if (!id) return;
    if (m.t === 'join') {
      if (m.c) style();
      const n = String(m.name || '').trim().slice(0, 14); if (!n) return;
      if (R.players[id]) R.players[id].n = n;
      else if (Object.keys(R.players).length < 20) { R.players[id] = {id, n, s: 0}; toast('🙋 ' + n + ' a rejoint'); }
      sync();
    } else if (m.t === 'ans') {
      const p = R.players[id], st = state();
      if (p && st && st.pq && !st.shown && m.q === st.qid && p.k !== st.qid) { p.k = st.qid; p.a = m.k; p.r = false; p.t = Date.now(); sync(); }
    }
  }

  // sons : la télé les joue, le téléphone reste muet (il garde le rythme de la lecture auto)
  const realSay = say, realStop = stopAudio;
  say = (text, opts) => {
    if (R.on && R.room) R.room.send('s', {k: text.startsWith('q:') ? text : fnv(normT(text)), t: text, r: S.set.rate || 1});
    return realSay(text, opts);
  };
  stopAudio = () => { if (R.on && R.room) R.room.send('s', {stop: 1}); realStop(); };

  async function start(code) {
    code = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (!ALNet.codeOk(code)) { toast('Code invalide : 5 lettres et 1 chiffre'); return false; }
    if (R.on) stop();
    toast('Connexion à la télé…');
    const room = await ALNet.join(code, ['c'], onMsg, () => { R.last = ''; if (R.room) { style(); sync(); } });
    if (!room) { toast('Impossible de joindre le relais : vérifie internet'); return false; }
    Object.assign(R, {on: true, room, tvAt: 0, players: {}, done: {}, last: ''});
    try { localStorage.setItem('alif_tvcode', code); } catch (e) {}
    AU.muted = true; style();
    clearInterval(R.timer); R.timer = setInterval(() => { R.last = ''; sync(); }, 5000);
    return true;
  }

  function stop() {
    if (!R.on) return;
    const room = R.room; clearInterval(R.timer);
    R.on = false; R.room = null; AU.muted = false;
    room.send('h', {m: 'end'}, false); room.send('h', null, true); room.send('css', null, true);
    setTimeout(() => room.mq.close(), 800);
  }

  return {start, stop, sync, get on() { return R.on; }, get count() { return Object.keys(R.players).length; }};
})();
