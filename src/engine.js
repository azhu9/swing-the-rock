// Swing the Rock rules: link tiles, lineup rating, board maker. Plain functions, no page code.
const P5 = ['PG', 'SG', 'SF', 'PF', 'C'];
const yr = y => `${y - 1}-${String(y).slice(2)}`;
const ft = h => `${Math.floor(h / 12)}'${h % 12}"`;
const MON = 'January February March April May June July August September October November December'.split(' ');
const day = b => { const [y, m, d] = b.split('-').map(Number); return `${MON[m - 1]} ${d}, ${y}`; };
const SG = [[120, 'Capricorn'], [219, 'Aquarius'], [321, 'Pisces'], [420, 'Aries'], [521, 'Taurus'], [621, 'Gemini'], [723, 'Cancer'], [823, 'Leo'], [923, 'Virgo'], [1023, 'Libra'], [1122, 'Scorpio'], [1222, 'Sagittarius'], [1300, 'Capricorn']];
const sign = b => { if (!b) return ''; const [, m, d] = b.split('-').map(Number); return SG.find(s => m * 100 + d < s[0])[1]; };
const words = n => n.replace(/ (Jr\.|Sr\.|II|III|IV)$/, '').split(' ');
const first = p => words(p.n)[0], last = p => words(p.n).slice(1).join(' ') || p.n;
const I = s => s.normalize('NFD').replace(/[^A-Za-z]/g, '')[0].toUpperCase();
const both = (a, b) => (a || []).filter(x => (b || []).includes(x));
let META = { F: {}, T: {} };
const fr = t => META.F[t] || t;
const nick = t => { const w = (META.T[t] || t).split(' '); return /Trail/.test(META.T[t]) ? 'Trail Blazers' : w[w.length - 1]; };
const seasons = p => p.S || (p.S = p.s.flatMap(([a, b, t]) => Array.from({ length: b - a + 1 }, (_, i) => [a + i, t])));
const fran = p => p.X || (p.X = [...new Set(p.s.map(s => fr(s[2])))]);
// Same team, same season, and there at the same time: mid-season moves are placed by share of games played.
const stint = (p, y, t) => { const m = (p.v || {})[y], i = m ? m.findIndex(x => x[0] === t) : 0; return m ? [m[i][1], m[i][2], m, i] : [0, 1, null, 0]; };
const overlap = (a, b, y, t) => {
  const [s, e, m, i] = stint(a, y, t), [s2, e2, n, j] = stint(b, y, t);
  if (m && n && m.some((x, k) => k !== i && n.some((z, l) => l !== j && z[0] === x[0] && (k < i) !== (l < j)))) return false; // traded for each other
  return Math.min(e, e2) - Math.max(s, s2) > (m && n ? .1 : 0);
};
const shared = (a, b) => { const m = new Set(seasons(b).map(s => s.join())); return seasons(a).filter(s => m.has(s.join()) && overlap(a, b, s[0], s[1])); };
const DONE = 2025; // a last season at or before this one counts as retired

