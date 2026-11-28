// Bygger ett ark att granska bilderna på: node scripts/contact-sheet.mjs [antal per ark]
import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const per = Number(process.argv[2] || 60);
const man = JSON.parse(await readFile("public/bilder/manifest.json", "utf8"));
const dir = resolve("public/bilder");
const pages = Math.ceil(man.length / per);
const files = [];

for (let p = 0; p < pages; p++) {
  const slice = man.slice(p * per, (p + 1) * per);
  const cells = slice
    .map(
      (m) => `<figure><img src="file://${dir}/${m.id}.svg" alt=""><figcaption>${m.id}</figcaption></figure>`
    )
    .join("\n");
  const html = `<!doctype html><meta charset="utf-8"><style>
  body{margin:0;background:#fff;font:12px sans-serif;color:#222}
  main{display:grid;grid-template-columns:repeat(8,1fr);gap:8px;padding:10px}
  figure{margin:0;text-align:center}
  img{width:100%;aspect-ratio:1;display:block;border:1px solid #ddd;border-radius:6px}
  figcaption{margin-top:2px}
  </style><main>${cells}</main>`;
  const file = `/data/t/wm7w6gke/hermes/cache/scratch/ark-${p + 1}.html`;
  await writeFile(file, html);
  files.push(file);
}
console.log(files.join("\n"));
