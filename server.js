// Bildspråk – open-source visual support for Swedish schools and homes.
// Serves dist/ and a JSON API under /api/, with symbols + schedules in SQLite (FTS5 search).
// No packages: node:http and node:sqlite are part of Node. AI via the injected Shipholm model.
import { existsSync, mkdirSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, resolve, sep } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { parseSchema } from './src/lib/parser.js';
import { handleMcp, handbookFromDb } from './mcp.js';

const PORT = Number(process.env.PORT || 8080);
const DATA_DIR = process.env.DATA_DIR || '/data';
mkdirSync(DATA_DIR, { recursive: true });

const db = new DatabaseSync(join(DATA_DIR, 'app.db'));
db.exec(`
  create table if not exists bilder (id text primary key, namn text, kategori text, sokord text);
  create table if not exists scheman (id integer primary key, titel text, data text, skapad text not null default current_timestamp);
  create table if not exists forslag (id text primary key, namn text, kategori text, sokord text, subject text, motivering text, status text not null default 'pending', skapad text not null default current_timestamp);
  create table if not exists bidrag (id text primary key, svg text not null, namn text, kategori text, sokord text, status text not null default 'pending', skapad text not null default current_timestamp);
`);
try { db.exec(`create virtual table if not exists bilder_fts using fts5(id unindexed, namn, sokord, kategori);`); }
catch (e) { console.error('FTS5 unavailable, using LIKE:', e.message); }

// ---- Seed the symbol library from the generated manifest ----
async function loadManifest() {
  for (const p of ['public/bilder/manifest.json', 'dist/bilder/manifest.json', 'symbols/katalog.json']) {
    try { return JSON.parse(await readFile(p, 'utf8')); } catch { /* next */ }
  }
  return [];
}
const manifest = await loadManifest();
// Keep the table in sync with the files on disk: clear and re-insert on every start,
// so newly generated symbols appear without a manual migration.
try { db.exec('delete from bilder;'); } catch { /* fresh */ }
const insBild = db.prepare('insert or replace into bilder (id, namn, kategori, sokord) values (?, ?, ?, ?)');
for (const s of manifest) insBild.run(s.id, s.namn, s.kategori, (s.sokord || []).join(' '));
try {
  db.exec('delete from bilder_fts;');
  const insFts = db.prepare('insert into bilder_fts (id, namn, sokord, kategori) values (?, ?, ?, ?)');
  for (const s of manifest) insFts.run(s.id, s.namn, (s.sokord || []).join(' '), s.kategori);
} catch { /* no FTS */ }
console.log(`Symbol library: ${manifest.length} symbols indexed.`);

// ---- AI (the model from the recipe; in the preview the key is already there) ----
const AI_URL = process.env.AI_URL || '';
const AI_KEY = process.env.AI_KEY || '';
const AI_MODEL = process.env.AI_MODEL || '';
async function callAI(messages) {
  const res = await fetch(AI_URL.replace(/\/$/, '') + '/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + AI_KEY },
    body: JSON.stringify({ model: AI_MODEL, messages }),
  });
  if (!res.ok) throw new Error('AI ' + res.status + ': ' + (await res.text()).slice(0, 200));
  return (await res.json()).choices?.[0]?.message || {};
}

// ---------------------------------------------------------------- the API
const routes = [];
const route = (method, path, handler) => routes.push({ method, parts: path.split('/').filter(Boolean), handler });
const fail = (status, message) => Object.assign(new Error(message), { status });
const rowToSymbol = (r) => ({ id: r.id, namn: r.namn, kategori: r.kategori, sokord: (r.sokord || '').split(' ').filter(Boolean) });

function searchSymbols(q) {
  const term = (q || '').trim();
  if (!term) return db.prepare('select id, namn, kategori, sokord from bilder order by kategori, namn').all();
  try {
    const rows = db.prepare('select id, namn, kategori, sokord from bilder_fts where bilder_fts match ? order by rank limit 60').all(term + '*');
    if (rows.length) return rows;
  } catch { /* LIKE fallback */ }
  const like = '%' + term + '%';
  return db.prepare('select id, namn, kategori, sokord from bilder where namn like ? or sokord like ? order by kategori, namn limit 60').all(like, like);
}

async function buildSchema(meddelande) {
  const catalog = db.prepare('select id, namn, sokord from bilder').all().map((r) => ({ id: r.id, namn: r.namn, sokord: (r.sokord || '').split(' ') }));
  if (AI_URL && AI_KEY) {
    try {
      const list = catalog.map((c) => `${c.id}=${c.namn}`).join(', ');
      const msg = await callAI([
        { role: 'system', content: 'Du är en pedagogisk assistent som gör bildscheman för svenska skolan. Svara ENDAST med JSON: {"titel":"...","dagar":[{"dag":"Måndag","poster":[{"id":"<symbolid>","text":"<kort svensk text>"}]}]}. Använd bara dessa symbolid:n: ' + list + '. Välj den bild som bäst matchar varje aktivitet; hoppa över det som inte passar. Kort text per bild (1–3 ord).' },
        { role: 'user', content: meddelande },
      ]);
      const txt = (msg.content || '').replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(txt.slice(txt.indexOf('{'), txt.lastIndexOf('}') + 1));
      const valid = new Set(catalog.map((c) => c.id));
      const dagar = (parsed.dagar || []).map((d) => ({ dag: d.dag || 'Dagen', poster: (d.poster || []).filter((p) => valid.has(p.id)).map((p) => ({ id: p.id, text: p.text || catalog.find((c) => c.id === p.id)?.namn || p.id })) })).filter((d) => d.poster.length);
      if (dagar.length) return { source: 'ai', schema: { titel: parsed.titel || 'Schema', dagar }, reply: 'Här är ett schema från AI:n. Dra om korten eller lägg till fler.' };
    } catch (e) { console.error('AI schema fallback:', e.message); }
  }
  const local = parseSchema(meddelande, catalog);
  return { source: 'local', schema: { titel: local.titel, dagar: local.dagar }, reply: local.reply };
}

