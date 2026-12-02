// Ritar de återstående bilderna en i taget: en bild som kommer tillbaka tom
// ska inte stoppa hela omgången. Andra försöket använder variant 1, sedan hoppar vi vidare.
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';

const lista = JSON.parse(await readFile('symbols/nya500-pictures.json', 'utf8'));
const har = async () => new Set((await readdir('public/bilder')).filter((f) => f.endsWith('.svg')).map((f) => f.replace(/\.svg$/, '')));
const sov = (s) => new Promise((r) => setTimeout(r, s * 1000));
const rita = async (post) => {
  await writeFile('symbols/_ett.json', JSON.stringify([post]));
  execFileSync('shipholm-draw', ['symbols/_ett.json', '--out', 'public/bilder'], { stdio: 'pipe' });
};

for (let varv = 1; varv <= 5; varv++) {
  const klara = await har();
  const kvar = lista.filter((p) => !klara.has(p.id));
  if (!kvar.length) break;
  console.log(`varv ${varv}: ${kvar.length} kvar`);
  for (const p of kvar) {
    try { await rita(p); }
    catch {
      try { await rita({ ...p, variant: 1 }); }
      catch { console.log('hoppar:', p.id); }
    }
  }
  await sov(3);
}

const klara = await har();
const kvar = lista.filter((p) => !klara.has(p.id));
console.log(`KLART: ${lista.length - kvar.length}/${lista.length} ritade`);
if (kvar.length) console.log('saknas:', kvar.map((p) => p.id).join(', '));
