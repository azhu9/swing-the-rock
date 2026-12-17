// Plans the daily boards ahead of time so the page opens instantly: node tools/days.js [days]
// Writes data/days.json. Run it again after changing links, ratings or player data (npm test checks it still matches).
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..'), E = require('../src/engine.js');
const all = JSON.parse(fs.readFileSync(path.join(root, 'data/players.json'))); E.setMeta(JSON.parse(fs.readFileSync(path.join(root, 'data/meta.json')))); E.setPlayers(all);
const byR = [...all].sort((a, b) => b.r - a.r), N = +process.argv[2] || 400, out = [], t0 = Date.now();
for (let d = 1; d <= N; d++) {
  const avoid = out.slice(-3).flatMap(b => b.ids);
  const b = E.makeBoard(E.daySeed(d), all, byR, undefined, d, avoid);
  if (!b) throw new Error('No board for day ' + d);
  out.push(E.packBoard(b));
  if (d % 50 === 0) console.log(`day ${d}, ${((Date.now() - t0) / 1000).toFixed(0)}s`);
}
fs.writeFileSync(path.join(root, 'data/days.json'), '[\n' + out.map(b => JSON.stringify(b)).join(',\n') + '\n]\n');
console.log(`Wrote ${N} daily boards to data/days.json`);
