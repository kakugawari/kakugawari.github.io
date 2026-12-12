/* 開発用のかんたんな静的サーバー: node tools/serve.js [port]
 * 置き場のいちばん上から配る。アプリは http://localhost:8080/<フォルダ名>/ で開く。
 * 一覧ページが読む apps.json は、その場で作って返す (公開のときは build-site.js が書く) */
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const A = require('./apps.js');

const ROOT = A.ROOT;
const PORT = Number(process.argv[2] || process.env.PORT || 8080);

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.gif': 'image/gif', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.woff2': 'font/woff2', '.wasm': 'application/wasm'
};

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  let rel = decodeURIComponent(url.pathname);
  if (rel === '/apps.json') {
    res.writeHead(200, { 'Content-Type': TYPES['.json'], 'Cache-Control': 'no-store' }).end(JSON.stringify(A.appsJson()));
    return;
  }
  if (rel.endsWith('/')) rel += 'index.html';
  const file = path.join(ROOT, rel);
  if (!file.startsWith(ROOT + path.sep) || /[\\/](?:\.git|node_modules)[\\/]/.test(file)) {
    res.writeHead(403).end('Forbidden');
    return;
  }
  fs.readFile(file, (err, data) => {
    if (err) {
      // フォルダ名だけで来たら、/ を付けて開き直させる (相対パスがずれないように)
      if (!rel.endsWith('/') && fs.existsSync(path.join(ROOT, rel, 'index.html'))) {
        res.writeHead(301, { Location: rel + '/' }).end();
        return;
      }
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Not Found');
      return;
    }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' }).end(data);
  });
});

server.listen(PORT, () => {
  console.log(`アプリ置き場: http://localhost:${PORT}/`);
});
