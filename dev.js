import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

const assets = new Map([
  ['/', 'text/html'], ['/index.html', 'text/html'], ['/style.css', 'text/css'],
  ['/app.js', 'text/javascript'], ['/engine.js', 'text/javascript'], ['/mark.svg', 'image/svg+xml']
]);
createServer(async (req, res) => {
  const path = req.url.split('?')[0];
  if (!assets.has(path)) return res.writeHead(404).end();
  try {
    const file = path === '/' ? '/index.html' : path;
    const data = await readFile(new URL('./docs' + file, import.meta.url));
    res.writeHead(200, { 'Content-Type': assets.get(path) + '; charset=utf-8' }).end(data);
  } catch {
    res.writeHead(500).end();
  }
}).listen(4173, '127.0.0.1', () => console.log('PrintCost http://127.0.0.1:4173'));
