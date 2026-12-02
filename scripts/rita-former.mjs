// De nio formerna ritade för hand: en enda form blir "nästan tom" hos ritmodellen,
// och en ren geometri är både tydligare och exakt i paletten.
import { writeFile } from 'node:fs/promises';

const K = '#2C3E50', W = 7;
const svg = (inner) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" width="300" height="300">\n` +
  `  <g fill="none" stroke="${K}" stroke-width="${W}" stroke-linejoin="round" stroke-linecap="round">\n${inner}\n  </g>\n</svg>\n`;

const former = {
  cirkel: ['#3498DB', '<circle cx="150" cy="150" r="100" fill="#3498DB"/>'],
  kvadrat: ['#E74C3C', '<rect x="55" y="55" width="190" height="190" rx="14" fill="#E74C3C"/>'],
  triangel: ['#2ECC71', '<path d="M150 48 L252 238 H48 Z" fill="#2ECC71"/>'],
  rektangel: ['#F39C12', '<rect x="35" y="85" width="230" height="130" rx="12" fill="#F39C12"/>'],
  oval: ['#3498DB', '<ellipse cx="150" cy="150" rx="115" ry="72" fill="#3498DB"/>'],
  hjarta: ['#E74C3C', '<path d="M150 248 C90 200 42 168 42 118 A54 54 0 0 1 150 96 A54 54 0 0 1 258 118 C258 168 210 200 150 248 Z" fill="#E74C3C"/>'],
  diamant: ['#3498DB', '<path d="M150 42 L246 118 L150 258 L54 118 Z" fill="#3498DB"/>'],
  pil: ['#2ECC71', '<path d="M52 150 H206 M206 150 L152 96 M206 150 L152 204" stroke-width="14" fill="none"/>'],
  stjarna: ['#F39C12', '<path d="M150 40 L184 118 L268 126 L204 182 L222 264 L150 222 L78 264 L96 182 L32 126 L116 118 Z" fill="#F39C12"/>'],
};

for (const [id, [, inner]] of Object.entries(former)) {
  await writeFile(`public/bilder/${id}.svg`, svg(inner));
  console.log('ritad:', id);
}
