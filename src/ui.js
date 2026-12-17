{
const $ = i => document.getElementById(i), esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`);
const fold = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9 ]/g, '');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const COL = { ATL: '#c8102e', BOS: '#007a33', BRK: '#222', CHI: '#ce1141', CHO: '#00788c', CLE: '#6f263d', DAL: '#00538c', DEN: '#1d428a', DET: '#1d42ba', GSW: '#1d428a', HOU: '#ce1141', IND: '#002d62', LAC: '#c8102e', LAL: '#552583', MEM: '#5d76a9', MIA: '#98002e', MIL: '#00471b', MIN: '#236192', NOP: '#0c2340', NYK: '#006bb6', OKC: '#007ac1', ORL: '#0077c0', PHI: '#006bb6', PHO: '#1d1160', POR: '#e03a3e', SAC: '#5a2d81', SAS: '#333', TOR: '#ce1141', UTA: '#002b5c', WAS: '#002b5c' };
const TRIM = { LAL: '#fdb927', GSW: '#ffc72c', DEN: '#fec524', IND: '#fdbb30', PHO: '#e56020', NYK: '#f58426', OKC: '#ef3b24', MIL: '#eee1c6', CLE: '#fdbb30', UTA: '#f9a01b', NOP: '#c8a96a', PHI: '#ed174c', WAS: '#e31837', MIA: '#f9a01b' };
// Nicknames people type. Keys are folded (lowercase, no punctuation).
const NICK = { shaq: "Shaquille O'Neal", kg: 'Kevin Garnett', 'big ticket': 'Kevin Garnett', melo: 'Carmelo Anthony', ai: 'Allen Iverson', 'the answer': 'Allen Iverson', cp3: 'Chris Paul', kd: 'Kevin Durant', lbj: 'LeBron James', bron: 'LeBron James', 'king james': 'LeBron James', dame: 'Damian Lillard', 'dr j': 'Julius Erving', drj: 'Julius Erving', 'pistol pete': 'Pete Maravich', mailman: 'Karl Malone', 'the mailman': 'Karl Malone', 'the dream': 'Hakeem Olajuwon', penny: 'Anfernee Hardaway', zo: 'Alonzo Mourning', tmac: 'Tracy McGrady', 't mac': 'Tracy McGrady', dwade: 'Dwyane Wade', 'd wade': 'Dwyane Wade', wemby: 'Victor Wembanyama', sga: 'Shai Gilgeous-Alexander', ad: 'Anthony Davis', 'the brow': 'Anthony Davis', pg13: 'Paul George', boogie: 'DeMarcus Cousins', sheed: 'Rasheed Wallace', 'big ben': 'Ben Wallace', admiral: 'David Robinson', 'the admiral': 'David Robinson', 'sir charles': 'Charles Barkley', chuck: 'Charles Barkley', glove: 'Gary Payton', 'the glove': 'Gary Payton', 'greek freak': 'Giannis Antetokounmpo', joker: 'Nikola Jokić', 'chef curry': 'Stephen Curry', jjj: 'Jaren Jackson Jr.', ant: 'Anthony Edwards', 'ant man': 'Anthony Edwards', spida: 'Donovan Mitchell', worm: 'Dennis Rodman', 'the worm': 'Dennis Rodman', truth: 'Paul Pierce', 'the truth': 'Paul Pierce', beard: 'James Harden', 'the beard': 'James Harden', 'the claw': 'Kawhi Leonard', 'c webb': 'Chris Webber', cwebb: 'Chris Webber', nique: 'Dominique Wilkins', 'the logo': 'Jerry West', 'the stilt': 'Wilt Chamberlain', 'big o': 'Oscar Robertson', 'the big o': 'Oscar Robertson', iceman: 'George Gervin', 'the iceman': 'George Gervin', 'big fundamental': 'Tim Duncan', mamba: 'Kobe Bryant', 'black mamba': 'Kobe Bryant', book: 'Devin Booker', kat: 'Karl-Anthony Towns', pip: 'Scottie Pippen', mj: 'Michael Jordan', 'his airness': 'Michael Jordan', tp: 'Tony Parker', vc: 'Vince Carter', vinsanity: 'Vince Carter', 'jimmy buckets': 'Jimmy Butler', 'd rose': 'Derrick Rose', drose: 'Derrick Rose', dlo: "D'Angelo Russell", dray: 'Draymond Green', 'the process': 'Joel Embiid', mpj: 'Michael Porter Jr.', trae: 'Trae Young', ja: 'Ja Morant', bam: 'Bam Adebayo', cap: 'Kareem Abdul-Jabbar' };
let all = [], byR = [], days = [], B = null, S = null, find = '', sel = 0, msg = '', picks = new Set();
let fx = {}, shown = null, revealTok = 0; // fx: one-off animations for the next draw
const KEY = 'str-day', STATS = 'str-stats', TUT = 'str-tut', V = 5;
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const load = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
try { localStorage.removeItem('ringchase-day4'); } catch {} // older save; those boards no longer exist
const now = new Date(), today = Math.round((Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - Date.UTC(2026, 11, 14)) / 864e5);
const wait = ms => new Promise(r => setTimeout(r, calm.matches ? 0 : ms));

const mainTeam = p => { const n = {}; seasons(p).forEach(s => n[fr(s[1])] = (n[fr(s[1])] || 0) + 1); return Object.keys(n).sort((a, b) => n[b] - n[a])[0]; };
const jersey = p => { const t = mainTeam(p), u = Object.entries(p.u || {}), n = (u.filter(e => e[1].includes(t)).at(-1) || u[0] || [''])[0], c = TRIM[t] || '#fff';
  return `<svg viewBox="0 0 58 60" aria-hidden="true"><path d="M17 3C18 14 15 22 7 25V57H51V25C43 22 40 14 41 3L35 3C34 12 24 12 23 3Z" fill="${COL[t] || '#7a3b2e'}" stroke="${c}" stroke-width="2.5" stroke-linejoin="round"/><path d="M39 23V56H50V26C45 25 42 24 39 18Z" fill="#0002"/><text x="29" y="47" text-anchor="middle" font-family="Big Shoulders,Arial Narrow,sans-serif" font-weight="900" font-size="26" fill="#fff">${esc(n)}</text></svg>`; };
const RE = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11A8 8 0 0 0 5.5 7.5L4 9M4 4v5h5M4 13a8 8 0 0 0 14.500 3.500L20 15M20 20v-5h-5"/></svg>';
const span = p => `${yr(p.f).slice(0, 4)}–${p.l > 2026 ? 'now' : p.l}`;
const left = () => B.ids.map((_, i) => i).filter(i => !S.links.includes(i) && i !== S.cur);
const team = () => S.team.map(k => all[k]);
const looks = () => S.looks.filter(Boolean).length;
const hash = s => [...s].reduce((a, c) => Math.imul(a, 31) + c.charCodeAt(0) | 0, S.seed);

function setBoard(kind, seed, ids) {
  const planned = kind === 'daily' && today > 0 && unpackBoard(days[today - 1], all);
  const b = planned || makeBoard(seed, all, byR, ids, kind === 'daily' ? today : 0);
  if (!b) { $('cn').textContent = 'Those four don’t connect well. Swap one.'; return false; }
  B = b; S = { kind, seed, ids: ids || null, base: b.start.k, now: b.ids, team: [b.start.k], links: [], looks: [], cur: null, miss: 0, helps: 2, hints: {}, done: false, final: null, v: V };
  if (kind === 'daily') { const o = load(KEY); if (o && o.v === V && o.seed === seed && o.base === b.start.k) resume(o); }
  find = msg = ''; shown = null; fx = { enter: 1 }; draw(); return true;
}
function resume(o) { // a saved game may have rerolled its starter or links
  S = o;
  if (o.team[0] !== B.start.k || o.now.join() !== B.ids.join()) { const start = all[o.team[0]]; B = { ...B, start, ids: o.now, top: best(start, o.now, byR) || B.top }; }
}
function reroll(i) { // i = pass index, or -1 for the starter
  if (!S.helps || S.done || (i < 0 ? S.team.length > 1 : !left().includes(i))) return;
  const seed = S.seed + S.helps * 101 + i * 13 + 7, b = i < 0 ? newStarter(B, seed, all, byR) : newLink(B, i, all[S.team.at(-1)], seed, all, byR);
  if (!b) { msg = 'No good swap for that one. Your timeout wasn’t used.'; return draw(); }
  const was = i < 0 ? B.start.n : tile(B.ids[i]).n; B = b; S.now = b.ids; S.helps--; find = '';
  if (i < 0) { S.team = [b.start.k]; S.cur = null; }
  if (S.cur === null) msg = `Timeout. ${was} is now ${i < 0 ? b.start.n : tile(b.ids[i]).n}.`;
  fx.flip = i; draw();
}
const spot = () => `${S.team.at(-1)}-${B.ids[S.cur]}`, scouted = () => S.cur !== null && S.hints[spot()];
function place(i, from) {
  if (S.done || S.team.length > 4 || S.links.includes(i)) return;
  const p = all[S.team.at(-1)], n = all.filter(q => !S.team.includes(q.k) && link(B.ids[i], p, q)).length;
  S.cur = i; find = ''; sel = 0;
  msg = n ? `${n} player${n > 1 ? 's' : ''} could catch this pass.` : `Nobody can catch this pass from ${p.n}. Try another.`;
  if (!n) S.cur = null; else if (from) fx.tile = from;
  draw(); if (n && matchMedia('(hover:hover)').matches) $('find')?.focus(); else $('slot')?.scrollIntoView({ block: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' });
}
function choose(q) {
  const p = all[S.team.at(-1)], id = B.ids[S.cur], t = tile(id);
  if (S.team.includes(q.k)) { msg = `${q.n} already has the ball once. Pick someone new.`; return draw(); }
  if (!link(id, p, q)) { S.miss++; msg = `Turnover. ${p.n} ${t.f(p)}. ${q.n} ${t.f(q, 1)}.`; find = ''; fx.turnover = 1; draw(); $('find')?.focus(); return; }
  const nl = noLook(id, p, q);
  S.team.push(q.k); S.links.push(S.cur); S.looks.push(nl); S.cur = null; find = msg = '';
  fx.pass = 1; fx.fresh = S.links.length - 1; fx.nl = nl; draw();
}
function cut(i) { S.team.length = i; S.links.length = i - 1; S.looks.length = i - 1; S.cur = null; S.done = false; find = msg = ''; fx.pass = 1; draw(); }
function scout() {
  if (!S.helps || scouted()) return;
  const p = all[S.team.at(-1)], ok = all.filter(q => !S.team.includes(q.k) && link(B.ids[S.cur], p, q)), known = ok.filter(q => q.k < 400);
  S.hints[spot()] = shuffle(known.length >= 5 ? known : ok.slice(0, 5), rng(hash(spot()))).slice(0, 5).map(q => q.k); S.helps--; draw(); // same five for everyone
}
const matches = () => {
  const f = fold(find).trim(); if (f.length < 2) return [];
  const at = p => { p.q ||= fold(p.n); return p.q.startsWith(f) ? 0 : p.q.includes(' ' + f) ? 1 : p.q.includes(f) ? 2 : 9; };
  const nick = NICK[f] && all.find(p => p.n === NICK[f]);
  const m = all.map(p => [at(p), p]).filter(x => x[0] < 9).sort((a, b) => a[0] - b[0] || a[1].k - b[1].k).map(x => x[1]);
  return (nick ? [nick, ...m.filter(p => p !== nick)] : m).slice(0, 6);
};
const optHTML = list => list.map((p, i) => `<button data-k="${p.k}" class="${i === sel && find ? 'sel' : ''}">${esc(p.n)}<small>${p.p.map(x => P5[x]).join('/')} · ${span(p)}</small></button>`).join('');
const drawOpts = () => { const m = matches(); $('opts').innerHTML = find ? (m.length ? optHTML(m) : fold(find).trim().length > 1 ? `<p class="note">No player by that name.</p>` : '') : scouted() ? optHTML(scouted().map(k => all[k])) : ''; };

// playoffs
const RD = ['First round', 'Second round', 'Conference finals', 'The Finals'];
function result() { const v = power(team(), S.miss, looks()).total, s = []; let won = 0; for (const r of B.rounds) { const x = series(Math.round((v - r.p) * 10) / 10); s.push(x); if (x[0] !== '4') break; won++; } return { v, s, won }; }
const games = (i, s) => { // the order of wins and losses in a series, the same for everyone
  const [w, l] = s.split('-').map(Number), won = w === 4;
  return [...shuffle([...Array(won ? 3 : w).fill('W'), ...Array(won ? l : 3).fill('L')], rng(S.seed + i * 977 + w * 31 + l)), won ? 'W' : 'L'];
};
const headline = r => r.won === 4 ? 'You got the ring' : r.won ? `Won ${r.won} round${r.won > 1 ? 's' : ''}` : 'Out in the first round';
const gamesHTML = (i, s) => games(i, s).map(g => `<i class="${g}">${g}</i>`).join('') + `<b class="res">${s[0] === '4' ? 'Won' : 'Lost'} ${s}</b>`;

function draw() {
  revealTok++;
  const T = team(), at = spots(T), L = left(), res = S.done ? result() : null, reveal = res && fx.reveal;
  $('daily').hidden = S.kind === 'daily';
  $('sub').textContent = (S.kind === 'daily' ? `Board ${today}. ` : 'Practice board. ') + 'Move the ball through five players. Every pass needs a real connection.';
  let h = '';
  for (let i = 0; i < 5; i++) {
    if (i) {
      const li = S.links[i - 1];
      if (li !== undefined) h += `<div class="gap${fx.fresh === i - 1 ? ' fresh' : ''}"><b>${tile(B.ids[li]).n}</b><span>${esc(link(B.ids[li], T[i - 1], T[i]))}</span>${S.looks[i - 1] ? `<span class="nl">No-look +${NL}</span>` : ''}</div>`;
      else if (i === T.length) h += S.cur === null ? `<div class="gap open"><div class="drop" id="drop">Drag or tap a pass to move the ball from ${esc(T[i - 1].n)}</div></div>` : `<div class="gap"><b id="curpass">${tile(B.ids[S.cur]).n}</b></div>`;
      else h += '<div class="gap"></div>';
    }
    const p = T[i];
    if (p) { const q = at.indexOf(i); h += `<article class="man${fx.pass && i === T.length - 1 && fx.fresh !== undefined ? ' new' : ''}${fx.flip === -1 && i === 0 ? ' flip' : ''}">${jersey(p)}<div><h3>${esc(p.n)}</h3><small>${q < 0 ? `${p.p.map(x => P5[x]).join('/')}, no open spot` : 'Plays ' + P5[q]}<br>${esc(nick(mainTeam(p)))} · ${span(p)}</small></div><span class="big" title="Peak rating">${Math.round(p.r)}</span>${i ? `<button class="x" data-cut="${i}" aria-label="Remove ${esc(p.n)}${i < T.length - 1 ? ' and everyone after' : ''}">×</button>` : T.length === 1 && !res ? `<button class="re" data-re="-1" ${S.helps ? '' : 'disabled'} aria-label="Swap starter, uses one timeout" title="Swap starter (timeout)">${RE}</button>` : '<span></span>'}</article>`; }
    else if (i === T.length && S.cur !== null) h += `<div class="pick${fx.turnover ? ' shake' : ''}" id="slot"><p>${tile(B.ids[S.cur]).d}</p><input id="find" autocomplete="off" autocapitalize="words" spellcheck="false" placeholder="Who catches it? Type a name" aria-label="Player name" value="${esc(find)}"><div class="opts" id="opts"></div><p class="msg" role="status">${esc(msg)}</p><div class="row"><button class="alt" id="scout" ${S.helps && !scouted() ? '' : 'disabled'}>${scouted() ? 'Five shown' : 'Timeout: show 5 who fit'}</button><button class="alt" id="back">Take pass back</button></div></div>`;
    else h += `<div class="man ghost">${i === T.length && msg ? `<span role="status" style="font:600 15px var(--body);text-transform:none;letter-spacing:0;padding:0 12px">${esc(msg)}</span>` : 'Player ' + (i + 1)}</div>`;
  }
  $('chain').innerHTML = h; if ($('opts')) drawOpts();
  $('rack').innerHTML = B.ids.map((id, i) => { const t = tile(id), u = !L.includes(i); return `<div class="slotrow"><button class="tile ${u ? 'used' : ''}${fx.flip === i ? ' flip' : ''}" data-i="${i}" ${u ? 'disabled' : ''}><b>${t.n}</b><span>${t.d}</span></button><button class="re" data-re="${i}" ${u || !S.helps || S.done ? 'disabled' : ''} aria-label="Redraw ${t.n}, uses one timeout" title="Redraw this pass (timeout)">${RE}</button></div>`; }).join('');
  $('helps').innerHTML = `<span class="pips" aria-hidden="true">${[0, 1].map(i => `<i class="${i < S.helps ? 'on' : ''}"></i>`).join('')}</span><span>${S.helps} timeout${S.helps === 1 ? '' : 's'} left</span>`;

  const P = power(T, S.miss, looks()), full = T.length === 5, exh = res && S.exhibit;
  const lad = B.rounds.map((r, i) => { const s = res && res.s[i], cls = !res || reveal ? '' : !s ? 'out' : s[0] === '4' ? 'w' : 'l';
    return `<div class="${cls}" data-r="${i}"><span><span class="rd">${RD[i]}</span>${esc(r.n)}</span><span class="opp">${r.p.toFixed(1)}</span><span class="games">${s && !reveal ? gamesHTML(i, s) : ''}</span></div>`; }).join('');
  $('pt').textContent = res ? (reveal ? 'Playoffs' : (exh ? 'Exhibition: ' : '') + headline(res)) : 'Team power';
  const detail = full ? `Average ${P.avg.toFixed(1)} · ${P.cov} of 5 positions ${P.fit < 0 ? '−' : '+'}${Math.abs(P.fit)}${P.nl ? ` · no-look +${P.nl}` : ''}` : `Average of ${T.length}. Fill all five positions for +3. Each no-look pass +${NL}.`;
  const fin = S.final;
  $('score').innerHTML = `<div class="ledwrap"><span class="led" id="led" data-ghost="88.8">${(shown ?? P.total).toFixed(1)}</span><span class="note">${detail}${P.fouls ? ` · turnovers −${P.fouls}` : S.miss ? ` · ${S.miss} of 2 free turnovers used` : ''}</span></div>
  ${res ? '' : '<p class="note" style="margin:4px 0 8px">Beat a team’s power to win the series. A no-look pass is a correct player who isn’t one of the obvious answers.</p>'}<div class="lad">${lad}</div>
  ${fin && !res ? `<p class="locked">Today’s result is in: <b>${headline(fin).toLowerCase()}</b> at ${fin.v.toFixed(1)}. Changes now are exhibition only.</p>` : ''}
  ${full && !res ? `<button id="go" style="width:100%;margin-top:12px">${fin ? 'Play an exhibition' : 'Tip off the playoffs'}</button>` : ''}
  ${res ? `<div id="summary" ${reveal ? 'hidden' : ''}>${exh ? `<p class="locked">Just for fun. Today’s result stays: <b>${headline(fin).toLowerCase()}</b> at ${fin.v.toFixed(1)}.</p>` : ''}<div class="bestfive"><h3>Best five we found: ${B.top.total.toFixed(1)}</h3><p>${esc(B.top.team[0].n)}${B.top.ids.map((id, i) => `<br>→ <b>${esc(B.top.team[i + 1].n)}</b> <span class="note">${esc(tile(id).n)}: ${esc(link(id, B.top.team[i], B.top.team[i + 1]))}${noLook(id, B.top.team[i], B.top.team[i + 1]) ? ' · <span style="color:var(--led)">no-look</span>' : ''}</span>`).join('')}</p></div><div class="row" style="margin-top:14px"><button id="share">Copy result</button><button class="alt" id="again">${fin ? 'Try another lineup' : 'Change my team'}</button>${S.kind === 'daily' ? '<button class="alt" id="seestats">Stats</button>' : ''}</div></div>` : ''}`;
  if (S.kind === 'daily') save(KEY, S);
  after(P.total, res, reveal);
}

// animation after each draw
function after(total, res, reveal) {
  const f = fx; fx = {};
  tweenLed(total);
  moveBall(f.pass || f.enter ? f : null);
  if (f.tile && $('curpass') && !calm.matches) flyTile(f.tile, $('curpass'));
  if (f.turnover) { bobble(); stamp('Turnover', $('slot')); }
  if (f.nl) setTimeout(() => stamp('No-look!', [...$('chain').querySelectorAll('article.man')].at(-1), 1), calm.matches ? 0 : 450);
  if (reveal) playoffs(res);
}
const ball = () => $('ball');
function moveBall(f) {
  const el = ball(), card = [...$('chain').querySelectorAll('article.man')][S.team.length - 1];
  if (!card) { el.hidden = true; return; }
  const court = el.parentNode.getBoundingClientRect(), j = card.querySelector('svg').getBoundingClientRect();
  const x = j.left - court.left - 22, y = j.bottom - court.top - 30, was = el.hidden ? null : [parseFloat(el.style.left), parseFloat(el.style.top)];
  el.hidden = false; el.style.left = x + 'px'; el.style.top = y + 'px';
  if (!f || calm.matches) return;
  if (f.enter || !was) return el.animate([{ transform: 'translateY(-80px) scale(.4)', opacity: 0 }, { transform: 'translateY(6px) scale(1.1)', opacity: 1, offset: .7 }, { transform: 'none' }], { duration: 600, easing: 'ease-out' });
  const dx = was[0] - x, dy = was[1] - y; if (Math.abs(dx) + Math.abs(dy) < 2) return;
  const arc = Math.min(150, 60 + Math.abs(dy) * .35) * (dy > 0 ? .7 : 1);
  el.animate([{ transform: `translate(${dx}px,${dy}px) rotate(0)` }, { transform: `translate(${dx / 2 + arc}px,${dy / 2}px) rotate(320deg) scale(1.3)`, offset: .5 }, { transform: 'translate(0,0) rotate(640deg)' }], { duration: 640, easing: 'cubic-bezier(.45,.05,.35,1)' });
}
function bobble() {
  if (calm.matches) return;
  ball().animate([{ transform: 'none' }, { transform: 'translate(70px,-40px) rotate(220deg)' }, { transform: 'translate(130px,26px) rotate(400deg)', offset: .5 }, { transform: 'translate(60px,4px) rotate(520deg)', offset: .78 }, { transform: 'none' }], { duration: 900, easing: 'ease-in-out' });
}
function stamp(text, at, good) {
  if (!at) return; const court = ball().parentNode, c = court.getBoundingClientRect(), r = at.getBoundingClientRect();
  const s = document.createElement('div'); s.className = 'stampfx' + (good ? ' good' : ''); s.textContent = text; s.setAttribute('aria-hidden', 'true');
  s.style.left = (r.left + r.width / 2 - c.left) + 'px'; s.style.top = (r.top + Math.min(r.height / 2, 60) - c.top) + 'px'; court.append(s);
  if (calm.matches) return setTimeout(() => s.remove(), 900);
  s.animate([{ transform: 'translate(-50%,-50%) rotate(-8deg) scale(2.4)', opacity: 0 }, { transform: 'translate(-50%,-50%) rotate(-8deg) scale(1)', opacity: 1, offset: .18 }, { transform: 'translate(-50%,-50%) rotate(-8deg) scale(1)', opacity: 1, offset: .8 }, { transform: 'translate(-50%,-70%) rotate(-8deg) scale(.96)', opacity: 0 }], { duration: 1100, easing: 'ease-out' }).onfinish = () => s.remove();
}
function flyTile(from, to) {
  const t = to.getBoundingClientRect(), g = document.createElement('div');
  g.className = 'tile'; g.innerHTML = `<b>${to.textContent}</b>`; g.setAttribute('aria-hidden', 'true');
  Object.assign(g.style, { position: 'fixed', zIndex: 20, left: from.left + 'px', top: from.top + 'px', width: from.width + 'px', height: from.height + 'px', margin: 0, pointerEvents: 'none' });
  document.body.append(g);
  g.animate([{ transform: 'none' }, { transform: `translate(${t.left - from.left}px,${t.top - from.top}px) scale(${t.width / from.width},${t.height / from.height})`, opacity: .2 }], { duration: 380, easing: 'cubic-bezier(.5,0,.2,1)' }).onfinish = () => g.remove();
}
function tweenLed(v) {
  const el = $('led'); if (!el) return; const from = shown ?? v; shown = v;
  if (calm.matches || Math.abs(from - v) < .05) { el.textContent = v.toFixed(1); return; }
  const t0 = performance.now(), step = t => { const k = Math.min(1, (t - t0) / 550), e = 1 - (1 - k) ** 3; el.textContent = (from + (v - from) * e).toFixed(1); if (k < 1 && el.isConnected) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
async function playoffs(res) {
  const tok = revealTok, live = () => tok === revealTok;
  $('pt').scrollIntoView({ block: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' });
  await wait(350);
  for (let i = 0; i < 4; i++) {
    if (!live()) return; const row = $('score').querySelector(`[data-r="${i}"]`), s = res.s[i];
    if (!s) { row.classList.add('out'); continue; }
    row.classList.add('live'); const box = row.querySelector('.games'); box.classList.add('anim');
    for (const g of games(i, s)) { await wait(190); if (!live()) return; box.insertAdjacentHTML('beforeend', `<i class="${g}">${g}</i>`); }
    await wait(260); if (!live()) return;
    row.classList.remove('live'); row.classList.add(s[0] === '4' ? 'w' : 'l'); box.insertAdjacentHTML('beforeend', `<b class="res">${s[0] === '4' ? 'Won' : 'Lost'} ${s}</b>`);
    await wait(420);
  }
  if (!live()) return;
  $('pt').textContent = (S.exhibit ? 'Exhibition: ' : '') + headline(res); $('pt').classList.add('res');
  $('summary').hidden = false;
  if (res.won === 4) confetti();
  if (S.kind === 'daily' && !S.exhibit) setTimeout(() => live() && openStats(), calm.matches ? 300 : 1600);
}
function confetti() {
  if (calm.matches) return; const cs = ['#f26b1d', '#ffb21a', '#fbf6ec', '#7fe0a0'];
  for (let i = 0; i < 80; i++) {
    const c = document.createElement('i'), a = Math.random() * Math.PI * 2, d = 140 + Math.random() * 340;
    c.className = 'confetti'; c.style.background = cs[i % 4]; c.style.left = innerWidth / 2 + 'px'; c.style.top = innerHeight / 3 + 'px'; document.body.append(c);
    c.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d * .6 + 380}px) rotate(${Math.random() * 900}deg)`, opacity: 0 }], { duration: 1500 + Math.random() * 1000, easing: 'cubic-bezier(.15,.6,.4,1)' }).onfinish = () => c.remove();
  }
}
addEventListener('resize', () => S && moveBall(null));

