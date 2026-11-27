import { useEffect, useMemo, useState } from 'react';
import { getSymbols, KATEGORIER, symbolUrl } from '../lib/api.js';
import SymbolCard from '../components/SymbolCard.jsx';

export default function BibliotekView() {
  const [all, setAll] = useState([]);
  const [q, setQ] = useState('');
  const [kat, setKat] = useState('');
  const [sel, setSel] = useState(null);

  useEffect(() => { getSymbols().then(setAll); }, []);
  const shown = useMemo(() => {
    const t = q.trim().toLowerCase();
    return all.filter((s) => (!kat || s.kategori === kat) && (!t || s.namn.toLowerCase().includes(t) || (s.sokord || []).some((w) => w.toLowerCase().includes(t))));
  }, [all, q, kat]);

  return (
    <div className="bibliotek">
      <div className="page-head">
        <h1>Bildbiblioteket</h1>
        <p className="lead">Alla bilder är fria att använda, skriva ut och dela. En bild = en handling eller ett ting. Sök på ordet du vill visa.</p>
      </div>
      <input className="search wide" type="search" placeholder="Sök i hela biblioteket…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Sök" />
      <div className="chips">
        <button className={'chip' + (!kat ? ' on' : '')} onClick={() => setKat('')}>Alla ({all.length})</button>
        {KATEGORIER.map(([id, namn]) => <button key={id} className={'chip' + (kat === id ? ' on' : '')} onClick={() => setKat(id)}>{namn}</button>)}
      </div>
      <div className="bib-grid">
        {shown.map((s) => <SymbolCard key={s.id} symbol={s} onClick={setSel} />)}
        {!shown.length && <p className="muted">Inga träffar.</p>}
      </div>

      {sel && (
        <div className="detail-backdrop" onClick={() => setSel(null)}>
          <div className="detail" onClick={(e) => e.stopPropagation()}>
            <button className="cell-x" onClick={() => setSel(null)} aria-label="Stäng">×</button>
            <img className="detail-img" src={symbolUrl(sel.id)} alt={sel.namn} />
            <h2>{sel.namn}</h2>
            <p className="muted">{KATEGORIER.find(([id]) => id === sel.kategori)?.[1] || sel.kategori}</p>
            <p className="small">Sökord: {(sel.sokord || []).join(', ')}</p>
            <a className="btn ghost" href={symbolUrl(sel.id)} download={sel.id + '.svg'}>Ladda ner SVG</a>
          </div>
        </div>
      )}
    </div>
  );
}