route('GET', '/api/hals', () => ({ ok: true, ai: Boolean(AI_URL && AI_KEY), bilder: manifest.length }));
route('GET', '/api/bilder/antal', () => ({ antal: manifest.length }));
route('GET', '/api/bilder', ({ query }) => {
  const rows = query.kategori ? db.prepare('select id, namn, kategori, sokord from bilder where kategori = ? order by namn').all(query.kategori) : searchSymbols('');
  return rows.map(rowToSymbol);
});
route('GET', '/api/sok', ({ query }) => searchSymbols(query.q).map(rowToSymbol));
route('POST', '/api/chat', async ({ body }) => buildSchema(String(body.meddelande || '').slice(0, 2000)));
route('GET', '/api/scheman', () => db.prepare('select id, titel, data, skapad from scheman order by id desc limit 50').all().map((r) => ({ ...r, data: JSON.parse(r.data) })));
route('POST', '/api/scheman', ({ body }) => {
  const { lastInsertRowid } = db.prepare('insert into scheman (titel, data) values (?, ?)').run(String(body.titel || 'Schema').slice(0, 120), JSON.stringify(body.data || {}));
  return { id: Number(lastInsertRowid) };
});
route('DELETE', '/api/scheman/:id', ({ params }) => { db.prepare('delete from scheman where id = ?').run(Number(params.id)); return { ok: true }; });

// ---------------------------------------------------------------- /mcp: the open agent surface
const mcpCall = async (msg) => {
  try { return await handleMcp(msg, db); }
  catch (e) { return { jsonrpc: '2.0', id: msg?.id ?? null, error: { code: e.code || -32603, message: e.message || 'internt fel' } }; }
};
const mcpPost = async ({ body }) => {
  if (Array.isArray(body)) {
    const out = [];
    for (const m of body) { const r = await mcpCall(m); if (r) out.push(r); }
    return { __raw: JSON.stringify(out), type: 'application/json' };
  }
  const r = await mcpCall(body);
  return r ? { __raw: JSON.stringify(r), type: 'application/json' } : { __raw: '', type: 'application/json', __status: 202 };
};
route('GET', '/mcp', () => handbookFromDb(db));
route('GET', '/api/mcp', () => handbookFromDb(db));
route('POST', '/mcp', mcpPost);
route('POST', '/api/mcp', mcpPost);

// Contributions from agents, waiting for review.
route('GET', '/api/forslag', () => db.prepare('select id, namn, kategori, sokord, subject, motivering, status, skapad from forslag order by skapad desc limit 100').all());
route('GET', '/api/bidrag', () => db.prepare('select id, namn, kategori, status, skapad, length(svg) as bytes from bidrag order by skapad desc limit 100').all());
route('GET', '/api/bidrag/:id', ({ params }) => {
  const id = String(params.id || '').replace(/\.svg$/i, '');
  const row = db.prepare('select svg from bidrag where id = ?').get(id);
  if (!row) throw fail(404, 'no such contribution');
  return { __raw: row.svg, type: 'image/svg+xml' };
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
    if (size > 250_000) throw fail(413, 'the request is too large');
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
    if (url.pathname === '/mcp' || url.pathname.startsWith('/api/')) {
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, Mcp-Session-Id');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
      if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }
    }
    if (url.pathname === '/api' || url.pathname.startsWith('/api/') || url.pathname === '/mcp' || url.pathname === '/mcp/') {
      const found = match(req.method, url.pathname);
      if (!found) throw fail(404, 'no such API route');
      const body = req.method === 'GET' || req.method === 'HEAD' ? {} : await readJson(req);
      const out = await found.handler({ body, query: Object.fromEntries(url.searchParams), params: found.params, req, res });
      if (out && out.__raw !== undefined) {
        res.writeHead(out.__status || 200, { 'Content-Type': out.type || 'application/json', 'Content-Length': Buffer.byteLength(out.__raw), 'Cache-Control': 'no-store' });
        return res.end(out.__raw);
      }
      return send(res, 200, out ?? { ok: true });
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') throw fail(405, 'method not allowed');
    return await sendFile(res, url.pathname);
  } catch (error) {
    if (!error.status) console.error(error);
    return send(res, error.status || 500, { error: error.status ? error.message : 'something went wrong on the server' });
  }
}).listen(PORT, () => console.log(`listening on :${PORT}, data in ${DATA_DIR}`));