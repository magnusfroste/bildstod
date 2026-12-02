// Ritar om de bilder som återstår, i små omgångar med paus emellan.
// Shipholms API svarar ibland 502 när många bilder kommer tätt; då väntar vi och fortsätter.
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';

const lista = JSON.parse(await readFile('symbols/nya500-pictures.json', 'utf8'));
const har = async () => new Set((await readdir('public/bilder')).filter((f) => f.endsWith('.svg')).map((f) => f.replace(/\.svg$/, '')));
const sov = (s) => new Promise((r) => setTimeout(r, s * 1000));

for (let varv = 1; varv <= 40; varv++) {
  const klara = await har();
  const kvar = lista.filter((p) => !klara.has(p.id));
  if (!kvar.length) { console.log(`KLART efter ${varv - 1} varv`); break; }
  const omgang = kvar.slice(0, 20);
  await writeFile('symbols/nya500-omgang.json', JSON.stringify(omgang, null, 1) + '\n');
  console.log(`varv ${varv}: ${kvar.length} kvar, ritar ${omgang.length}`);
  try {
    execFileSync('shipholm-draw', ['symbols/nya500-omgang.json', '--out', 'public/bilder'], { stdio: 'inherit' });
  } catch (e) {
    console.log('fel i omgången:', String(e.message).slice(0, 200));
  }
  await sov(5);
}
