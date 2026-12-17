// Tiny local server: node tools/serve.js, then open http://localhost:3000
const http = require('http'), fs = require('fs'), path = require('path'), dist = path.join(__dirname, '../dist');
const TYPES = { '.html': 'text/html; charset=utf-8', '.json': 'application/json; charset=utf-8', '.woff2': 'font/woff2' };
http.createServer((q, s) => {
  let u = decodeURIComponent(q.url.split('?')[0]); if (u === '/') u = '/index.html';
  const f = path.join(dist, path.normalize(u)), type = TYPES[path.extname(f)];
  if (!f.startsWith(dist + path.sep) || !type || !fs.existsSync(f)) { s.writeHead(404); return s.end('Not found'); }
  s.writeHead(200, { 'Content-Type': type }); fs.createReadStream(f).pipe(s);
}).listen(3000, '127.0.0.1', () => console.log('http://localhost:3000'));
