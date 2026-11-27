import { useEffect, useMemo, useState } from 'react';
import { getSymbols, KATEGORIER } from '../lib/api.js';
import SymbolCard from './SymbolCard.jsx';

// The card library: search + category filter + a grid of draggable pictures.
export default function LibraryPanel({ onPick }) {
  const [all, setAll] = useState([]);
  const [q, setQ] = useState('');
  const [kat, setKat] = useState('');

  useEffect(() => { getSymbols().then(setAll); }, []);

  const shown = useMemo(() => {
    const t = q.trim().toLowerCase();
    return all.filter((s) => {
      if (kat && s.kategori !== kat) return false;
      if (!t) return true;
      return s.namn.toLowerCase().includes(t) || (s.sokord || []).some((w) => w.toLowerCase().includes(t));
    });
  }, [all, q, kat]);

  return (
    <aside className="library">
      <div className="library-head">
        <h2>Kortlek</h2>
        <span className="count">{all.length} bilder</span>
      </div>
      <input
        className="search"
        type="search"
        placeholder="Sök bild… t.ex. lunch, vänta, musik"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        aria-label="Sök bild"
      />
      <div className="chips" role="tablist" aria-label="Kategorier">
        <button className={'chip' + (!kat ? ' on' : '')} onClick={() => setKat('')}>Alla</button>
        {KATEGORIER.map(([id, namn]) => (
          <button key={id} className={'chip' + (kat === id ? ' on' : '')} onClick={() => setKat(id)}>{namn}</button>
        ))}
      </div>
      <div className="library-grid">
        {shown.map((s) => (
          <SymbolCard key={s.id} symbol={s} draggable compact onDragStart={() => {}} onClick={onPick} />
        ))}
        {!shown.length && <p className="muted">Inga bilder matchade. Prova ett annat ord.</p>}
      </div>
      <p className="library-tip">Dra en bild till arket – eller klicka på den för att lägga till.</p>
    </aside>
  );
}