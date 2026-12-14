'use strict';
/* Le téléphone comme télécommande de la page tv.html (ou comme poste du prof dans un cours) :
   envoie la diapo, les sons, tient les scores des joueurs.
   tv.js fournit window.TVState() (écran en cours) et appelle ALRemote.sync() à chaque changement.
   Mode cours (R.cours) : le salon est créé par le prof, les élèves voient la diapo sur leur téléphone.
   Exercice « tout d'un coup » : TVState() renvoie m:'batch' (toutes les questions) et on corrige à la révélation. */
const ALRemote = (() => {
  const R = {on: false, room: null, tvAt: 0, players: {}, done: {}, timer: null, last: '', cours: false, id: '', hb: 0, kick: {}, other: null, res: null};

  const board = st => Object.values(R.players).map(p => {
    const e = {id: p.id, n: p.n, s: p.s, a: 0, ok: 0, b: 0};
    if (st && st.m === 'batch') {
      e.d = st.qs.filter(q => p.B && q.id in p.B).length;
      e.a = e.d === st.qs.length ? 1 : 0;
      if (st.shown) { e.c = p.c || 0; e.ok = e.c === st.qs.length ? 1 : 0; }
    } else if (st) {
      e.a = p.k === st.qid ? 1 : 0;
      e.ok = st.shown && p.k === st.qid && p.r ? 1 : 0;
      e.b = st.shown && p.k === st.qid && p.b ? 1 : 0;
    }
    return e;
  }).sort((a, b) => b.s - a.s);

  function scoreBatch(st) {
    const stats = st.qs.map(() => 0);
    Object.values(R.players).forEach(p => {
      p.c = 0;
      st.qs.forEach((q, j) => { if (p.B && q.id in p.B && TVCheck(p.B[q.id], q.id)) { p.c++; p.s++; stats[j]++; } });
    });
    R.res = {stats, n: Object.keys(R.players).length, total: st.qs.length};
  }

  function state() {
    const st = window.TVState && TVState(); if (!st) return null;
    const extra = {tid: R.id, ts: R.hb, cours: R.cours ? 1 : 0, kick: Object.keys(R.kick)};
    if (st.m === 'batch') {
      if (st.shown && !R.done[st.k]) { R.done[st.k] = 1; scoreBatch(st); }
      return Object.assign({}, st, extra, {board: board(st)});
    }
    // première révélation de la question : on corrige et on compte les points
    if (st.qid && st.shown && !R.done[st.qid]) {
      R.done[st.qid] = 1;
      Object.values(R.players).forEach(p => { p.b = 0; if (p.k === st.qid) { p.r = !!TVCheck(p.a); if (p.r) p.s++; } });
      // jeux de vitesse : le plus rapide parmi les bonnes réponses gagne 1 point de plus
      if (st.fast) { const ok = Object.values(R.players).filter(p => p.k === st.qid && p.r).sort((x, y) => x.t - y.t); if (ok.length) { ok[0].s++; ok[0].b = 1; } }
    }
    if (st.qid && !st.shown && R.done[st.qid]) delete st.pq; // question déjà corrigée : plus de réponses
    return Object.assign({}, st, extra, {board: board(st)});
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
    const n = st.board.length, batch = st.m === 'batch';
    const c = $('#tvCnt');
    if (c) c.textContent = batch ? (st.shown ? '' : n ? st.board.filter(p => p.a).length + ' / ' + n + ' ont terminé' : 'Personne n’a rejoint')
      : !st.pq ? '' : st.shown ? 'Réponse affichée' : n ? st.board.filter(p => p.a).length + ' / ' + n + ' ont répondu' : 'Personne n’a rejoint';
    if (R.cours) {
      e.className = 'ok'; e.style.cursor = 'pointer'; e.onclick = () => window.crsRoster && crsRoster();
      const wait = (st.pq || batch) && !st.shown && n;
      const fin = batch ? st.board.filter(p => p.a).length + '/' + n + ' ont terminé' : st.board.filter(p => p.a).length + '/' + n + ' ont répondu';
      e.textContent = '🎓 Cours · code ' + R.room.code + ' · ' + (n ? n + ' élève' + (n > 1 ? 's' : '') : 'personne n’a rejoint') + (wait ? ' · ' + fin : '') + ' · 👥';
      if (window.crsRefresh) crsRefresh();
      return;
    }
    const ok = Date.now() - R.tvAt < 13000;
    e.className = ok ? 'ok' : '';
    e.textContent = (ok ? '📺 Télé connectée' : '⏳ En attente de la télé… (code ' + R.room.code + ')')
      + (n ? ` · ${n} joueur${n > 1 ? 's' : ''}` : '') + (st.pq && !st.shown && n ? ` · ${st.board.filter(p => p.a).length}/${n} ont répondu` : '');
  }

  function style() {
    R.room.send('css', {css: $$('style').map(s => s.textContent).join('\n'), theme: document.documentElement.dataset.theme || ''}, true);
  }

  function onMsg(topic, m) {
    if (!m) return;
    // un autre prof actif dans ce salon (écran gardé par le relais) : il était là le premier
    if (topic === 'h') { if (m.tid && m.tid !== R.id && m.ts && Date.now() - m.ts < 15000 && m.m !== 'end') R.other = m; return; }
    if (m.t === 'tv') { if (m.c) style(); const was = Date.now() - R.tvAt < 13000; R.tvAt = Date.now(); if (!was) sync(); return; }
    const id = String(m.mid || '').slice(0, 12); if (!id || R.kick[id]) return;
    if (m.t === 'join') {
      if (m.c) style();
      const n = String(m.name || '').trim().slice(0, 14); if (!n) return;
      if (R.players[id]) R.players[id].n = n;
      else if (Object.keys(R.players).length < (R.cours ? 40 : 20)) { R.players[id] = {id, n, s: 0}; toast('🙋 ' + n + ' a rejoint'); }
      sync();
    } else if (m.t === 'ans') {
      const p = R.players[id], st = state(); if (!p || !st) return;
      if (st.m === 'batch') {
        if (!st.shown && st.qs.some(q => q.id === m.q)) { p.B = p.B || {}; if (!(m.q in p.B)) { p.B[m.q] = m.k; sync(); } }
      } else if (st.pq && !st.shown && m.q === st.qid && p.k !== st.qid) { p.k = st.qid; p.a = m.k; p.r = false; p.t = Date.now(); sync(); }
    }
  }

  // sons : la télé les joue (le téléphone reste muet) ; en cours, le prof entend aussi, et les élèves
  const realSay = say, realStop = stopAudio;
  say = (text, opts) => {
    if (R.on && R.room) R.room.send('s', {k: text.startsWith('q:') ? text : fnv(normT(text)), t: text, r: S.set.rate || 1});
    return realSay(text, opts);
  };
  stopAudio = () => { if (R.on && R.room) R.room.send('s', {stop: 1}); realStop(); };

  async function start(code, opts = {}) {
    code = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (!ALNet.codeOk(code)) { toast('Code invalide : 5 lettres et 1 chiffre'); return false; }
    if (R.on) stop();
    R.id = Math.random().toString(36).slice(2, 10); R.other = null; R.kick = {}; R.cours = !!opts.cours; R.res = null;
    if (!opts.quiet) toast(R.cours ? 'Création du cours…' : 'Connexion à la télé…');
    const room = await ALNet.join(code, ['c', 'h'], onMsg, () => { R.last = ''; if (R.room) { style(); sync(); } });
    if (!room) { R.cours = false; if (!opts.quiet) toast('Impossible de joindre le relais : vérifie internet'); return false; }
    await new Promise(r => setTimeout(r, 1200)); // le relais renvoie l'écran gardé s'il y en a un
    if (R.other) { room.mq.close(); R.other = null; R.cours = false; toast('🎓 Un autre prof anime déjà ce salon : il était là le premier'); return false; }
    Object.assign(R, {on: true, room, tvAt: 0, players: {}, done: {}, last: '', hb: Date.now()});
    try { localStorage.setItem('alif_tvcode', code); } catch (e) {}
    AU.muted = !R.cours; style();
    clearInterval(R.timer); R.timer = setInterval(() => { R.hb = Date.now(); R.last = ''; sync(); }, 5000);
    return true;
  }

  // Cours : crée un salon neuf, le créateur en est le prof
  async function create() {
    toast('Création du cours…');
    for (const i of [0, 1, 2].sort(() => Math.random() - .5)) if (await start(ALNet.newCode(i), {cours: true, quiet: true})) return R.room.code;
    toast('Impossible de joindre le relais : vérifie internet'); return '';
  }

  function stop() {
    if (!R.on) return;
    const room = R.room; clearInterval(R.timer);
    const fin = {m: 'end', cours: R.cours ? 1 : 0, tid: R.id, board: board(null)};
    R.on = false; R.room = null; AU.muted = false; R.cours = false;
    room.send('h', fin, false); room.send('h', null, true); room.send('css', null, true);
    setTimeout(() => room.mq.close(), 800);
  }

  function kick(id) { R.kick[id] = 1; delete R.players[id]; R.last = ''; sync(); }

  return {start, create, stop, sync, kick,
    list: () => Object.values(R.players).sort((a, b) => b.s - a.s),
    get results() { return R.res; },
    get on() { return R.on; }, get cours() { return R.cours; }, get code() { return R.room ? R.room.code : ''; },
    get count() { return Object.keys(R.players).length; }};
})();
