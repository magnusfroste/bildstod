// The app's server – copy this file to server.js when the app needs to keep data or secrets.
//
// It serves the built frontend (dist/) and a small JSON API under /api/, with its data in SQLite.
// No packages to install: node:http and node:sqlite are part of Node.
//   - While you build, Studio runs it next to the preview and restarts it when this file changes.
//   - Published, it runs as `npm start` on Shipholm with a disk for its data.
// The frontend calls it with a path that works in both places:
//   fetch(import.meta.env.BASE_URL + 'api/items')
import { existsSync, mkdirSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, resolve, sep } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const PORT = Number(process.env.PORT || 8080);
// Where data lives. Published, DATA_DIR is a disk that survives restarts and is backed up;
// everything else on the file system is thrown away when the app restarts.
const DATA_DIR = process.env.DATA_DIR || '/data';
mkdirSync(DATA_DIR, { recursive: true });

const db = new DatabaseSync(join(DATA_DIR, 'app.db'));
db.exec(`
  create table if not exists items (
    id integer primary key,
    text text not null,
    created text not null default current_timestamp
  )
`);

// ---------------------------------------------------------------- the API: add routes here
// A handler gets { body, query, params } and returns what is sent as JSON.
// Throw fail(400, 'why') to refuse a request.
const routes = [];
const route = (method, path, handler) => routes.push({ method, parts: path.split('/').filter(Boolean), handler });
const fail = (status, message) => Object.assign(new Error(message), { status });

route('GET', '/api/items', () => db.prepare('select id, text, created from items order by id desc limit 200').all());

route('POST', '/api/items', ({ body }) => {
  const text = String(body.text || '').trim().slice(0, 500);
  if (!text) throw fail(400, 'text is required');
  const { lastInsertRowid } = db.prepare('insert into items (text) values (?)').run(text);
  return db.prepare('select id, text, created from items where id = ?').get(lastInsertRowid);
});

route('DELETE', '/api/items/:id', ({ params }) => {
  db.prepare('delete from items where id = ?').run(Number(params.id));
  return { ok: true };
});

// ---------------------------------------------------------------- plumbing (rarely needs changes)
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8' };
const DIST = resolve('dist');

function match(method, pathname) {
  const parts = pathname.split('/').filter(Boolean);

  for (const r of routes) {
    if (r.method !== method || r.parts.length !== parts.length) continue;
    const params = {};
    if (r.parts.every((p, i) => (p.startsWith(':') ? ((params[p.slice(1)] = decodeURIComponent(parts[i])), true) : p === parts[i]))) {
      return { handler: r.handler, params };
    }
  }

  return null;
}

async function readJson(req) {
  const chunks = [];
  let size = 0;

  for await (const chunk of req) {
    size += chunk.length;
    if (size > 100_000) throw fail(413, 'the request is too large');
    chunks.push(chunk);
  }

  if (!chunks.length) return {};

  try {
    const body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    return body && typeof body === 'object' ? body : {};
  } catch {
    throw fail(400, 'the request body is not JSON');
  }
}

function send(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(body), 'Cache-Control': 'no-store' });
  res.end(body);
}

async function sendFile(res, pathname) {
  // only files inside dist/, and the app's index.html for every other address (client-side routes)
  const wanted = resolve(DIST, `.${pathname}`);
  const inside = wanted === DIST || wanted.startsWith(DIST + sep);
  const file = inside && extname(wanted) && existsSync(wanted) ? wanted : join(DIST, 'index.html');

  try {
    const data = await readFile(file);
    const hashed = /\/assets\//.test(file);
    res.writeHead(200, { 'Content-Type': TYPES[extname(file)] || 'application/octet-stream', 'Cache-Control': hashed ? 'public, max-age=31536000, immutable' : 'no-cache' });
    res.end(data);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not built yet: run `npm run build`.\n');
  }
}

createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');

  try {
    if (url.pathname === '/api' || url.pathname.startsWith('/api/')) {
      const found = match(req.method, url.pathname);
      if (!found) throw fail(404, 'no such API route');
      const body = req.method === 'GET' || req.method === 'HEAD' ? {} : await readJson(req);
      return send(res, 200, (await found.handler({ body, query: Object.fromEntries(url.searchParams), params: found.params, req })) ?? { ok: true });
    }

    if (req.method !== 'GET' && req.method !== 'HEAD') throw fail(405, 'method not allowed');
    return await sendFile(res, url.pathname);
  } catch (error) {
    if (!error.status) console.error(error);
    return send(res, error.status || 500, { error: error.status ? error.message : 'something went wrong on the server' });
  }
}).listen(PORT, () => console.log(`listening on :${PORT}, data in ${DATA_DIR}`));
