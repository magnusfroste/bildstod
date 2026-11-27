import { useState } from 'react';
import { symbolUrl } from '../lib/api.js';

// One picture card: image + word. Draggable from the library onto the canvas.
export default function SymbolCard({ symbol, draggable = false, onDragStart, onClick, compact = false, label = true }) {
  const [err, setErr] = useState(false);
  return (
    <button
      type="button"
      className={'symbol-card' + (compact ? ' compact' : '')}
      draggable={draggable}
      onDragStart={(e) => {
        e.dataTransfer.setData('text/symbol', symbol.id);
        e.dataTransfer.effectAllowed = 'copy';
        onDragStart?.(symbol);
      }}
      onClick={() => onClick?.(symbol)}
      title={symbol.namn}
      aria-label={symbol.namn}
    >
      <span className="symbol-img">
        {err ? (
          <span className="symbol-fallback" aria-hidden="true">{symbol.namn[0]}</span>
        ) : (
          <img src={symbolUrl(symbol.id)} alt="" loading="lazy" onError={() => setErr(true)} />
        )}
      </span>
      {label && <span className="symbol-word">{symbol.namn}</span>}
    </button>
  );
}