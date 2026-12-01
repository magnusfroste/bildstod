// API helpers + a fallback so the screen works even before the server answers.
import katalog from '../../symbols/katalog.json';

const base = import.meta.env.BASE_URL + 'api/';
export const symbolUrl = (id) => import.meta.env.BASE_URL + 'bilder/' + id + '.svg';

async function json(path, opts) {
  const r = await fetch(base + path, opts);
  if (!r.ok) throw new Error('api ' + r.status);
  return r.json();
}

export async function getSymbols() {
  try { return await json('bilder'); } catch { return katalog; }
}
export async function searchSymbols(q) {
  if (!q) return getSymbols();
  try { return await json('sok?q=' + encodeURIComponent(q)); }
  catch {
    const t = q.toLowerCase();
    return katalog.filter((s) => s.namn.toLowerCase().includes(t) || (s.sokord || []).some((w) => w.toLowerCase().includes(t)));
  }
}
export async function chat(meddelande) {
  return json('chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ meddelande }) });
}
export async function saveSchema(titel, data) {
  return json('scheman', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ titel, data }) });
}
export async function getSaved() {
  try { return await json('scheman'); } catch { return []; }
}
export async function deleteSaved(id) {
  return json('scheman/' + id, { method: 'DELETE' });
}
export const KATEGORIER = [
  ['skola', 'Skola & ämnen'], ['vardag', 'Vardag & rutiner'], ['instruktioner', 'Instruktioner'],
  ['kanslor', 'Känslor'], ['manniskor', 'Människor'], ['platser', 'Platser'],
  ['mat', 'Mat & dryck'], ['foremal', 'Föremål'], ['djur', 'Djur & natur'], ['tid', 'Tid'],
];