// Joins src/ and data/ into dist/, a static site with no dependencies.
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..'), r = f => fs.readFileSync(path.join(root, f), 'utf8');
const engine = r('src/engine.js').split('if (typeof module')[0].replace('let META = { F: {}, T: {} };', () => `let META = ${r('data/meta.json')};`);
fs.mkdirSync(path.join(root, 'dist'), { recursive: true });
fs.writeFileSync(path.join(root, 'dist/index.html'), r('src/head.html') + engine + r('src/ui.js') + '</script></body></html>\n');
fs.copyFileSync(path.join(root, 'data/players.json'), path.join(root, 'dist/players.json'));
console.log('Built dist/');