// stats
function record(f) { const st = load(STATS) || { days: {} }; st.days[today] ||= { won: f.won, v: Math.round(f.v * 10) / 10, nl: f.looks }; save(STATS, st); }
function openStats() {
  const d = (load(STATS) || { days: {} }).days, ks = Object.keys(d).map(Number).sort((a, b) => a - b);
  let streak = 0; for (let k = d[today] ? today : today - 1; d[k]; k--) streak++;
  let top = 0, run = 0; ks.forEach((k, i) => { run = i && k === ks[i - 1] + 1 ? run + 1 : 1; top = Math.max(top, run); });
  const dist = [0, 0, 0, 0, 0]; ks.forEach(k => dist[d[k].won]++); const mx = Math.max(1, ...dist);
  $('stats-body').innerHTML = `<div class="stats"><div><b>${ks.length}</b><span>Played</span></div><div><b>${streak}</b><span>Day streak</span></div><div><b>${top}</b><span>Best streak</span></div><div><b>${dist[4]}</b><span>Rings</span></div></div>
  <div class="dist">${['Out in round 1', 'Won 1 round', 'Won 2 rounds', 'Won 3 rounds', 'Won the ring'].map((n, i) => `<div class="${d[today] && d[today].won === i ? 'me' : ''}"><span>${n}</span><em style="width:${Math.max(10, dist[i] / mx * 100)}%">${dist[i]}</em></div>`).join('')}</div>
  ${ks.length ? `<p class="note" style="margin-top:14px;color:var(--ink2)">Best team power: ${Math.max(...ks.map(k => d[k].v)).toFixed(1)}${d[today] ? `. Next board in ${hoursLeft()}.` : '.'}</p>` : '<p class="note" style="margin-top:14px;color:var(--ink2)">Finish today’s board to start a streak.</p>'}`;
  $('statsd').showModal();
}
const hoursLeft = () => { const t = new Date(); t.setHours(24, 0, 0, 0); const m = Math.round((t - new Date()) / 6e4); return m > 59 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m}m`; };

// how to play
const BALL = '<g transform="translate(-14 -14)"><circle cx="14" cy="14" r="13" fill="#f26b1d" stroke="#1d1611" stroke-width="2"/><path d="M14 1v26M1 14h26M5 5c4 4 4 14 0 18M23 5c-4 4-4 14 0 18" fill="none" stroke="#1d1611" stroke-width="1.6"/></g>';
const JER = (x, c, n) => `<g transform="translate(${x} 22)"><path d="M17 3C18 14 15 22 7 25V57H51V25C43 22 40 14 41 3L35 3C34 12 24 12 23 3Z" fill="${c}" stroke="#fff" stroke-width="2.5"/><text x="29" y="47" text-anchor="middle" font-family="Big Shoulders,sans-serif" font-weight="900" font-size="24" fill="#fff">${n}</text></g>`;
const TUTS = [
  ['Move the ball', 'You start with the ball in one player’s hands. Pick a pass, then name a player it connects to, like teammates on the same team in the same season. The ball moves to them.',
    `<svg viewBox="0 0 300 120">${JER(30, '#ce1141', 9)}${JER(212, '#ce1141', 1)}<path id="arc" d="M70 70Q150 -10 240 70" fill="none" stroke="#fffaf0" stroke-width="3" stroke-dasharray="7 7"/><g>${BALL}${calm.matches ? '' : '<animateMotion dur="1.8s" repeatCount="indefinite" keyPoints="0;1;1" keyTimes="0;.7;1" calcMode="linear"><mpath href="#arc"/></animateMotion>'}</g></svg>`],
  ['Four passes, each once', 'Use all four passes to build a five-man team. A wrong name is a turnover: the first two are free, then each costs 0.5 power. Two timeouts let you redraw a pass, swap your starter or see five players who fit.',
    `<svg viewBox="0 0 300 120" font-family="Big Shoulders,sans-serif" font-weight="900" font-size="17">${['TEAMMATES', 'DRAFT CLASS', 'SAME NUMBER', 'FINALS FOES'].map((t, i) => `<g transform="translate(${18 + (i % 2) * 138} ${16 + Math.floor(i / 2) * 50}) rotate(${i % 2 ? 1.5 : -1.5})"><rect width="128" height="38" rx="7" fill="${i ? '#f26b1d' : '#ffffff55'}"/><text x="12" y="25" fill="#1d1611" ${i ? '' : 'text-decoration="line-through"'}>${t}</text></g>`).join('')}</svg>`],
  ['Win the title', `Team power is your players’ average peak rating, plus a bonus for covering all five positions and +${NL} for every no-look pass: a correct player who isn’t one of the obvious answers. Beat each team’s power to win the series. Everyone gets the same board each day.`,
    `<svg viewBox="0 0 300 120"><rect x="60" y="14" width="180" height="92" rx="10" fill="#0b0b0b" stroke="#2a2a2a" stroke-width="3"/><text x="150" y="80" text-anchor="middle" font-family="Big Shoulders,sans-serif" font-weight="900" font-size="58" fill="#ffb21a" style="filter:drop-shadow(0 0 6px #ffb21a)">91.4</text><g transform="translate(250 60)">${BALL}</g></svg>`],
];
let tutAt = 0;
function showTut(i) {
  tutAt = i; const [h, p, art] = TUTS[i];
  $('tut-h').textContent = h; $('tut-p').textContent = p; $('tut-art').innerHTML = art;
  $('tut-steps').innerHTML = TUTS.map((_, k) => `<i class="${k <= i ? 'on' : ''}"></i>`).join('');
  $('tut-next').textContent = i < TUTS.length - 1 ? 'Next' : 'Let’s play';
  if (!$('tut').open) $('tut').showModal();
}
$('tut-next').onclick = () => tutAt < TUTS.length - 1 ? showTut(tutAt + 1) : $('tut').close();
$('tut-skip').onclick = () => $('tut').close();
$('tut').addEventListener('close', () => save(TUT, 1));
$('how').onclick = () => showTut(0);
$('statsbtn').onclick = openStats;
$('stats-close').onclick = () => $('statsd').close();
for (const d of [$('tut'), $('statsd')]) d.addEventListener('click', e => { if (e.target === d) d.close(); });

// input
$('chain').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.re) reroll(-1); else if (b.dataset.k) choose(all[+b.dataset.k]); else if (b.dataset.cut) cut(+b.dataset.cut); else if (b.id === 'scout') { find = ''; scout(); } else if (b.id === 'back') { S.cur = null; msg = ''; draw(); }
});
$('chain').addEventListener('input', e => { if (e.target.id === 'find') { find = e.target.value; sel = 0; drawOpts(); } });
$('chain').addEventListener('keydown', e => {
  if (e.target.id !== 'find') return; const m = matches();
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, Math.min(m.length - 1, sel + (e.key === 'ArrowDown' ? 1 : -1))); drawOpts(); }
  if (e.key === 'Enter' && m[sel]) choose(m[sel]);
  if (e.key === 'Escape') { S.cur = null; msg = ''; draw(); }
});
$('score').addEventListener('click', e => {
  const id = e.target.closest('button')?.id;
  if (id === 'go') {
    S.done = true; const r = result();
    if (S.kind === 'daily' && !S.final) { S.final = { v: r.v, won: r.won, team: [...S.team], looks: looks(), helps: S.helps }; S.exhibit = false; record(S.final); } else S.exhibit = !!S.final;
    fx.reveal = 1; draw();
  }
  if (id === 'again') { S.done = false; draw(); }
  if (id === 'seestats') openStats();
  if (id === 'share') {
    const f = S.kind === 'daily' && S.final || { ...result(), looks: looks(), helps: S.helps };
    const txt = `Swing the Rock ${S.kind === 'daily' ? '#' + today : '(practice)'} 🏀\n${B.start.n} + 4 passes = ${f.v.toFixed(1)}\n${[0, 1, 2, 3].map(i => i < f.won ? '🟧' : i === f.won ? '🟥' : '⬛').join('')}${f.won === 4 ? ' 💍' : ''}${f.looks ? `\nNo-look passes: ${f.looks}` : ''}${f.helps < 2 ? `${f.looks ? ' · ' : '\n'}Timeouts: ${2 - f.helps}` : ''}`;
    navigator.clipboard.writeText(txt).then(() => e.target.textContent = 'Copied', () => e.target.textContent = 'Copy blocked here');
  }
});
// passes: tap to call, or drag onto the open spot
let drag = null;
$('rack').addEventListener('pointerdown', e => { const b = e.target.closest('.tile:not(.used)'); if (b && e.button === 0) drag = { i: +b.dataset.i, b, x: e.clientX, y: e.clientY }; });
addEventListener('pointermove', e => {
  if (!drag) return;
  if (!drag.g) { if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 7) return; drag.g = drag.b.cloneNode(true); drag.g.classList.add('fly'); document.body.append(drag.g); drag.b.style.opacity = .3; }
  drag.g.style.left = e.clientX + 'px'; drag.g.style.top = e.clientY + 'px'; $('drop')?.classList.toggle('over', over(e));
  if (e.clientY > innerHeight - 50) scrollBy(0, 10); else if (e.clientY < 50) scrollBy(0, -10);
});
const over = e => { const d = $('drop') || $('slot'); if (!d) return false; const r = d.getBoundingClientRect(); return e.clientX > r.left - 30 && e.clientX < r.right + 30 && e.clientY > r.top - 36 && e.clientY < r.bottom + 36; };
let skip = false;
addEventListener('pointerup', e => { if (!drag) return; const d = drag; drag = null; if (d.g) { d.g.remove(); d.b.style.opacity = ''; $('drop')?.classList.remove('over'); skip = true; setTimeout(() => skip = false); if (over(e)) place(d.i); } });
addEventListener('pointercancel', () => { if (drag?.g) { drag.g.remove(); drag.b.style.opacity = ''; } drag = null; });
$('rack').addEventListener('click', e => { const r = e.target.closest('.re'); if (r) return reroll(+r.dataset.re); const b = e.target.closest('.tile:not(.used)'); if (b && !skip) place(+b.dataset.i, b.getBoundingClientRect()); });

const seedNow = () => (Math.random() * 1e9) | 0;
$('daily').onclick = () => setBoard('daily', daySeed(today));
$('shuffle').onclick = () => { setBoard('practice', seedNow()); scrollTo(0, 0); };
$('book').innerHTML = [[1, 'Easy', 'any star will do'], [2, 'Medium', 'know your rosters'], [3, 'Hard', 'deep cuts, on boards you draw up']].map(([l, n, w]) => `<h3>${n} <i>${w}</i></h3><div class="links">${TILES.filter(t => t.lv === l).map(t => `<button data-id="${t.id}" aria-pressed="false"><b>${t.n}</b>${t.d}</button>`).join('')}</div>`).join('');
$('book').onclick = e => { const b = e.target.closest('button'); if (!b) return; const id = b.dataset.id; if (picks.has(id)) picks.delete(id); else if (picks.size < 4) picks.add(id); b.setAttribute('aria-pressed', picks.has(id)); $('custom').parentNode.classList.toggle('on', picks.size > 0); $('custom').disabled = picks.size !== 4 || !all.length; $('custom').textContent = picks.size === 4 ? 'Run these four' : 'Pick four passes'; $('cn').textContent = picks.size && picks.size < 4 ? `${picks.size} of 4 picked` : ''; };
$('custom').onclick = () => { if (setBoard('practice', seedNow(), [...picks])) scrollTo(0, 0); };

const start = async data => {
  try {
    const [p, d] = await Promise.all([fetch('players.json'), fetch('days.json').catch(() => null)]);
    if (!p.ok) throw p.status; all = await p.json(); days = d && d.ok ? await d.json() : [];
  } catch { $('chain').innerHTML = '<p>The player list didn’t load. Reload the page to try again.</p>'; return; }
  byR = [...all].sort((a, b) => b.r - a.r); setPlayers(all);
  const s = data?.S?.v === V ? data.S : null; if (s && setBoard(s.kind, s.seed, s.ids || undefined)) { resume(s); draw(); } else setBoard('daily', daySeed(today));
  if (!load(TUT)) showTut(0);
};
window.claude?.hot?.snapshot?.(() => ({ S }));
if (window.claude?.hot?.ready) window.claude.hot.ready(start); else start(window.claude?.hot?.data ?? {});
}
