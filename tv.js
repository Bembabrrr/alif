'use strict';
/* ---------- Mode TV ----------
   Pour la recopie d'écran du téléphone sur la télé. Tout passe par un seul lecteur de « diapos » :
   {h: html, s: [sons], rep: 1 si une réponse reste à révéler, as: son de la réponse}
   Dans le html : .ans = caché jusqu'à la réponse, .ok = mis en vert à la réponse. */
(() => {
const css = document.createElement('style');
css.textContent = `
#tv{position:fixed;inset:0;z-index:30;background:var(--bg);background-image:var(--pat);display:flex;flex-direction:column;
  padding:2vh max(4vw,env(safe-area-inset-right)) 2vh max(4vw,env(safe-area-inset-left))}
#tv .tvtop{display:flex;align-items:center;gap:2vw;color:var(--gold);font:700 5vh/1.2 'Amiri',Georgia,serif}
#tv .tvtop b{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#tv .tvtop span{font:700 4vh system-ui,sans-serif;color:var(--mut)}
#tv .stage{flex:1;min-height:0;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:safe center;text-align:center;font-size:6vh;line-height:1.35}
#tv .stage>div{width:100%}
#tv .bar2{display:flex;gap:2vw;justify-content:center;padding-top:1.5vh}
#tv .bar2 button,#tv .tvx{background:var(--card);border:2px solid var(--gold);border-radius:99px;font-weight:700;font-size:4.5vh;padding:1.6vh 3vw;min-width:12vw}
#tv .bar2 button.go{background:var(--gold);color:var(--onGold)}
#tv .bar2 button.on{background:var(--ok);border-color:var(--ok);color:#06261f}
#tv .bar2 button:disabled{opacity:.3}
#tv .tvx{font-size:3.5vh;padding:1vh 2.5vw;min-width:0}
#tv .menu{flex:1;min-height:0;overflow-y:auto;display:grid;grid-template-columns:repeat(3,1fr);gap:2.5vh 2vw;align-content:safe center;padding:2vh 0}
#tv .menu button{background:var(--card);border:2px solid var(--line);border-radius:4vh;padding:3vh 1.5vw;font-size:4.5vh;font-weight:700;line-height:1.25;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1vh;min-height:22vh}
#tv .menu button i{font-style:normal;font-size:9vh;line-height:1.35;color:var(--gold)}
#tv .menu button small{font-size:3vh;font-weight:500;color:var(--mut)}
#tv .stage .ar,#tv .stage .qr{line-height:1.5}
#tv .xl{font-size:4.6em;line-height:1.35!important}
#tv .lg{font-size:2.6em}
#tv .md{font-size:1.7em}
#tv .sub{color:var(--mut);font-size:.8em}
#tv .gold{color:var(--gold)}
#tv .forms{display:flex;direction:rtl;justify-content:center;gap:3vw}
#tv .forms div{background:var(--card);border:1px solid var(--line);border-radius:3vh;padding:0 2.5vw;min-width:15vw}
#tv .forms small{display:block;direction:ltr;font-size:.55em;color:var(--mut);padding-bottom:.4em}
#tv .grid{display:flex;flex-wrap:wrap;justify-content:center;gap:2vh 2vw}
#tv .grid>div{background:var(--card);border:3px solid var(--line);border-radius:3vh;padding:.2em .8em;min-width:20vw}
#tv .rain{position:relative;height:38vh;overflow:hidden;margin:1vh auto;width:80%;border-radius:3vh;background:rgba(0,0,0,.18)}
#tv .rain .drop{position:absolute;top:0;font-size:1.3em;line-height:1.3;transform:translateX(-50%);animation:rfall 6s linear infinite;border:3px solid transparent;border-radius:2vh;padding:0 .4em}
@keyframes rfall{from{top:-45%}to{top:100%}}
#tv .tvl{display:inline-flex;flex-direction:column;align-items:center;margin:0 1.4vw}
#tv .tvl small{font-size:.32em;color:var(--mut);line-height:1.2}
#tv.hideL .hl{visibility:hidden}
#tv .ans{visibility:hidden}
#tv .shown .ans{visibility:visible}
#tv .shown .ok{border-color:var(--ok);background:var(--okl)}
#tv .lesson{max-width:88vw;margin:0 auto}
#tv .lesson .card,#tv .lesson .rule,#tv .lesson .warn{margin:.4em 0}
#tv .lesson [style*="font-size"],#tv .lesson .big-ar{font-size:1.5em!important}
#tv .lesson .small,#tv .lesson .mut{font-size:.85em}
#tv .lesson .row{justify-content:center}
#tv .turn{display:none;position:absolute;inset:0;z-index:2;background:var(--bg);align-items:center;justify-content:center;text-align:center;flex-direction:column;gap:20px;font-size:22px;padding:30px}
@media (orientation:portrait){#tv .turn{display:flex}}
#tv.rem{padding:calc(var(--sat,0px) + 10px) 12px calc(var(--sab,0px) + 10px)}
#tv.rem .turn{display:none}
#tv.rem .tvtop{font-size:22px}
#tv.rem .tvtop span{font-size:15px}
#tv.rem .tvx{font-size:15px;padding:8px 14px}
#tv.rem .menu{grid-template-columns:repeat(2,1fr);gap:10px;align-content:start}
#tv.rem .menu button{font-size:16px;min-height:110px;padding:12px 6px;border-radius:18px}
#tv.rem .menu button i{font-size:30px}
#tv.rem .menu button small{font-size:12px}
#tv.rem .stage{font-size:20px;overflow:auto}
#tv.rem .bar2{flex-wrap:wrap;gap:8px}
#tv.rem .bar2 button{font-size:17px;padding:14px 12px;min-width:64px}
#tv.rem .bar2 button.go{flex:1 0 100%}
#tvLink{text-align:center;font-size:13px;color:var(--mut);padding:0 0 8px}
#tvLink.ok{color:var(--gold);font-weight:700}
`;
document.head.appendChild(css);

const T = {on: false, menus: [], deck: null, i: 0, auto: false, tok: 0, lock: null};
const sleep = ms => new Promise(r => setTimeout(r, ms));
const arSize = t => { const n = strip(t).length; return n <= 5 ? 'xl' : n <= 14 ? 'lg' : 'md'; };
const big = (t, cls) => `<div class="ar ${cls || arSize(t)}">${esc(t)}</div>`;
const grid = (items, cls = '') => `<div class="grid ${cls}">${items.join('')}</div>`;

/* ----- Diapos ----- */
const letterSlide = l => ({s: [l.arName], h: `<div class="ar xl gold">${l.ar}</div>
  <div class="md"><b>${esc(l.fr)}</b> <span class="sub">son : ${esc(l.sound)}</span></div>
  <div class="forms ar">${[0, 1, 2, 3].map(p => `<div><span class="md">${form(l, p)}</span><small>${POS[p]}</small></div>`).join('')}</div>`});
const sylSlide = (l, long) => {
  const f = long ? sylLong : syl;
  return {s: ['a', 'i', 'u'].map(v => f(l, v)), h: `<div class="forms ar">${['a', 'i', 'u'].map(v => `<div data-say="${esc(f(l, v))}"><span class="lg">${f(l, v)}</span><small>${esc(sylTr(l, v, long))}</small></div>`).join('')}</div>`};
};
const wordSlide = (w, tr) => ({s: [w], h: `${big(w)}${tr ? `<div class="md sub">${esc(tr)}</div>` : ''}`});

// Une leçon écrite → des diapos : un mot géant par exemple, le texte regroupé
function lessonSlides(id) {
  const le = LESSONS.find(x => x.id === id);
  if (le.letters !== undefined) return LSET[le.letters].map(letterSlide);
  const box = document.createElement('div'); box.innerHTML = lessonHTML(id);
  const out = []; let txt = '';
  const flush = () => { if (txt) out.push({s: [], h: `<div class="lesson">${txt}</div>`}); txt = ''; };
  for (const el of box.children) {
    if (el.matches('.chips')) {
      flush();
      const letters = $$('[data-letter]', el);
      if (letters.length) out.push({s: [], h: grid(letters.map(c => `<div class="ar md">${LID[c.dataset.letter].ar}</div>`))});
      else $$('[data-say]', el).forEach(c => out.push(wordSlide(c.dataset.say, $('small', c).textContent)));
    } else if (el.matches('table')) {
      flush();
      if ($('[data-letter]', el)) L.forEach(l => out.push(letterSlide(l)));
      else L.forEach(l => out.push(sylSlide(l)));
    } else {
      if (el.matches('h3, .card') || txt.length > 380) flush();
      if (!/Touche/.test(el.textContent)) txt += el.outerHTML;
    }
  }
  flush();
  return out;
}

// Une question des exercices (mcq, tap, build, match, order) → question puis réponse
// Ce que voient et font les joueurs (pq) et la solution (sol, envoyée seulement à la révélation)
function qPlayers(q) {
  if (q.type === 'mcq') return {sol: q.opts.findIndex(o => o.ok), pq: {t: 'mcq', p: q.prompt, ph: q.ph || '', au: !!q.audio, big: q.big || '', bc: q.qr ? 'qr' : 'ar', html: q.html || '', two: !!q.two,
    o: q.opts.map(o => ({t: o.t, c: (o.ar ? 'ar ' : '') + (o.qr ? 'qr' : '')}))}};
  if (q.type === 'tap') {
    const U = units(q.word), sol = U.map((u, i) => i).filter(i => q.tset.includes(U[i].b));
    return {sol, pq: {t: 'tap', p: tapWho(q, 'Touche') + ' dans ce mot', html: wordSpans(q.word)}};
  }
  if (q.type === 'build') {
    const target = [...strip(q.word)].filter(isLetter), split = q.mode === 'split';
    const pool = shuffle(target.concat(pick(L.map(l => l.ar).filter(c => !target.includes(c)), 2)));
    return {sol: target.join(''), pq: {t: 'build', nm: tnMap(pool), sp: split, p: split ? 'Détache les lettres de ce mot, dans l’ordre (on commence à droite !)' : 'Construis le mot : « ' + q.meaning + ' »', w: split ? q.word : '', pool, n: target.length}};
  }
  if (q.type === 'match') return {sol: null, pq: {t: 'match', p: q.prompt,
    L: shuffle(q.pairs.map((p, i) => ({t: p[0], ar: !!p[2], i}))), R: shuffle(q.pairs.map((p, i) => ({t: p[1], ar: !!p[3], i})))}};
  const pool = shuffle(q.seq.map((l, i) => ({a: l.ar, i})));
  return {sol: q.seq.map(l => l.ar).join(' '), pq: {t: 'order', nm: tnMap(pool.map(x => x.a)), p: 'Remets ces lettres dans l’ordre de l’alphabet (la première à droite)', pool: pool.map(x => x.a), ids: pool.map(x => x.i), n: pool.length}};
}
// La réponse d'un joueur est-elle bonne ? (pour la diapo en cours)
window.TVCheck = (a, qid) => {
  const sl = T.deck && (qid ? T.deck.find(s => s.qid === qid) : T.deck[T.i]); if (!sl || !sl.pq) return false;
  const p = sl.pq, s = sl.sol;
  if (p.t === 'mcq' || p.t === 'rain') return a === s;
  if (p.t === 'tap') return Array.isArray(a) && JSON.stringify(a.map(Number).sort((x, y) => x - y)) === JSON.stringify(s);
  if (p.t === 'build') return a === s;
  if (p.t === 'match') return !!a && a.d === p.L.length && a.e <= 1;
  return Array.isArray(a) && a.length === p.n && a.every((k, j) => p.ids[k] === j);
};
// Une lettre sur la télé, avec son nom et sa phonétique dessous
const tvTile = c => { const l = LBYCH[c]; return `<span class="tvl"><span class="ar">${c}</span>${l ? `<small>${esc(l.fr)}${S.set.hidepr ? '' : ' · ' + esc(PHON[l.id].split(' (')[0])}</small>` : ''}</span>`; };
// nom + phonétique de chaque lettre d'une liste, pour les tuiles des joueurs
const tnMap = cs => Object.fromEntries([...new Set(cs)].map(c => { const l = LBYCH[c]; return [c, l ? l.fr + (S.set.hidepr ? '' : ' · ' + PHON[l.id].split(' (')[0]) : '']; }));
function qSlide(q) { return Object.assign(qSlide0(q), qPlayers(q)); }
function qSlide0(q) {
  if (q.type === 'mcq') {
    const s = q.audio ? [q.audio] : [];
    return {rep: 1, s, as: q.say || q.audio, h: `<div>${esc(q.prompt)}${q.ph ? `<span class="pr"> (${esc(q.ph)})</span>` : ''}</div>
      ${q.audio ? '<div class="lg">🔊</div>' : ''}${q.big ? `<div class="${q.qr ? 'qr' : 'ar'} lg">${esc(q.big)}</div>` : ''}${q.html ? `<div class="md">${q.html}</div>` : ''}
      ${grid(q.opts.map(o => `<div class="${o.ok ? 'ok' : ''} ${o.ar ? 'ar md' : ''} ${o.qr ? 'qr' : ''}">${esc(o.t)}</div>`))}
      ${q.why ? `<div class="ans sub">${esc(q.why)}</div>` : ''}`};
  }
  if (q.type === 'tap') {
    const has = u => q.tset.includes(u.b), n = units(q.word).filter(has).length;
    return {rep: 1, s: [q.word], as: q.word, h: `<div>${tapWho(q, 'Trouvez')} dans ce mot</div>
      <div class="word ar xl">${wordSpans(q.word, {cls: (i, u) => has(u) ? 'mark' : ''})}</div>
      <div class="ans">${n ? `Il y en a <b>${n}</b>` : 'Il n’y en a pas !'}</div>`};
  }
  if (q.type === 'build') {
    const letters = [...strip(q.word)].filter(isLetter), split = q.mode === 'split';
    return {rep: 1, s: split ? [] : [q.word], as: q.word, h: split
      ? `<div>Quelles lettres voyez-vous, dans l’ordre ?</div>${big(q.word)}<div class="ans ar lg gold">${letters.map(tvTile).join('')}</div>`
      : `<div>Formez le mot « <b>${esc(q.meaning)}</b> »</div><div class="ar lg hl">${shuffle(letters).map(tvTile).join('')}</div><div class="ans ar xl gold">${esc(q.word)}</div>`};
  }
  if (q.type === 'match') {
    const right = shuffle(q.pairs.map(p => p[1]));
    return {rep: 1, s: [], h: `<div>${esc(q.prompt)}</div>${grid(q.pairs.map(p => `<div class="ar md">${esc(p[0])}</div>`))}<div style="height:2vh"></div>${grid(right.map(t => `<div class="ar md">${esc(t)}</div>`))}
      <div class="ans md ar gold">${q.pairs.map(p => `${esc(p[0])} ← ${esc(p[1])}`).join(' &nbsp; ')}</div>`};
  }
  return {rep: 1, s: [], h: `<div>Dans quel ordre sont ces lettres dans l’alphabet ?</div><div class="ar lg">${shuffle(q.seq).map(l => l.ar).join('   ·   ')}</div>
    <div class="ans ar lg gold">${q.seq.map(l => l.ar).join('   ·   ')}</div>`};
}

// Récupère les questions d'un exercice existant sans ouvrir la séance du téléphone
function capture(run) {
  const real = runSession; let got = null;
  runSession = c => { got = c; };
  try { run(); } finally { runSession = real; }
  return got ? got.qs : [];
}

function exoDeck(it) {
  if (it.id === 'combine') {
    const C = D.COMBINE;
    return [{rep: 1, s: [], h: `<div>Formez <b>${C.words.length} mots</b> avec ces 3 lettres</div><div class="ar xl gold">${C.letters.join(' ')}</div>${grid(C.words.map(w => `<div class="ar md"><span class="ans">${esc(w)}</span></div>`))}`}];
  }
  const r = D.READ.find(x => x.id === it.id);
  if (r) return r.w.split(' ').map(w => ({rep: 1, s: [], as: w, h: `<div>Lisez ce mot</div>${big(w)}<div class="ans md gold">${hasVowels(w) ? esc(translit(w)) : '🔊'}</div>`}));
  return capture(it.run).map(qSlide);
}

const quranSlides = s => s.v.map((v, i) => ({s: [v[3] ? 'q:' + v[3] : v[0]], h: `<div class="qr ${v[0].length < 40 ? 'lg' : 'md'}">${esc(v[0])}</div>
  <div class="gold"><i>${esc(v[1])}</i></div><div class="sub">${esc(v[2])}</div>`}));

// Pluie de lettres en multijoueur : la télé dit une lettre, les lettres tombent, les joueurs touchent la bonne sur leur téléphone
function rainSlides(n) {
  const out = [];
  for (let r = 0; r < n; r++) {
    const k = Math.min(5, 3 + Math.floor(r / 3)), ls = pick(LP(), k), t = ls[rnd(k)];
    out.push({rep: 1, s: [t.arName], as: t.arName, sol: ls.indexOf(t),
      pq: {t: 'rain', p: '🌧️ Une lettre est annoncée : écoute, puis touche-la dans la pluie !', au: true, o: ls.map(l => ({t: l.ar, c: 'ar'}))},
      h: `<div>🌧️ Écoutez : quelle lettre est annoncée ?</div><div class="lg">🔊</div><div class="rain">${ls.map((l, i) => `<span class="drop ar ${l === t ? 'ok' : ''}" style="left:${(i + .5) / k * 100}%;animation-delay:${(i * 1.1).toFixed(1)}s">${l.ar}</span>`).join('')}</div><div class="ans sub">${esc(t.fr)} ${t.ar}</div>`});
  }
  return out;
}
// Paires en multijoueur : chaque joueur relie les paires sur son téléphone
function pairSlides(n) {
  const out = [];
  for (let r = 0; r < n; r++) {
    const pool = r % 2 ? LP().filter(l => l.join) : LP(), ls = pick(pool.length >= 4 ? pool : L, 5);
    const forme = r % 2 && ls.every(l => l.join);
    const pairs = ls.map(l => { const p = 1 + rnd(3); return forme ? [l.ar, form(l, p), true, true] : [l.ar, l.fr, true, false]; });
    const s = qSlide(qMatch(pairs, forme ? 'Relie chaque lettre à l’une de ses formes' : 'Relie chaque lettre à son nom'));
    out.push(s);
  }
  return out;
}

function vfSlides(n) {
  return pick(LP(), n).map(l => {
    const truth = Math.random() < .5, o = truth ? l : twinOf(l) || pick(L.filter(x => x !== l), 1)[0];
    return {rep: 1, s: [], as: l.arName, sol: truth ? 0 : 1, pq: {t: 'mcq', p: 'Cette lettre s’appelle « ' + o.fr + ' ». Vrai ou faux ?', au: false, big: l.ar, bc: 'ar', html: '', two: true, o: [{t: 'Vrai', c: ''}, {t: 'Faux', c: ''}]}, h: `<div class="ar xl">${l.ar}</div><div>Cette lettre s’appelle <b>${esc(o.fr)}</b>. Vrai ou faux ?</div>
      <div class="ans md gold">${truth ? '✓ Vrai' : `✗ Faux : c’est ${esc(l.fr)}`}</div>`};
  });
}

// QCM d'écoute : lettres, syllabes puis mots, 4 réponses, la voix est jouée par la télé
function listenSlides() {
  const ls = pick(LP(), Math.min(6, LP().length)), words = READ_POOL().filter(hasVowels);
  const qs = ls.map(l => qLetterAudio(l, LP().length >= 4 ? LP() : L));
  pick(L.slice(1), 3).forEach(l => qs.push(qSylAudio(l, Math.random() < .5)));
  pick(words, 3).forEach(w => qs.push(qHearWord(w, words)));
  return qs.map(q => { q.two = 0; return qSlide(q); });
}
const quizSlides = qs => pick(qs, 12).map(qSlide);

/* ----- Menus ----- */
// item : [icône, titre, sous-titre, action]
const rootMenu = () => ({title: 'Alif · Mode TV', items: [
  ['أ', 'Les lettres', 'Alphabet et syllabes', () => openMenu(lettersMenu())],
  ['📖', 'Le cours', `${LESSONS.length} leçons`, () => openMenu({title: 'Le cours', items: LESSONS.map(l => [l.ic, l.title, '', () => play(l.title, lessonSlides(l.id))])})],
  ['☪', 'Coran & prières', 'Écouter et répéter', () => openMenu({title: 'Coran & prières', items: D.QURAN.map(s => [s.ar, s.title, `${s.v.length} lignes`, () => play(s.title, quranSlides(s))])})],
  ['⚡', 'Jeux en famille', 'On répond tous ensemble', () => openMenu(gamesMenu())],
  ['✎', 'Exercices', 'Ceux du livret', () => openMenu({title: 'Exercices', items: EXOS.flatMap(g => g.items).filter(it => it.id !== 'write').map(it => [it.ic, it.t, it.s, () => play(it.t, exoDeck(it))])})]
]});
const lettersMenu = () => ({title: 'Les lettres', items: [
  ['أ ب ت', 'L’alphabet', plActive() ? 'Liste « ' + plActive().n + ' »' : '28 lettres et leurs formes', () => play('L’alphabet', LP().map(letterSlide))],
  ['بَ', 'Voyelles brèves', 'ba, bi, bou', () => play('Voyelles brèves', L.slice(1).map(l => sylSlide(l)))],
  ['بَا', 'Voyelles longues', 'bâ, bî, boû', () => play('Voyelles longues', L.slice(1).map(l => sylSlide(l, 1)))]
]});
const gamesMenu = () => ({title: 'Jeux en famille' + (plActive() ? ' · ' + plActive().n : ''), items: [
  ['🌧️', 'Pluie de lettres', 'Les lettres tombent · touche la bonne sur ton téléphone', () => play('Pluie de lettres', rainSlides(10))],
  ['🔗', 'Jeu des paires', 'Chacun relie les paires sur son téléphone', () => play('Jeu des paires', pairSlides(6))],
  ['؟', 'Quelle est cette lettre ?', '', () => play('Quelle est cette lettre ?', quizSlides(LP().map(l => qLetterName(l, LP()))))],
  ['🎧', 'QCM d’écoute', 'La voix dit, chacun choisit sur son téléphone', () => play('QCM d’écoute', listenSlides())],
  ['✓✗', 'Vrai ou faux', '', () => play('Vrai ou faux', vfSlides(12))],
  ['ٮ', 'Les points', 'Les lettres jumelles', () => play('Les points', capture(pointsGame).map(qSlide))],
  ['🔨', 'Construis le mot', 'Assemble les lettres', () => play('Construis le mot', capture(buildGame).map(qSlide))],
  ['✂️', 'Déconstruis le mot', 'Détache les lettres', () => play('Déconstruis le mot', capture(deconGame).map(qSlide))],
  ['أ ب', 'L’ordre de l’alphabet', '', () => play('L’ordre de l’alphabet', capture(ordreGame).map(qSlide))],
  ['☪', 'Quiz du Coran', 'Une sourate au hasard', () => { const s = pick(D.QURAN, 1)[0]; play('Quiz : ' + s.title, capture(() => quranQuiz(s.id)).map(qSlide)); }]
]});

const root = () => $('#tv');
const turnHint = '<div class="turn"><div style="font-size:60px">📱↻</div><div>Tourne le téléphone en <b>paysage</b></div><button class="btn sec" data-tv="exit">Quitter le mode TV</button></div>';

function showMenu() {
  const m = T.menus[T.menus.length - 1];
  halt(); T.deck = null; T.batch = false;
  root().innerHTML = `<div class="tvtop"><b>${esc(m.title)}</b><button class="tvx" data-tv="back">${T.menus.length > 1 ? '‹ Retour' : '✕ Quitter'}</button></div>
    <div class="menu">${m.items.map(([ic, t, s], k) => `<button data-tv="item" data-k="${k}"><i class="ar">${esc(ic)}</i>${esc(t)}${s ? `<small>${esc(s)}</small>` : ''}</button>`).join('')}</div>${turnHint}`;
  ALRemote.sync();
}
function openMenu(m) { T.menus.push(m); showMenu(); }

/* ----- Lecteur ----- */
// En cours, un exercice de plusieurs questions : une par une, ou tout d'un coup puis révélation de tout
function play(title, deck) {
  const nq = deck.filter(s => s.pq).length;
  if (!(ALRemote.cours && nq >= 2)) return play0(title, deck, false);
  const m = modal(`<h2 style="margin:0 0 4px">Comment faire cet exercice ?</h2><p class="small" style="margin:0 0 12px">${nq} questions</p>
    <button class="btn big" id="mb1">1️⃣ Une par une</button><div class="small" style="margin:4px 0 14px">Tout le monde répond, tu corriges après chaque question.</div>
    <button class="btn big sec" id="mbAll">📋 Tout d’un coup</button><div class="small" style="margin:4px 0 0">Chacun fait tout l’exercice à son rythme, puis tu révèles toutes les réponses d’un coup.</div>`);
  $('#mb1', m).onclick = () => { m.remove(); play0(title, deck, false); };
  $('#mbAll', m).onclick = () => { m.remove(); play0(title, deck, true); };
}
function play0(title, deck, batch) {
  if (!deck.length) return;
  T.batch = !!batch; T.bShown = false;
  if (batch) deck = deck.filter(s => s.pq);
  T.deck = deck; T.i = 0; T.auto = false; T.title = title; T.serial = Date.now().toString(36);
  if (batch) {
    deck.forEach((sl, j) => sl.qid = T.serial + '.' + j);
    root().innerHTML = `<div class="tvtop"><b>${esc(title)}</b><span>${deck.length} questions</span><button class="tvx" data-tv="back">‹ Retour</button></div>
      <div class="stage" id="tvS"><div class="pop" id="bBox"></div></div><div class="bar2"><button class="go" data-tv="breveal" id="tvNx"></button></div>`;
    return batchView();
  }
  root().innerHTML = `<div class="tvtop"><b>${esc(title)}</b><span id="tvN"></span><button class="tvx" data-tv="back">‹ Retour</button></div>
    <div class="stage" id="tvS"></div>
    <div class="bar2"><button data-tv="prev" id="tvP">◀</button><button data-tv="say" id="tvSay">🔊</button><button data-tv="auto" id="tvA">▶ Lecture auto</button><button data-tv="hl" id="tvHL" title="Cacher ou montrer les lettres du mot à construire">👁 Lettres</button><button class="go" data-tv="next" id="tvNx"></button></div>${turnHint}`;
  show(0);
}
// réduit le texte tant que la diapo dépasse
function fit() {
  const st = $('#tvS'); if (!st) return; const d = st.firstElementChild;
  st.style.fontSize = ''; let fs = parseFloat(getComputedStyle(st).fontSize);
  while ((d.scrollHeight > st.clientHeight || d.scrollWidth > st.clientWidth) && fs > 10) { fs -= 1.5; st.style.fontSize = fs + 'px'; }
}
function buttons() {
  if (!T.deck) return;
  const sl = T.deck[T.i], shown = $('#tvS>div').classList.contains('shown');
  $('#tvNx').textContent = sl.rep && !shown ? 'Réponse' : T.i === T.deck.length - 1 ? 'Terminer ✓' : 'Suivant ▶';
  $('#tvP').disabled = !T.i;
  $('#tvSay').disabled = !(sl.s.length || (shown && sl.as));
  const hasHL = /class="[^"]*\bhl\b/.test(sl.h); $('#tvHL').disabled = !hasHL; $('#tvHL').classList.toggle('on', !!T.hideL); $('#tvHL').textContent = T.hideL ? '🙈 Lettres cachées' : '👁 Lettres';
  root().classList.toggle('hideL', !!T.hideL);
  $('#tvA').classList.toggle('on', T.auto);
  $('#tvA').textContent = T.auto ? '❚❚ Pause' : '▶ Lecture auto';
  ALRemote.sync();
}
function halt() { T.tok++; stopAudio(); }
async function playList(list, tok) {
  for (const t of list) { await say(t); if (tok !== T.tok) return; await sleep(350); if (tok !== T.tok) return; }
}
function show(i) {
  halt(); T.i = i;
  const sl = T.deck[i];
  $('#tvS').innerHTML = T.remote
    ? `<div class="pop"><div style="font-size:56px">📺</div><b>${sl.pq ? 'Question affichée sur la télé' : 'Diapo affichée sur la télé'}</b><div class="gold" id="tvCnt" style="font-size:1.3em;margin-top:14px"></div></div>`
    : `<div class="pop">${sl.h}</div>`;
  $('#tvN').textContent = `${i + 1} / ${T.deck.length}`;
  buttons(); fit(); if (document.fonts) document.fonts.ready.then(fit);
  if (T.auto) autoStep(T.tok); else playList(sl.s, T.tok);
}
function reveal() {
  const sl = T.deck[T.i];
  halt(); $('#tvS>div').classList.add('shown'); fx('ok'); buttons();
  if (sl.as) return playList([sl.as], T.tok);
}
// Lecture auto : son, temps pour répéter (ou réfléchir), réponse, diapo suivante
async function autoStep(tok) {
  const sl = T.deck[T.i], t0 = Date.now();
  await playList(sl.s, tok); if (tok !== T.tok) return;
  await sleep(sl.rep ? (ALRemote.count ? 12000 : 6000) : Math.max(3000, (Date.now() - t0) * 1.2 + 1000)); if (tok !== T.tok) return;
  if (sl.rep && !$('#tvS>div').classList.contains('shown')) {
    $('#tvS>div').classList.add('shown'); fx('ok'); buttons();
    if (sl.as) await playList([sl.as], tok); if (tok !== T.tok) return;
    await sleep(3500); if (tok !== T.tok) return;
  }
  if (T.i < T.deck.length - 1) show(T.i + 1); else { T.auto = false; buttons(); }
}

function batchView() {
  const box = $('#bBox'); if (!box) return;
  if (!T.bShown) box.innerHTML = `<div style="font-size:56px">✍️</div><b>Les élèves font l’exercice</b><div class="gold" id="tvCnt" style="font-size:1.2em;margin-top:14px"></div><div class="small mut" style="margin-top:10px">Chacun va à son rythme.<br>Appuie sur « Tout révéler » pour corriger.</div>`;
  else {
    const r = ALRemote.results || {stats: [], n: 0, total: T.deck.length}, rk = ALRemote.list().slice(0, 6);
    box.innerHTML = `<b>Résultats</b><div class="small" style="margin:10px auto;max-width:420px;text-align:left">${rk.map((p, i) => `<div>${i + 1}. ${esc(p.n)} · ${p.c || 0}/${r.total} bonnes · total ${p.s}${ALRemote.max ? ' / ' + ALRemote.max : ''} pts</div>`).join('') || 'Aucun élève'}</div>
      <div class="small mut">Réussite par question :<br>${r.stats.map((x, j) => `Q${j + 1} ${r.n ? Math.round(x / r.n * 100) : 0} %`).join(' · ')}</div>`;
  }
  const b = $('#tvNx'); if (b) b.textContent = T.bShown ? 'Terminer l’exercice ✓' : 'Tout révéler ▶';
  fit(); ALRemote.sync();
}
window.TVState = () => {
  if (!T.on) return null;
  if (!T.deck) {
    const m = T.menus[T.menus.length - 1];
    return {m: 'menu', title: m.title, items: m.items.map(([ic, t, s]) => [ic, t, s])};
  }
  if (T.batch) {
    const st = {m: 'batch', nn: window.NAMES === false ? 1 : 0, title: T.title, k: T.serial + '.b', n: T.deck.length + ' questions', qs: T.deck.map(sl => ({id: sl.qid, pq: sl.pq})), shown: !!T.bShown};
    if (T.bShown) st.sols = T.deck.map(sl => sl.sol);
    return st;
  }
  const sl = T.deck[T.i], el = $('#tvS>div'); if (!el) return null;
  const st = {m: 'slide', hl: T.hideL ? 1 : 0, nn: window.NAMES === false ? 1 : 0, title: T.title, n: `${T.i + 1} / ${T.deck.length}`, k: T.serial + '.' + T.i, h: sl.h, shown: el.classList.contains('shown')};
  if (sl.pq) { st.qid = st.k; st.pq = sl.pq; if (st.shown) st.sol = sl.sol; }
  return st;
};

/* ----- Entrée / sortie ----- */
async function screen(on) {
  try { if (window.AN && AN.tv) AN.tv(on); } catch (e) {}
  try {
    if (on && navigator.wakeLock) T.lock = await navigator.wakeLock.request('screen');
    else if (T.lock) { await T.lock.release(); T.lock = null; }
  } catch (e) {}
}
function exit() { halt(); ALRemote.stop(); T.on = false; T.auto = false; T.deck = null; T.menus = []; root().remove(); screen(false); render(); }
function back() {
  if (T.deck) { T.auto = false; showMenu(); }
  else if (T.menus.length > 1) { T.menus.pop(); showMenu(); }
  else if (ALRemote.cours) endCours();
  else exit();
}
/* ----- Cours : liste des élèves, QR, fin du cours ----- */
const ansText = (pq, a) => {
  if (!pq) return '';
  if (pq.t === 'mcq' || pq.t === 'rain') return pq.o[a] ? pq.o[a].t : '';
  if (pq.t === 'build') return String(a);
  if (pq.t === 'tap') return Array.isArray(a) ? (a.length ? a.length + ' lettre' + (a.length > 1 ? 's' : '') : 'aucune') : '';
  if (pq.t === 'match') return a && a.e != null ? a.e + ' erreur' + (a.e > 1 ? 's' : '') : '';
  return 'réponse envoyée';
};
function crsStatus(p, st) {
  if (!st) return '';
  if (st.m === 'batch') { const d = st.qs.filter(q => p.B && q.id in p.B).length; return st.shown ? (p.c || 0) + '/' + st.qs.length + ' bonnes' : d + '/' + st.qs.length + ' faites'; }
  if (!st.qid || p.k !== st.qid) return '';
  const sl = T.deck && T.deck[T.i], txt = ansText(sl && sl.pq, p.a);
  return st.shown ? (p.r ? '✅ ' : '❌ ') + txt : '✔ ' + txt;
}
window.crsRefresh = () => {
  const L = $('#crsL'); if (!L) return;
  const st = window.TVState && TVState(), rk = ALRemote.list();
  L.innerHTML = rk.length ? rk.map(p => `<div class="row" style="padding:6px 0;border-bottom:1px solid var(--line)"><b style="flex:1">${esc(p.n)}</b><span class="mut small">${esc(crsStatus(p, st))}</span><b class="gold">${p.s}</b><button class="pill" data-kick="${esc(p.id)}" title="Retirer">✕</button></div>`).join('')
    : '<p class="mut small" style="text-align:center">Personne n’a encore rejoint.</p>';
};
window.crsRoster = () => {
  if ($('#crsR')) return;
  const code = ALRemote.code; if (!code) return;
  const m = modal(`<div id="crsR"><h2 style="margin:0 0 6px">🎓 Ton cours</h2>
    <div class="small">Les élèves scannent ce QR code, ou ouvrent<br><b>bembabrrr.github.io/alif/jouer.html</b><br>et tapent le code.</div>
    <img src="${qrUrl(ALNet.WEB + 'rejoindre.html#' + code)}" style="width:190px;height:190px;image-rendering:pixelated;border-radius:12px;display:block;margin:10px auto" alt="QR code">
    <div style="font:700 32px monospace;letter-spacing:.2em;text-align:center;color:var(--gold)">${esc(code)}</div>
    <h3 style="margin:14px 0 4px">Élèves</h3><div id="crsL"></div>
    <button class="btn big sec" id="crsX" style="margin-top:12px">Fermer</button><button class="btn big" id="crsEnd" style="margin-top:10px">Terminer le cours</button></div>`);
  crsRefresh();
  m.addEventListener('click', e => { const k = e.target.closest('[data-kick]'); if (k) { ALRemote.kick(k.dataset.kick); crsRefresh(); } });
  $('#crsX', m).onclick = () => m.remove();
  $('#crsEnd', m).onclick = () => { m.remove(); endCours(); };
};
function rankHTML(rk) {
  return rk.length ? rk.map((p, i) => `<div class="row" style="padding:6px 0;border-bottom:1px solid var(--line)"><span style="width:26px">${['🥇', '🥈', '🥉'][i] || i + 1 + '.'}</span><b style="flex:1">${esc(p.n)}</b><b class="gold">${p.s}${ALRemote.max ? ' / ' + ALRemote.max : ''} pt${p.s > 1 ? 's' : ''}</b></div>`).join('') : '<p class="mut small">Aucun élève n’a rejoint.</p>';
}
function endCours() {
  const m = modal(`<h2 style="margin:0 0 8px">🎓 Terminer le cours ?</h2>${rankHTML(ALRemote.list())}
    <button class="btn big" id="cEnd" style="margin-top:14px">Terminer le cours</button><button class="btn big sec" id="cKeep" style="margin-top:10px">Continuer</button>`);
  $('#cKeep', m).onclick = () => m.remove();
  $('#cEnd', m).onclick = () => {
    const rk = ALRemote.list(); m.remove(); exit();
    const f = modal(`<h2 style="margin:0 0 8px">🏆 Classement final</h2>${rankHTML(rk)}<button class="btn big" id="cOk" style="margin-top:14px">Fermer</button>`);
    $('#cOk', f).onclick = () => f.remove();
  };
}
async function cours() {
  if (!await ALRemote.create()) return false;
  $$('.modal').forEach(x => x.remove()); if (!$('#session').hidden) closeSession();
  open(false, true); crsRoster(); return true;
}
function open(remote, crs) {
  if (T.on) { halt(); root().remove(); }
  stopAudio(); T.on = true; T.deck = null; T.auto = false; T.batch = false;
  if (remote || crs) { try { if (window.AN && AN.awake) AN.awake(true); } catch (e) {} if (navigator.wakeLock) navigator.wakeLock.request('screen').then(l => T.lock = l, () => {}); }
  else screen(true);
  const el = document.createElement('div'); el.id = 'tv'; T.remote = !!remote; if (remote || crs) el.className = 'rem' + (crs ? ' crs' : ''); document.body.appendChild(el);
  el.addEventListener('click', e => {
    const b = e.target.closest('[data-tv]'); if (!b || b.disabled) return;
    const a = b.dataset.tv;
    if (a === 'exit') exit();
    else if (a === 'back') back();
    else if (a === 'item') T.menus[T.menus.length - 1].items[+b.dataset.k][3]();
    else if (a === 'breveal') { if (!T.bShown) { T.bShown = true; ALRemote.sync(); fx('ok'); batchView(); } else showMenu(); }
    else if (a === 'hl') { T.hideL = !T.hideL; buttons(); }
    else if (a === 'prev') show(T.i - 1);
    else if (a === 'say') { const sl = T.deck[T.i], shown = $('#tvS>div').classList.contains('shown'); T.auto = false; halt(); buttons(); playList(shown && sl.as ? [sl.as] : sl.s, T.tok); }
    else if (a === 'auto') { T.auto = !T.auto; halt(); buttons(); if (T.auto) autoStep(T.tok); }
    else if (a === 'next') {
      if (T.deck[T.i].rep && !$('#tvS>div').classList.contains('shown')) { T.auto = false; reveal(); }
      else if (T.i < T.deck.length - 1) show(T.i + 1);
      else { T.auto = false; showMenu(); }
    }
  });
  T.menus = [rootMenu()]; showMenu();
}
async function pair(code) {
  if (!await ALRemote.start(code)) return false;
  $$('.modal').forEach(m => m.remove()); if (!$('#session').hidden) closeSession(); open(true); return true;
}
window.tvPair = pair;
window.startTV = () => {
  let last = ''; try { last = localStorage.getItem('alif_tvcode') || ''; } catch (e) {}
  const m = modal(`<h2 style="margin:0 0 8px">📺 Mode TV · 🎓 Cours</h2>
    <button class="btn big" id="tvCours">🎓 Créer un cours (je suis le prof)</button>
    <div class="small" style="margin:4px 0 16px">Tu diffuses ton téléphone : les élèves rejoignent avec un QR code, suivent la leçon sur leur téléphone et font les exercices.</div>
    <div class="small">Sur la télé, ouvre le navigateur et tape :<br><b style="font-size:17px">bembabrrr.github.io/alif/tv.html</b><br>Puis scanne le QR code avec l’appareil photo, ou tape ici le code affiché.</div>
    <input id="tvCode" maxlength="6" autocomplete="off" autocapitalize="characters" placeholder="CODE" value="${esc(last)}" style="display:block;width:100%;box-sizing:border-box;margin:12px 0;font-size:30px;letter-spacing:6px;text-align:center;text-transform:uppercase;padding:10px;border-radius:14px;border:2px solid var(--gold);background:var(--card);color:inherit">
    <button class="btn big" id="tvGo">Connecter la télé</button>
    <button class="btn big sec" id="tvMir" style="margin-top:10px">📱 Sans QR : recopie d’écran</button>
    <div style="margin-top:18px;padding-top:12px;border-top:1px solid var(--line)"><b>🍎 Un joueur a un iPhone ?</b>
    <div class="small" style="margin:4px 0 8px">Envoie-lui ce lien : il l’ouvre dans Safari, puis « Partager → Sur l’écran d’accueil ».</div>
    <a href="https://bembabrrr.github.io/alif/" target="_blank" rel="noopener" style="color:var(--gold);font-weight:700;word-break:break-all">https://bembabrrr.github.io/alif/</a>
    <button class="btn big sec" id="tvIos" style="margin-top:10px">📤 Envoyer / copier le lien</button></div>`);
  $('#tvIos', m).onclick = async () => {
    const u = 'https://bembabrrr.github.io/alif/';
    try { if (navigator.share) { await navigator.share({title: 'Alif', text: 'Alif pour iPhone', url: u}); return; } } catch (e) { return; }
    try { await navigator.clipboard.writeText(u); toast('Lien copié !'); } catch (e) { toast(u); }
  };
  $('#tvCours', m).onclick = () => { m.remove(); cours(); };
  $('#tvGo', m).onclick = () => pair($('#tvCode', m).value);
  $('#tvMir', m).onclick = () => { m.remove(); open(false); };
};
// arrivée par le QR code de la télé : index.html#tv=CODE
const fromLink = location.hash.match(/^#tv=([A-Z0-9]{6})$/i);
if (fromLink) { history.replaceState(null, '', location.pathname); pair(fromLink[1]); }
const phoneBack = window.handleBack;
window.handleBack = () => T.on ? (back(), true) : phoneBack();
addEventListener('resize', () => { if (T.on && T.deck) fit(); });
})();