const TILES = [
  { id: 'fran', lv: 1, n: 'Same franchise', d: 'Both played for the same franchise, in any year.', t: (a, b) => { const f = both(fran(a), fran(b)); return f.length && `Both played for the ${nick(f[0])}`; }, f: p => `played for the ${fran(p).map(nick).join(', ')}` },
  { id: 'champ', lv: 1, n: 'Both champions', d: 'Both won at least one title, with any team.', t: (a, b) => a.w && b.w && `Rings in ${a.w[0]} and ${b.w[0]}`, f: p => p.w ? `won in ${p.w.join(', ')}` : 'never won a ring' },
  { id: 'star', lv: 1, n: 'Both All-Stars', d: 'Both picked for at least one All-Star Game.', t: (a, b) => a.a && b.a && `${a.a} and ${b.a} All-Star pick${a.a + b.a > 2 ? 's' : ''}`, f: p => p.a ? `has ${p.a} All-Star pick${p.a > 1 ? 's' : ''}` : 'was never an All-Star' },
  { id: 'high', lv: 1, n: 'Top-five picks', d: 'Both drafted in the top five, in any year.', t: (a, b) => a.d && b.d && a.d[1] > 0 && b.d[1] > 0 && a.d[1] < 6 && b.d[1] < 6 && `Picked No. ${a.d[1]} and No. ${b.d[1]}`, f: p => p.d && p.d[1] ? `went No. ${p.d[1]}` : 'has no draft slot on file' },
  { id: 'twenty', lv: 1, n: '20-point club', d: 'Both averaged 20 or more points for their career.', t: (a, b) => a.g >= 20 && b.g >= 20 && `${a.g} and ${b.g} points a game`, f: p => `averaged ${p.g}` },
  { id: 'era', lv: 1, n: 'Same era', d: 'Debuted within three seasons of each other.', t: (a, b) => Math.abs(a.f - b.f) < 4 && `Debuted in ${yr(a.f)} and ${yr(b.f)}`, f: p => `debuted in ${yr(p.f)}` },
  { id: 'ringless', lv: 1, n: 'Ringless stars', d: 'Both were All-Stars who haven’t won a title.', t: (a, b) => a.a && b.a && !a.w && !b.w && 'All-Stars without a ring', f: p => p.w ? `won in ${p.w.join(', ')}` : p.a ? 'is a ringless All-Star' : 'was never an All-Star' },
  { id: 'team', lv: 2, n: 'Teammates', d: 'On the same team in the same season.', t: (a, b) => { const s = shared(a, b); return s.length && `${nick(s[0][1])} together in ${yr(s[0][0])}`; }, f: p => `played for the ${fran(p).map(nick).join(', ')}` },
  { id: 'num', lv: 2, n: 'Same number', d: 'Wore the same jersey number at any point.', t: (a, b) => { const n = both(Object.keys(a.u || {}), Object.keys(b.u || {})); return n.length && `Both wore #${n[0]}`; }, f: p => p.u ? `wore #${Object.keys(p.u).join(', #')}` : 'has no number on file' },
  { id: 'class', lv: 2, n: 'Draft class', d: 'Drafted in the same year.', t: (a, b) => a.d && b.d && a.d[0] === b.d[0] && `Both drafted in ${a.d[0]}`, f: p => p.d ? `was drafted in ${p.d[0]}` : 'went undrafted' },
  { id: 'college', lv: 2, n: 'Same college', d: 'Went to the same college.', t: (a, b) => { const c = both(a.c, b.c); return c.length && `Both went to ${c[0]}`; }, f: p => p.c ? `went to ${p.c.join(', ')}` : 'has no college on file' },
  { id: 'first', lv: 2, n: 'Same first name', d: 'Share a first name, spelled the same.', t: (a, b) => first(a) === first(b) && `Two players named ${first(a)}`, f: p => `is a ${first(p)}` },
  { id: 'trophy', lv: 2, n: 'Trophy case', d: 'Both won the same award: MVP, Defensive Player, Rookie, Sixth Man or Most Improved.', t: (a, b) => { const m = both(a.m, b.m); return m.length && `Both won ${m[0]}`; }, f: p => p.m ? `won ${p.m.join(', ')}` : 'never won one of those awards' },

  { id: 'ring', lv: 2, n: 'Ring brothers', d: 'Won a championship together.', t: (a, b) => { const s = shared(a, b).map(x => x[0]), w = both(a.w, b.w).filter(y => s.includes(y)); return w.length && `Won the ${w[0]} title together`; }, f: p => p.w ? `won in ${p.w.join(', ')}` : 'never won a ring' },
  { id: 'ships', lv: 3, n: 'Just missed each other', d: 'Played for the same franchise, but were never teammates anywhere.', t: (a, b) => { if (shared(a, b).length) return 0; const f = both(fran(a), fran(b)); return f.length && `Both ${nick(f[0])}, never at the same time`; }, f: p => `played for the ${fran(p).map(nick).join(', ')}` },
  { id: 'path', lv: 3, n: 'Same travel agent', d: 'Played for at least three of the same franchises.', t: (a, b) => { const f = both(fran(a), fran(b)); return f.length > 2 && `Both played for the ${f.slice(0, 3).map(nick).join(', ')}`; }, f: p => `played for the ${fran(p).map(nick).join(', ')}` },
  { id: 'heir', lv: 3, n: 'Hand-me-down jersey', d: 'Wore the same number for the same franchise.', t: (a, b) => { for (const n in a.u || {}) { const f = both(a.u[n], (b.u || {})[n]); if (f.length) return `Both wore #${n} for the ${nick(f[0])}`; } return 0; }, f: p => p.u ? `wore ${Object.entries(p.u).map(([n, f]) => `#${n} (${f.map(nick).join(', ')})`).join('; ')}` : 'has no number on file' },
  { id: 'slot', lv: 3, n: 'Same draft slot', d: 'Picked at the same overall number, in different years.', t: (a, b) => a.d && b.d && a.d[1] && a.d[1] === b.d[1] && a.d[0] !== b.d[0] && `Both picked No. ${a.d[1]} overall`, f: p => p.d && p.d[1] ? `went No. ${p.d[1]} in ${p.d[0]}` : 'has no draft slot on file' },
  { id: 'allnba', lv: 2, n: 'All-NBA together', d: 'On the same All-NBA team in the same season.', t: (a, b) => { const m = both(a.t, b.t); return m.length && `All-NBA ${m[0].split(' ')[1]} team, ${yr(+m[0].split(' ')[0])}`; }, f: p => p.t ? `made All-NBA ${p.t.length} time${p.t.length > 1 ? 's' : ''}` : 'never made All-NBA' },
  { id: 'rook', lv: 3, n: 'All-Rookie class', d: 'Made an All-Rookie team in the same season.', t: (a, b) => a.o && a.o === b.o && `All-Rookie in ${yr(a.o)}`, f: p => p.o ? `made All-Rookie in ${yr(p.o)}` : 'never made All-Rookie' },
  { id: 'init', lv: 2, n: 'Same initials', d: 'Share first and last initials.', t: (a, b) => I(first(a)) + I(last(a)) === I(first(b)) + I(last(b)) && `Both ${I(first(a))}.${I(last(a))}.`, f: p => `is ${I(first(p))}.${I(last(p))}.` },
  { id: 'rival', lv: 2, n: 'Finals foes', d: 'Faced each other in an NBA Finals.', t: (a, b) => { const w = both(a.w, b.x)[0] || both(a.x, b.w)[0]; return w && `On opposite sides of the ${w} Finals`; }, f: p => p.w || p.x ? `was in the Finals in ${[...(p.w || []), ...(p.x || [])].sort().join(', ')}` : 'never reached the Finals' },
  { id: 'rings', lv: 2, n: 'Equal ring count', d: 'Won the same number of titles, at least two each.', t: (a, b) => (a.w || []).length > 1 && a.w.length === (b.w || []).length && `${a.w.length} rings each`, f: p => `has ${(p.w || []).length} ring${(p.w || []).length === 1 ? '' : 's'}` },
  { id: 'stars', lv: 3, luck: 1, n: 'Equal All-Star count', d: 'Picked for the same number of All-Star Games, at least one.', t: (a, b) => a.a && a.a === b.a && `${a.a} All-Star pick${a.a > 1 ? 's' : ''} each`, f: p => `has ${p.a || 0} All-Star pick${p.a === 1 ? '' : 's'}` },
  { id: 'prep', lv: 3, luck: 1, n: 'Skipped college', d: 'Neither played US college ball: straight from high school or overseas.', t: (a, b) => !a.c && !b.c && a.f > 1974 && b.f > 1974 && 'Neither played college ball', f: p => p.c ? `went to ${p.c[0]}` : 'skipped college' },

  { id: 'torch', lv: 3, n: 'Passing the torch', d: 'One debuted the season right after the other’s last.', t: (a, b) => { const [x, y] = a.l < b.l ? [a, b] : [b, a]; return x.l + 1 === y.f && `${x.n} left after ${yr(x.l)}, ${y.n} arrived in ${yr(y.f)}`; }, f: p => `played from ${yr(p.f)} to ${yr(p.l)}` },
  { id: 'bye', lv: 3, n: 'Farewell tour', d: 'Played their final season in the same year.', t: (a, b) => a.l === b.l && a.l <= DONE && `Both last played in ${yr(a.l)}`, f: p => p.l > DONE ? 'was still playing recently' : `last played in ${yr(p.l)}` },
  { id: 'birth', lv: 3, luck: 1, n: 'Born a month apart', d: 'Born within 30 days of each other.', t: (a, b) => { if (!a.b || !b.b) return 0; const n = Math.round(Math.abs(Date.parse(a.b) - Date.parse(b.b)) / 864e5); return n <= 30 && (n ? `Born ${n} day${n > 1 ? 's' : ''} apart` : 'Born on the same day'); }, f: p => p.b ? `was born ${day(p.b)}` : 'has no birthday on file' },
  { id: 'zodiac', lv: 3, luck: 1, n: 'Same star sign', d: 'Share a zodiac sign.', t: (a, b) => a.b && b.b && sign(a.b) === sign(b.b) && `Both ${sign(a.b)}`, f: p => p.b ? `is a ${sign(p.b)}` : 'has no birthday on file' },
  { id: 'ppg', lv: 3, luck: 1, n: 'Scoring twins', d: 'Career points per game within 0.2 of each other, both 10 or more.', t: (a, b) => a.g >= 10 && b.g >= 10 && Math.abs(a.g - b.g) < .25 && `${a.g} and ${b.g} points a game`, f: p => `averaged ${p.g}` },
  { id: 'tall', lv: 3, luck: 1, n: 'Eye to eye', d: 'Same listed height, but no position in common.', t: (a, b) => a.h === b.h && !both(a.p, b.p).length && `Both listed at ${ft(a.h)}`, f: p => `is ${ft(p.h)}, ${p.p.map(i => P5[i]).join('/')}` },
  { id: 'gap', lv: 3, luck: 1, n: 'A foot apart', d: 'At least 12 inches of height between them.', t: (a, b) => Math.abs(a.h - b.h) > 11 && `${ft(a.h)} and ${ft(b.h)}`, f: p => `is ${ft(p.h)}` },
  { id: 'next', lv: 3, n: 'Draft night neighbors', d: 'Picked within two spots of each other in the same draft.', t: (a, b) => a.d && b.d && a.d[1] && b.d[1] && a.d[0] === b.d[0] && Math.abs(a.d[1] - b.d[1]) < 3 && `No. ${a.d[1]} and No. ${b.d[1]} in ${a.d[0]}`, f: p => p.d && p.d[1] ? `went No. ${p.d[1]} in ${p.d[0]}` : 'has no draft slot on file' },
  { id: 'name', lv: 2, n: 'Name chain', d: 'The new player’s first name starts with the last player’s last initial. Larry Bird, then Bill Russell.', t: (a, b) => I(last(a)) === I(first(b)) && `${last(a)} to ${first(b)}`, f: (p, isNew) => isNew ? `starts with ${I(first(p))}` : `ends on ${I(last(p))}` },
  { id: 'same', lv: 3, n: 'Same last name', d: 'Share a last name. Related or not.', t: (a, b) => last(a) === last(b) && `Both named ${last(a)}`, f: p => `is a ${last(p)}` },
];
const tile = id => TILES.find(t => t.id === id);
const link = (id, a, b) => a !== b && tile(id).t(a, b) || '';
// No-look pass: a correct pick who is outside the 150 most famous players and isn't one of the 8 most famous answers for that pass.
const NL = 2, OBVIOUS = 8, HOUSEHOLD = 150, seen8 = new Map();
let FAMOUS = []; // every player, most famous first; set once the data loads
const obvious = (id, p) => { const k = p.k + '|' + id; if (!seen8.has(k)) { const o = new Set(); for (const q of FAMOUS) if (q !== p && link(id, p, q)) { o.add(q.k); if (o.size >= OBVIOUS) break; } seen8.set(k, o); } return seen8.get(k); };
const noLook = (id, p, q) => q.k >= HOUSEHOLD && !!link(id, p, q) && !obvious(id, p).has(q.k);
const setPlayers = all => { FAMOUS = [...all].sort((a, b) => a.k - b.k); };

function spots(team) { // give each player a position, covering as many of the five as possible
  const at = Array(5).fill(-1);
  const put = (i, seen) => team[i].p.some(q => { if (seen[q]) return false; seen[q] = 1; if (at[q] < 0 || put(at[q], seen)) { at[q] = i; return true; } return false; });
  team.forEach((_, i) => put(i, []));
  return at;
}
const BONUS = [0, -3, -2, 0, 1.5, 3];
function power(team, misses = 0, looks = 0) {
  const cov = spots(team).filter(i => i >= 0).length, avg = team.reduce((s, p) => s + p.r, 0) / team.length;
  const fit = team.length === 5 ? BONUS[cov] : 0, fouls = Math.max(0, misses - 2) * .5, nl = looks * NL;
  return { avg, cov, fit, fouls, nl, total: avg + fit + nl - fouls };
}
const cache = new Map(); // strongest fits for a player and link
function best(start, ids, byR) { // beam search over every order of the four links
  let beam = [{ team: [start], used: [], looks: 0 }];
  // strongest fits, plus the strongest lesser-known fits so no-look passes get a fair look
  const opts = (p, id) => { const k = p.k + '|' + id; if (!cache.has(k)) { const o = [], ob = obvious(id, p); let deep = 0; for (const q of byR) if (link(id, p, q)) { const nl = !ob.has(q.k); if (o.length < 25 || nl && deep < 10) { o.push(q); if (nl) deep++; } if (o.length >= 25 && deep >= 10) break; } cache.set(k, o); } return cache.get(k); };
  for (let step = 0; step < 4; step++) {
    const groups = {};
    for (const b of beam) ids.forEach((id, i) => {
      if (b.used.includes(i)) return;
      const p = b.team.at(-1);
      for (const q of opts(p, id)) if (!b.team.includes(q)) {
        const team = [...b.team, q], used = [...b.used, i], g = [...used].sort().join(''), looks = b.looks + (noLook(id, p, q) ? 1 : 0);
        const s = team.reduce((x, p) => x + p.r, 0) / 5 + spots(team).filter(x => x >= 0).length * .8 + looks * NL;
        (groups[g] ||= []).push({ team, used, looks, s });
      }
    });
    beam = Object.values(groups).flatMap(g => g.sort((a, b) => b.s - a.s).slice(0, 90));
  }
  let top = null;
  for (const b of beam) { const v = power(b.team, 0, b.looks).total; if (!top || v > top.total) top = { total: v, team: b.team, ids: b.used.map(i => ids[i]), looks: b.looks }; }
  return top;
}
function rng(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const RIVALS = [
  ['2007 Cavaliers', '1999 Knicks', '2001 76ers', '2003 Nets', '2010 Magic', '1994 Pacers', '2015 Hawks', '2021 Hawks', '2012 Clippers', '2016 Trail Blazers', '2023 Heat'],
  ['1993 Suns', '2000 Trail Blazers', '1995 Magic', '2002 Kings', '1997 Jazz', '2018 Rockets', '2013 Pacers', '2024 Timberwolves', '2022 Mavericks', '2019 Bucks', '2025 Pacers'],
  ['2004 Pistons', '2011 Mavericks', '1994 Rockets', '2019 Raptors', '2008 Celtics', '1989 Pistons', '2020 Lakers', '2021 Bucks', '2010 Lakers', '2022 Warriors'],
  ['1996 Bulls', '2017 Warriors', '1986 Celtics', '1987 Lakers', '2001 Lakers', '2014 Spurs', '2013 Heat', '2024 Celtics', '2025 Thunder', '2016 Cavaliers'],
];
// How far below the best five we can find each round sits. Tuned so a player who only picks the most famous fits
// (an expert who knows the 150 best-known players) wins about two rounds on average and the ring about one board in eight.
// The Finals team equals the best five we found, so the ring is always possible. Re-check with a simulation after changing links.
const OFF = [3, 1.5, 0.6, 0];
// Starters are well-known players from the last 15 or so years, good but not superstars.
const starters = all => all.filter(p => p.l >= 2014 && p.f >= 1998 && p.k < 520 && p.r >= 74 && p.r <= 88.5);
const clash = ids => [['team', 'fran'], ['champ', 'ring'], ['star', 'ringless'], ['champ', 'ringless'], ['era', 'class'], ['star', 'twenty'], ['num', 'heir'], ['high', 'slot'], ['class', 'next'], ['champ', 'rings'], ['ring', 'rings'], ['team', 'ships'], ['fran', 'ships'], ['fran', 'path'], ['first', 'name'], ['init', 'name'], ['init', 'first'], ['init', 'same'], ['star', 'allnba']].some(x => x.every(i => ids.includes(i)));
// Daily and random boards: one easy link, two medium, one hard. Luck links (birthdays, heights) only on boards the player builds.
const tier = lv => TILES.filter(t => t.lv === lv && !t.luck).map(t => t.id);
const MIX = [1, 2, 2, 3];
const fits = (all, id, p) => all.filter(q => q.k < 600 && link(id, p, q)).length;
const shuffle = (a, r) => a.map(x => [r(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
// Rerolls keep the opponents, and never leave a board much weaker than the one before.
function newLink(b, i, last, seed, all, byR) {
  const lv = tile(b.ids[i]).lv, opts = shuffle(tier(lv).filter(id => !b.ids.includes(id)), rng(seed));
  let keep = null;
  for (const min of [4, 1, 0]) for (const id of keep ? [] : opts) {
    const ids = b.ids.map((x, k) => k === i ? id : x); if (clash(ids) || fits(all, id, last) < min) continue;
    const top = best(b.start, ids, byR); if (!top) continue;
    if (!keep || top.total > keep.top.total) keep = { ...b, ids, top };
    if (top.total >= b.top.total - .7) return { ...b, ids, top };
  }
  return keep;
}
function newStarter(b, seed, all, byR) {
  let keep = null, n = 0;
  for (const min of [3, 2, 1]) for (const start of keep ? [] : shuffle(starters(all).filter(p => p !== b.start), rng(seed))) {
    if (b.ids.filter(id => fits(all, id, start) >= 4).length < min) continue;
    const top = best(start, b.ids, byR); if (!top) continue;
    if (!keep || top.total > keep.top.total) keep = { ...b, start, top };
    if (top.total >= b.top.total - .7) return { ...b, start, top };
    if (++n > 12) break;
  }
  return keep;
}
function makeBoard(seed, all, byR, pickIds, day, avoid = []) { // avoid: links used on recent days
  const r = rng(seed), any = a => a[Math.floor(r() * a.length)];
  const pool = starters(all), turn = day && shuffle(pool, rng(823))[day % pool.length]; // daily starters take turns
  for (let n = 0; n < 400; n++) {
    const start = turn && n < 200 ? turn : any(pool); let ids = pickIds;
    if (!ids) {
      ids = [];
      for (const lv of MIX) { const o = tier(lv).filter(id => !ids.includes(id) && (n > 250 || !avoid.includes(id))); ids.push(any(o)); }
      if (clash(ids)) continue;
    }
    const open = ids.filter(id => fits(all, id, start) >= 4).length;
    if (open < (pickIds ? 1 : 3) && !(pickIds && n > 300)) continue;
    const top = best(start, ids, byR);
    if (!top || !pickIds && top.total < 91) continue;
    return { start, ids, top, rounds: RIVALS.map((l, i) => ({ n: any(l), p: Math.round((top.total - OFF[i]) * 10) / 10 })) };
  }
  return null;
}
const daySeed = d => 20261215 + (d - 1) * 7919;
// Planned daily boards are stored by player index; c and n catch a player file rebuilt since planning.
const packBoard = b => ({ s: b.start.k, n: b.start.n, ids: b.ids, r: b.rounds.map(r => [r.n, r.p]), t: b.top.team.map(p => p.k), ti: b.top.ids, tt: b.top.total, tl: b.top.looks });
const unpackBoard = (o, all) => o && all[o.s] && all[o.s].n === o.n && o.t.every(k => all[k]) ? { start: all[o.s], ids: o.ids, rounds: o.r.map(([n, p]) => ({ n, p })), top: { team: o.t.map(k => all[k]), ids: o.ti, total: o.tt, looks: o.tl } } : null;
function series(diff) { return diff >= 5 ? '4-0' : diff >= 2.5 ? '4-1' : diff >= 1 ? '4-2' : diff >= 0 ? '4-3' : diff >= -1 ? '3-4' : diff >= -2.5 ? '2-4' : diff >= -5 ? '1-4' : '0-4'; }
if (typeof module !== 'undefined') module.exports = { OFF, daySeed, packBoard, unpackBoard, setPlayers, noLook, obvious, NL, MIX, tier, starters, newLink, newStarter, TILES, link, power, best, makeBoard, spots, setMeta: m => META = m, series, tile };
