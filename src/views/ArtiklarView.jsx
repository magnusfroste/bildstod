import { useState } from 'react';
import { ARTIKLAR } from '../lib/artiklar.js';

export default function ArtiklarView() {
  const [open, setOpen] = useState(null);
  const a = ARTIKLAR.find((x) => x.id === open);

  if (a) {
    return (
      <article className="artikel">
        <button className="link no-print" onClick={() => setOpen(null)}>← Alla artiklar</button>
        <p className="amne">{a.amne} · {a.tid} läsning</p>
        <h1>{a.titel}</h1>
        <p className="lead">{a.ingress}</p>
        {a.body.map((p, i) => <p key={i}>{p}</p>)}
        <div className="kallor">
          <h3>Källor & vidare läsning</h3>
          <ul>{a.kalla.map((k) => <li key={k.url}><a href={k.url} target="_blank" rel="noreferrer">{k.namn}</a></li>)}</ul>
        </div>
      </article>
    );
  }

  return (
    <div className="artiklar">
      <div className="page-head">
        <h1>Om bildspråk i praktiken</h1>
        <p className="lead">Korta, forskningsgrundade texter för lärare, pedagoger och föräldrar – om hur man arbetar med bilder som stöd.</p>
      </div>
      <div className="artikel-grid">
        {ARTIKLAR.map((x) => (
          <button key={x.id} className="artikel-card" onClick={() => setOpen(x.id)}>
            <span className="amne">{x.amne} · {x.tid}</span>
            <h2>{x.titel}</h2>
            <p>{x.ingress}</p>
            <span className="link">Läs →</span>
          </button>
        ))}
      </div>
    </div>
  );
}