// Tiny local server: node tools/serve.js, then open http://localhost:3000
const http = require('http'), fs = require('fs'), path = require('path'), dist = path.join(__dirname, '../dist');
const files = { '/': ['index.html', 'text/html; charset=utf-8'], '/index.html': ['index.html', 'text/html; charset=utf-8'], '/players.json': ['players.json', 'application/json; charset=utf-8'] };
http.createServer((q, s) => { const f = files[q.url.split('?')[0]]; if (!f) { s.writeHead(404); return s.end('Not found'); } s.writeHead(200, { 'Content-Type': f[1] }); fs.createReadStream(path.join(dist, f[0])).pipe(s); }).listen(3000, '127.0.0.1', () => console.log('http://localhost:3000'));
