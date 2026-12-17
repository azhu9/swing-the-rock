// Scoring, board rules and the planned daily boards in data/days.json.
const fs = require('fs'), path = require('path'), E = require('../src/engine.js'), root = path.join(__dirname, '..');
const all = JSON.parse(fs.readFileSync(path.join(root, 'data/players.json'))); E.setMeta(JSON.parse(fs.readFileSync(path.join(root, 'data/meta.json')))); E.setPlayers(all);
const byR = [...all].sort((a, b) => b.r - a.r), P = n => all.find(p => p.n === n);
let bad = 0; const check = (ok, what) => { if (!ok) { bad++; console.log('BAD', what); } };

// scoring
const five = ['Stephen Curry', 'Klay Thompson', 'Kevin Durant', 'Draymond Green', 'Zaza Pachulia'].map(P);
const pw = E.power(five);
check(Math.abs(pw.avg - five.reduce((s, p) => s + p.r, 0) / 5) < 1e-9, 'power average');
check(E.power(five, 2).fouls === 0 && E.power(five, 4).fouls === 1, 'first two misses are free, then 0.5 each');
check(E.power(five, 0, 2).total - pw.total === 2 * E.NL, 'no-look passes add NL each');
check(E.series(5) === '4-0' && E.series(0) === '4-3' && E.series(-0.1) === '3-4' && E.series(-9) === '0-4', 'series results');
check(all.every((p, i) => p.k === i), 'fame rank matches array index');

// no-look: the most famous fit is never a no-look pass
const lebron = P('LeBron James'), ad = P('Anthony Davis');
check(E.link('team', lebron, ad) && !E.noLook('team', lebron, ad), 'Anthony Davis is an obvious LeBron teammate');

// level mix
const lv = id => E.tile(id).lv;
check(E.TILES.length === 35 && new Set(E.TILES.map(t => t.id)).size === 35, '35 unique links');
check(E.TILES.filter(t => t.luck).every(t => t.lv === 3), 'luck links are all hard');

// planned daily boards
const days = JSON.parse(fs.readFileSync(path.join(root, 'data/days.json')));
const starters = new Set(E.starters(all));
check(days.length >= 365, 'at least a year of daily boards planned');
days.forEach((o, i) => {
  const d = i + 1, b = E.unpackBoard(o, all);
  if (!b) return check(false, `day ${d} does not match the player file; run node tools/days.js`);
  check(starters.has(b.start), `day ${d} starter is in the starter pool`);
  check(b.ids.map(lv).sort().join('') === [...E.MIX].sort().join(''), `day ${d} has one easy, two medium, one hard link`);
  check(b.ids.every(id => !E.tile(id).luck), `day ${d} has no luck links`);
  const recent = days.slice(Math.max(0, i - 3), i).flatMap(x => x.ids);
  check(b.ids.every(id => !recent.includes(id)), `day ${d} repeats a link from the last three days`);
  const t = b.top.team; let looks = 0;
  for (let j = 1; j < 5; j++) { check(E.link(b.top.ids[j - 1], t[j - 1], t[j]), `day ${d} best team link ${j}`); if (E.noLook(b.top.ids[j - 1], t[j - 1], t[j])) looks++; }
  check(Math.abs(E.power(t, 0, looks).total - b.top.total) < 1e-6, `day ${d} best team power`);
  check(b.rounds.every((r, k) => Math.abs(r.p - Math.round((b.top.total - E.OFF[k]) * 10) / 10) < 1e-9), `day ${d} opponents`);
});

// the planner is deterministic: day 1 has nothing to avoid, so a fresh board must match the stored one
const d1 = E.makeBoard(E.daySeed(1), all, byR, undefined, 1);
check(JSON.stringify(E.packBoard(d1)) === JSON.stringify(days[0]), 'day 1 rebuilds the same board');

console.log(bad ? `${bad} problem(s)` : `ok: scoring, links and ${days.length} daily boards`);
if (bad) process.exitCode = 1;
