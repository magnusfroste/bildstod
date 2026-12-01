// The open design system – one source of truth for humans, our own generator,
// and every agent that wants to contribute pictures. Keep this file free of React.

export const PALETTE = [
  { namn: 'Röd', hex: '#E74C3C', roll: 'stopp, viktigt, känsla' },
  { namn: 'Blå', hex: '#3498DB', roll: 'skola, lugn, vatten' },
  { namn: 'Grön', hex: '#2ECC71', roll: 'ja, klart, växt' },
  { namn: 'Gul', hex: '#F39C12', roll: 'uppmärksamhet, sol, värme' },
  { namn: 'Mörk', hex: '#2C3E50', roll: 'kontur, text, neutral' },
  { namn: 'Grå', hex: '#95A5A6', roll: 'skugga, sekundärt' },
  { namn: 'Vit', hex: '#FFFFFF', roll: 'bakgrund, ytor' },
];

export const DESIGN = {
  namn: 'Bildstöd för alla – designsystem',
  version: '1.0',
  princip: 'En bild = en handling eller ett föremål. Less is more.',
  duk: { viewBox: '0 0 300 300', bakgrund: 'vit eller transparent', motiv: 'centrerat, ca 2/3 av ytan, luft runt om' },
  kontur: { bredd: '3–4 px', färg: '#2C3E50', form: 'mjuka, rundade former' },
  färger: { max_per_bild: 4, palett: PALETTE, regel: 'platta färger, inga gradienter' },
  forbjudet: ['text, bokstäver och siffror', 'skuggor och gradienter', 'bakgrundsmiljöer och landskap', 'tunna eller streckade konturer', 'foton eller 3D', 'flera konkurrerande motiv'],
  bra: ['en tydlig silhuett som går att känna igen i 32 px', 'symmetri och generösa mellanrum', 'samma perspektiv rakt framifrån', 'samma stil på människor: enkla, vänliga, utan ansiktsdetaljer utöver ögon och mun'],
  människor: 'Enkla figurer med rundat huvud, ingen hudfärg – använd en flat accentfärg. Samma kroppsproportioner i hela biblioteket.',
  // Samma byggstenar som de stora symbolbiblioteken (Widgit, Boardmaker, ARASAAC)
  // använder, så att en bild betyder samma sak här som i skolan i övrigt.
  schema: [
    'En roll (lärare, elev, kock) ritas som en hel figur som bär eller håller det som hör till rollen.',
    'En handling ritas som en person som gör den, tillsammans med saken det gäller – aldrig bara saken.',
    'Byggnader har samma husform; spetsigt tak för det lilla (hem, förskola), platt tak för det stora (skola, sjukhus), och det som utmärker stället ritas inuti.',
    'Känslor och behov ritas som en hel figur med tydlig hållning, inte bara ett ansikte.',
    'Ansikten finns bara på människor och djur – aldrig på mat, saker, väder eller byggnader.',
    'Två liknande ord skiljer sig i form och sak, inte bara i färg.',
  ],
};

// The exact prompt style our own generator uses. Agents should reuse it verbatim
// and only replace the subject, so new pictures match the existing set.
export const STYLE_PROMPT =
  'A simple flat pictogram symbol, like a clear road-sign icon for children: thick dark navy outlines, ' +
  'rounded friendly shapes, at most three flat colors (blue, green, yellow, red, warm brown, soft grey), ' +
  'one single centered subject filling about two thirds of the frame, lots of empty space around it, ' +
  'no text, no letters, no numbers, no shadows, no gradients, no background scenery, minimal detail, ' +
  'instantly recognizable even very small. Subject: ';

export const KATALOGFORMAT = {
  fil: 'symbols/katalog.json',
  falt: {
    id: 'unikt slug med små bokstäver och understreck, t.ex. ta_pa_skor',
    namn: 'svensk kort namnform, t.ex. "Ta på skor"',
    kategori: 'en av kategorierna i katalogen',
    sokord: 'lista med synonymer och böjningar som barn och pedagoger säger',
    subject: 'engelsk motivbeskrivning som läggs efter stilmallen',
  },
  exempel: { id: 'ta_pa_skor', namn: 'Ta på skor', kategori: 'Kläder', sokord: ['skor', 'knyta', 'stövlar'], subject: 'a pair of simple shoes with two velcro straps, front view, very simple' },
};

const ALLOWED = new Set(PALETTE.map((p) => p.hex.toUpperCase()));

// Structural checks an agent can run before submitting. Errors block, warnings guide.
export function validateSvg(svg) {
  const errors = [];
  const warnings = [];
  const text = typeof svg === 'string' ? svg.trim() : '';
  if (!text) errors.push('Bilden är tom.');
  if (text && !/^<svg[\s>]/i.test(text)) errors.push('Filen måste vara en SVG som börjar med <svg>.');
  if (text.length > 80_000) errors.push('SVG:n är större än 80 kB – förenkla bilden.');
  for (const [re, msg] of [
    [/<script/i, 'Skript får inte finnas i en SVG.'],
    [/<foreignObject/i, 'foreignObject får inte användas.'],
    [/<image\b/i, 'Bädda inte in rasterbilder – rita med former.'],
    [/\son[a-z]+\s*=/i, 'Händelseattribut (onclick m.m.) får inte finnas.'],
    [/<filter\b|filter\s*=/i, 'Filter och skuggor får inte användas.'],
    [/gradient/i, 'Gradienter får inte användas – använd platta färger.'],
    [/url\(/i, 'url()-referenser får inte användas.'],
  ]) if (re.test(text)) errors.push(msg);

  const colors = [...new Set((text.match(/#[0-9a-fA-F]{3,8}\b/g) || []).map((c) => c.toUpperCase()))];
  const offPalette = colors.filter((c) => {
    const long = c.length === 4 ? '#' + c[1] + c[1] + c[2] + c[2] + c[3] + c[3] : c;
    return !ALLOWED.has(long);
  });
  if (offPalette.length) warnings.push('Färger utanför paletten: ' + offPalette.join(', '));
  if (colors.length > 5) warnings.push('Fler än fyra färger – förenkla.');

  if (!/viewBox\s*=\s*["']\s*0\s+0\s+300\s+300\s*["']/i.test(text)) warnings.push('Sätt viewBox="0 0 300 300" så att bilden skalar som de andra.');
  const widths = [...text.matchAll(/stroke-width\s*=\s*["']?([\d.]+)/gi)].map((m) => Number(m[1]));
  if (widths.some((w) => w < 2 || w > 6)) warnings.push('Konturbredden bör vara 3–4 px.');

  return { ok: errors.length === 0, errors, warnings, bytes: new TextEncoder().encode(text).length, colors };
}
