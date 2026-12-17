// Joins src/ and data/ into dist/, a static site with no dependencies.
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..'), r = f => fs.readFileSync(path.join(root, f), 'utf8');
const engine = r('src/engine.js').split('if (typeof module')[0].replace('let META = { F: {}, T: {} };', () => `let META = ${r('data/meta.json')};`);
fs.rmSync(path.join(root, 'dist'), { recursive: true, force: true });
fs.mkdirSync(path.join(root, 'dist/fonts'), { recursive: true });
fs.writeFileSync(path.join(root, 'dist/index.html'), r('src/head.html') + engine + r('src/ui.js') + '</script></body></html>\n');
for (const f of ['players.json', 'days.json']) fs.copyFileSync(path.join(root, 'data', f), path.join(root, 'dist', f));
for (const f of fs.readdirSync(path.join(root, 'src/fonts')).filter(f => f.endsWith('.woff2'))) fs.copyFileSync(path.join(root, 'src/fonts', f), path.join(root, 'dist/fonts', f));
console.log('Built dist/');
