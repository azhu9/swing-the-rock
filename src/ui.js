{
const $ = i => document.getElementById(i), esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`);
const fold = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z ]/g, '');
const COL = { ATL: '#c8102e', BOS: '#007a33', BRK: '#222', CHI: '#ce1141', CHO: '#00788c', CLE: '#6f263d', DAL: '#00538c', DEN: '#1d428a', DET: '#1d42ba', GSW: '#1d428a', HOU: '#ce1141', IND: '#002d62', LAC: '#c8102e', LAL: '#552583', MEM: '#5d76a9', MIA: '#98002e', MIL: '#00471b', MIN: '#236192', NOP: '#0c2340', NYK: '#006bb6', OKC: '#007ac1', ORL: '#0077c0', PHI: '#006bb6', PHO: '#1d1160', POR: '#e03a3e', SAC: '#5a2d81', SAS: '#333', TOR: '#ce1141', UTA: '#002b5c', WAS: '#002b5c' };
const TRIM = { LAL: '#fdb927', GSW: '#ffc72c', DEN: '#fec524', IND: '#fdbb30', PHO: '#e56020', NYK: '#f58426', OKC: '#ef3b24', MIL: '#eee1c6', CLE: '#fdbb30', UTA: '#f9a01b', NOP: '#c8a96a', PHI: '#ed174c', WAS: '#e31837', MIA: '#f9a01b' };
let all = [], byR = [], B = null, S = null, find = '', sel = 0, msg = '', picks = new Set();
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const load = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const now = new Date(), today = Math.round((Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - Date.UTC(2026, 11, 14)) / 864e5);

const mainTeam = p => { const n = {}; seasons(p).forEach(s => n[fr(s[1])] = (n[fr(s[1])] || 0) + 1); return Object.keys(n).sort((a, b) => n[b] - n[a])[0]; };
const jersey = p => { const t = mainTeam(p), u = Object.entries(p.u || {}), n = (u.filter(e => e[1].includes(t)).at(-1) || u[0] || [''])[0], c = TRIM[t] || '#fff';
  return `<svg viewBox="0 0 58 60" aria-hidden="true"><path d="M17 3C18 14 15 22 7 25V57H51V25C43 22 40 14 41 3L35 3C34 12 24 12 23 3Z" fill="${COL[t] || '#7a3b2e'}" stroke="${c}" stroke-width="2.5" stroke-linejoin="round"/><path d="M39 23V56H50V26C45 25 42 24 39 18Z" fill="#0002"/><text x="29" y="47" text-anchor="middle" font-family="Saira Extra Condensed,Arial Narrow,sans-serif" font-weight="800" font-size="25" fill="#fff">${esc(n)}</text></svg>`; };
const RE = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11A8 8 0 0 0 5.5 7.5L4 9M4 4v5h5M4 13a8 8 0 0 0 14.500 3.500L20 15M20 20v-5h-5"/></svg>';
const span = p => `${yr(p.f).slice(0, 4)}–${p.l > 2026 ? 'now' : p.l}`;
const left = () => B.ids.map((_, i) => i).filter(i => !S.links.includes(i) && i !== S.cur);
const team = () => S.team.map(k => all[k]);

function setBoard(kind, seed, ids) {
  const b = makeBoard(seed, all, byR, ids, kind === 'daily' ? today : 0);
  if (!b) { $('cn').textContent = 'Those four don’t connect well. Swap one.'; return false; }
  B = b; S = { kind, seed, ids: ids || null, base: b.start.k, now: b.ids, team: [b.start.k], links: [], cur: null, miss: 0, helps: 2, hints: {}, done: false, v: 4 };
  if (kind === 'daily') { const o = load('ringchase-day4'); if (o && o.seed === seed && o.base === b.start.k) resume(o); }
  find = msg = ''; draw(); return true;
}
function resume(o) { // a saved game may have rerolled its starter or links
  S = o;
  if (o.team[0] !== B.start.k || o.now.join() !== B.ids.join()) { const start = all[o.team[0]]; B = { ...B, start, ids: o.now, top: best(start, o.now, byR) || B.top }; }
}
function reroll(i) { // i = link index, or -1 for the starter
  if (!S.helps || S.done || (i < 0 ? S.team.length > 1 : !left().includes(i))) return;
  const seed = S.seed + S.helps * 101 + i * 13 + 7, b = i < 0 ? newStarter(B, seed, all, byR) : newLink(B, i, all[S.team.at(-1)], seed, all, byR);
  if (!b) { msg = 'No good swap for that one. Your help wasn’t used.'; return draw(); }
  const was = i < 0 ? B.start.n : tile(B.ids[i]).n; B = b; S.now = b.ids; S.helps--; find = '';
  if (i < 0) { S.team = [b.start.k]; S.cur = null; }
  if (S.cur === null) msg = `${was} is now ${i < 0 ? b.start.n : tile(b.ids[i]).n}.`;
  draw();
}
const spot = () => `${S.team.at(-1)}-${B.ids[S.cur]}`, scouted = () => S.cur !== null && S.hints[spot()];
function place(i) {
  if (S.done || S.team.length > 4 || S.links.includes(i)) return;
  const p = all[S.team.at(-1)], n = all.filter(q => !S.team.includes(q.k) && link(B.ids[i], p, q)).length;
  S.cur = i; find = ''; sel = 0;
  msg = n ? `${n} player${n > 1 ? 's' : ''} would work here.` : `Nobody fits this link after ${p.n}. Try another tile.`;
  if (!n) S.cur = null;
  draw(); if (n && matchMedia('(hover:hover)').matches) $('find')?.focus(); else $('slot')?.scrollIntoView({ block: 'nearest' });
}
function choose(q) {
  const p = all[S.team.at(-1)], id = B.ids[S.cur], t = tile(id);
  if (S.team.includes(q.k)) { msg = `${q.n} is already on your team.`; return draw(); }
  if (!link(id, p, q)) { S.miss++; msg = `No link. ${p.n} ${t.f(p)}. ${q.n} ${t.f(q, 1)}.`; find = ''; draw(); $('find')?.focus(); return; }
  S.team.push(q.k); S.links.push(S.cur); S.cur = null; find = msg = ''; draw();
}
function cut(i) { S.team.length = i; S.links.length = i - 1; S.cur = null; S.done = false; find = msg = ''; draw(); }
function scout() {
  if (!S.helps || scouted()) return;
  const p = all[S.team.at(-1)], ok = all.filter(q => !S.team.includes(q.k) && link(B.ids[S.cur], p, q)), known = ok.filter(q => q.k < 400);
  S.hints[spot()] = shuffle(known.length >= 5 ? known : ok.slice(0, 5), Math.random).slice(0, 5).map(q => q.k); S.helps--; draw();
}
const matches = () => { const f = fold(find).trim(); if (f.length < 2) return []; const at = p => { p.q ||= fold(p.n); return p.q.startsWith(f) ? 0 : p.q.includes(' ' + f) ? 1 : p.q.includes(f) ? 2 : 9; }; return all.map(p => [at(p), p]).filter(x => x[0] < 9).sort((a, b) => a[0] - b[0] || a[1].k - b[1].k).slice(0, 6).map(x => x[1]); };
const optHTML = list => list.map((p, i) => `<button data-k="${p.k}" class="${i === sel && find ? 'sel' : ''}">${esc(p.n)}<small>${p.p.map(x => P5[x]).join('/')} · ${span(p)}</small></button>`).join('');
const drawOpts = () => { const m = matches(); $('opts').innerHTML = find ? (m.length ? optHTML(m) : fold(find).trim().length > 1 ? `<p class="note">No player by that name.</p>` : '') : scouted() ? optHTML(scouted().map(k => all[k])) : ''; };

function draw() {
  const T = team(), at = spots(T), L = left(), res = S.done ? result() : null;
  $('daily').hidden = S.kind === 'daily';
  $('sub').textContent = S.kind === 'daily' ? `Board ${today}. Build a five-man team from one role player. Each new player must connect to the one before.` : 'Practice board. Build a five-man team from one role player. Each new player must connect to the one before.';
  let h = '';
  for (let i = 0; i < 5; i++) {
    if (i) {
      const li = S.links[i - 1];
      if (li !== undefined) h += `<div class="gap"><b>${tile(B.ids[li]).n}</b><span>${esc(link(B.ids[li], T[i - 1], T[i]))}</span></div>`;
      else if (i === T.length) h += S.cur === null ? `<div class="gap open"><div class="drop" id="drop">Drag or tap a link to connect ${esc(T[i - 1].n)}</div></div>` : `<div class="gap"><b>${tile(B.ids[S.cur]).n}</b></div>`;
      else h += '<div class="gap"></div>';
    }
    const p = T[i];
    if (p) { const q = at.indexOf(i); h += `<article class="man">${jersey(p)}<div><h3>${esc(p.n)}</h3><small>${q < 0 ? `${p.p.map(x => P5[x]).join('/')}, no open spot` : 'Plays ' + P5[q]}<br>${esc(nick(mainTeam(p)))} · ${span(p)}</small></div><span class="big" title="Peak rating">${Math.round(p.r)}</span>${i ? `<button class="x" data-cut="${i}" aria-label="Remove ${esc(p.n)}${i < T.length - 1 ? ' and everyone after' : ''}">×</button>` : T.length === 1 && !res ? `<button class="re" data-re="-1" ${S.helps ? '' : 'disabled'} aria-label="Reroll starter, uses one help" title="Reroll starter">${RE}</button>` : '<span></span>'}</article>`; }
    else if (i === T.length && S.cur !== null) h += `<div class="pick" id="slot"><p>${tile(B.ids[S.cur]).d}</p><input id="find" autocomplete="off" autocapitalize="words" spellcheck="false" placeholder="Type a player’s name" aria-label="Player name" value="${esc(find)}"><div class="opts" id="opts"></div><p class="msg" role="status">${esc(msg)}</p><div class="row"><button class="alt" id="scout" ${S.helps && !scouted() ? '' : 'disabled'}>${scouted() ? 'Five shown' : 'Show 5 who fit (1 help)'}</button><button class="alt" id="back">Take link back</button></div></div>`;
    else h += `<div class="man ghost">${i === T.length && msg ? esc(msg) : 'Player ' + (i + 1)}</div>`;
  }
  $('chain').innerHTML = h; if ($('opts')) drawOpts();
  $('rack').innerHTML = B.ids.map((id, i) => { const t = tile(id), u = !L.includes(i); return `<div class="slotrow"><button class="tile ${u ? 'used' : ''}" data-i="${i}" ${u ? 'disabled' : ''}><b>${t.n}</b><span>${t.d}</span></button><button class="re" data-re="${i}" ${u || !S.helps || S.done ? 'disabled' : ''} aria-label="Reroll ${t.n}, uses one help" title="Reroll this link">${RE}</button></div>`; }).join('');
  $('helps').innerHTML = `<span class="pips" aria-hidden="true">${[0, 1].map(i => `<i class="${i < S.helps ? 'on' : ''}"></i>`).join('')}</span><b>${S.helps} help${S.helps === 1 ? '' : 's'} left</b>`;
  const P = power(T, S.miss), full = T.length === 5;
  const lad = B.rounds.map((r, i) => `<div class="${res ? (res.s[i] ? (res.s[i][0] === '4' ? 'w' : 'l') : '') : ''}"><span>${['First round', 'Second round', 'Conference finals', 'The Finals'][i]}: ${r.n}</span><span>${res ? (res.s[i] ? (res.s[i][0] === '4' ? 'Won ' : 'Lost ') + res.s[i] : '') : r.p.toFixed(1)}</span></div>`).join('');
  $('pt').textContent = res ? (res.won === 4 ? 'You got the ring' : res.won ? `Won ${res.won} round${res.won > 1 ? 's' : ''}` : 'Out in the first round') : 'Team power';
  $('score').innerHTML = `<div class="pw"><span class="big">${P.total.toFixed(1)}</span><span class="note">${full ? `Average ${P.avg.toFixed(1)}, ${P.cov} of 5 positions ${P.fit < 0 ? '−' : '+'}${Math.abs(P.fit)}` : `Average of ${T.length}. Fill all five positions for +3.`}${P.fouls ? `, wrong guesses −${P.fouls}` : S.miss ? `, ${S.miss} of 2 free misses used` : ''}</span></div>
  <p class="note" style="margin:4px 0 8px">${res ? '' : 'Match an opponent’s power to win the series. Your first two wrong guesses are free, then each costs 0.5.'}</p><div class="lad">${lad}</div>
  ${full && !res ? '<button id="go" style="width:100%;margin-top:12px">Play the playoffs</button>' : ''}
  ${res ? `<h2 style="margin-top:16px">Best five we found: ${B.top.total.toFixed(1)}</h2><p style="font-size:15px">${esc(B.top.team[0].n)}${B.top.ids.map((id, i) => `<br>→ <b>${esc(B.top.team[i + 1].n)}</b> <span class="note">${esc(tile(id).n)}: ${esc(link(id, B.top.team[i], B.top.team[i + 1]))}</span>`).join('')}</p><div class="row" style="margin-top:12px"><button id="share">Copy result</button><button class="alt" id="again">Change my team</button></div>` : ''}`;
  if (S.kind === 'daily') save('ringchase-day4', S);
}
function result() { const v = power(team(), S.miss).total, s = []; let won = 0; for (const r of B.rounds) { const x = series(Math.round((v - r.p) * 10) / 10); s.push(x); if (x[0] !== '4') break; won++; } return { v, s, won }; }

$('chain').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.re) reroll(-1); else if (b.dataset.k) choose(all[+b.dataset.k]); else if (b.dataset.cut) cut(+b.dataset.cut); else if (b.id === 'scout') { find = ''; scout(); } else if (b.id === 'back') { S.cur = null; msg = ''; draw(); }
});
$('chain').addEventListener('input', e => { if (e.target.id === 'find') { find = e.target.value; sel = 0; drawOpts(); } });
$('chain').addEventListener('keydown', e => {
  if (e.target.id !== 'find') return; const m = matches();
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, Math.min(m.length - 1, sel + (e.key === 'ArrowDown' ? 1 : -1))); drawOpts(); }
  if (e.key === 'Enter' && m[sel]) choose(m[sel]);
});
$('score').addEventListener('click', e => {
  if (e.target.id === 'go') { S.done = true; draw(); $('pt').scrollIntoView({ block: 'nearest' }); }
  if (e.target.id === 'again') { S.done = false; draw(); }
  if (e.target.id === 'share') { const r = result(), txt = `Swing the Rock ${S.kind === 'daily' ? '#' + today : 'practice'}${S.helps < 2 ? ` (${2 - S.helps} help${S.helps ? '' : 's'})` : ''}\n${B.start.n} + 4 links = ${r.v.toFixed(1)}\n${B.rounds.map((_, i) => i < r.won ? '🟧' : '⬜').join('')}${r.won === 4 ? ' 💍' : ''}`; navigator.clipboard.writeText(txt).then(() => e.target.textContent = 'Copied', () => e.target.textContent = 'Copy blocked here'); }
});
// tiles: tap to place, or drag onto the open gap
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
$('rack').addEventListener('click', e => { const r = e.target.closest('.re'); if (r) return reroll(+r.dataset.re); const b = e.target.closest('.tile:not(.used)'); if (b && !skip) place(+b.dataset.i); });

const seedNow = () => (Math.random() * 1e9) | 0, dayseed = 20261215 + (today - 1) * 7919;
$('daily').onclick = () => setBoard('daily', dayseed);
$('shuffle').onclick = () => { setBoard('practice', seedNow()); scrollTo(0, 0); };
$('book').innerHTML = [[1, 'Easy'], [2, 'Medium'], [3, 'Hard, only on boards you build']].map(([l, n]) => `<h3>${n}</h3><div class="links">${TILES.filter(t => t.lv === l).map(t => `<button data-id="${t.id}" aria-pressed="false"><b>${t.n}</b>${t.d}</button>`).join('')}</div>`).join('');
$('book').onclick = e => { const b = e.target.closest('button'); if (!b) return; const id = b.dataset.id; if (picks.has(id)) picks.delete(id); else if (picks.size < 4) picks.add(id); b.setAttribute('aria-pressed', picks.has(id)); $('custom').parentNode.classList.toggle('on', picks.size > 0); $('custom').disabled = picks.size !== 4 || !all.length; $('custom').textContent = picks.size === 4 ? 'Play these four' : 'Pick four links'; $('cn').textContent = picks.size && picks.size < 4 ? `${picks.size} of 4 picked` : ''; };
$('custom').onclick = () => { if (setBoard('practice', seedNow(), [...picks])) scrollTo(0, 0); };

const start = async data => {
  try { const r = await fetch('players.json'); if (!r.ok) throw r.status; all = await r.json(); } catch { $('chain').innerHTML = '<p>The player list didn’t load. Reload the page to try again.</p>'; return; }
  byR = [...all].sort((a, b) => b.r - a.r);
  const s = data?.S?.v === 4 ? data.S : null; if (s && setBoard(s.kind, s.seed, s.ids || undefined)) { resume(s); draw(); } else setBoard('daily', dayseed);
};
window.claude?.hot?.snapshot?.(() => ({ S }));
if (window.claude?.hot?.ready) window.claude.hot.ready(start); else start(window.claude?.hot?.data ?? {});
}
