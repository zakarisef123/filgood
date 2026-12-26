/* Aperçu local avec les fonctions de paiement : npm run build && npm run serve */
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
const dist = path.resolve(import.meta.dirname, '../dist');
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.xml': 'application/xml', '.txt': 'text/plain' };
const csp = (await readFile(path.join(dist, '../netlify.toml'), 'utf8')).match(/Content-Security-Policy = "(.*)"/)[1];
const port = Number(process.env.PORT ?? 8888);
http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const fn = url.pathname.match(/^\/\.netlify\/functions\/([a-z-]+)$/)?.[1];
  if (fn) {
    const corps = []; for await (const m of req) corps.push(m);
    const { default: f } = await import(`../netlify/functions/${fn}.mjs`);
    const r = await f(new Request(url, { method: req.method, headers: req.headers, body: corps.length ? Buffer.concat(corps) : undefined }));
    res.writeHead(r.status, Object.fromEntries(r.headers)); return res.end(await r.text());
  }
  let f = path.normalize(path.join(dist, decodeURIComponent(url.pathname)));
  if (!f.startsWith(dist)) { res.writeHead(403); return res.end(); }
  if (url.pathname.endsWith('/')) f = path.join(f, 'index.html');
  const contenu = req.method === 'POST' ? null : await readFile(f).catch(() => null);
  res.writeHead(contenu ? 200 : 404, { 'Content-Type': contenu ? types[path.extname(f)] ?? 'application/octet-stream' : types['.html'], 'Content-Security-Policy': csp });
  res.end(contenu ?? await readFile(path.join(dist, '404.html')));
}).listen(port, () => console.log(`http://localhost:${port}`));
