// Open-source symbol pipeline: turns symbols/katalog.json into SVG files via shipholm-draw.
//   node scripts/generate-symbols.mjs [fromIndex] [toIndex]
// After drawing, rebuilds public/bilder/manifest.json (only symbols whose SVG exists).
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const catalog = JSON.parse(await readFile('symbols/katalog.json', 'utf8'));
const from = Number(process.argv[2] || 0);
const to = Number(process.argv[3] || catalog.length);
const batch = catalog.slice(from, to);

const STYLE =
  'A simple flat pictogram symbol, like a clear road-sign icon for children: thick dark navy outlines, ' +
  'rounded friendly shapes, at most three flat colors (blue, green, yellow, red, warm brown, soft grey), ' +
  'one single centered subject filling about two thirds of the frame, lots of empty space around it, ' +
  'no text, no letters, no numbers, no shadows, no gradients, no background scenery, minimal detail, ' +
  'instantly recognizable even very small. Subject: ';

const pictures = batch.map((s) => ({
  id: s.id,
  subject: STYLE + s.subject,
  size: '300x300',
  background: false,
}));

await mkdir('public/bilder', { recursive: true });
await writeFile('symbols/pictures.json', JSON.stringify(pictures, null, 1));
console.log(`Drawing ${pictures.length} symbols (${from}..${to})…`);
const r = spawnSync('shipholm-draw', ['symbols/pictures.json', '--out', 'public/bilder'], { stdio: 'inherit' });

// Rebuild the manifest from whatever SVGs now exist.
const ready = catalog.filter((s) => existsSync(`public/bilder/${s.id}.svg`));
const manifest = ready.map(({ id, namn, kategori, sokord }) => ({ id, namn, kategori, sokord }));
await writeFile('public/bilder/manifest.json', JSON.stringify(manifest, null, 1));
console.log(`Manifest: ${manifest.length} symbols ready.`);
process.exit(r.status || 0);