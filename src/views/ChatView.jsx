import { useRef, useState } from 'react';
import { chat } from '../lib/api.js';
import SymbolCard from '../components/SymbolCard.jsx';

const EXAMPLES = [
  'På måndag: musik, bild, svenska, lunch, matte, långrast, träslöjd',
  'Först frukost, sedan borsta tänderna, klä på sig, packa ryggsäcken och gå till bussen',
  'Tisdag: svenska, matte, rast, lunch, idrott och vila',
];
const SR = typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition);

export default function ChatView({ onSchema }) {
  const [input, setInput] = useState('');
  const [log, setLog] = useState([]);
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const recRef = useRef(null);

  function toggleMic() {
    if (!SR) return;
    if (listening) { recRef.current?.stop(); setListening(false); return; }
    const r = new SR();
    r.lang = 'sv-SE'; r.interimResults = true; r.continuous = false;
    r.onresult = (e) => { let t = ''; for (const res of e.results) t += res[0].transcript; setInput(t); };
    r.onend = () => setListening(false);
    r.onerror = () => setListening(false);
    recRef.current = r; r.start(); setListening(true);
  }

  async function send(text) {
    const meddelande = (text ?? input).trim();
    if (!meddelande || busy) return;
    setInput('');
    setLog((l) => [...l, { role: 'user', text: meddelande }]);
    setBusy(true);
    try {
      const out = await chat(meddelande);
      setLog((l) => [...l, { role: 'ai', text: out.reply, schema: out.schema, source: out.source }]);
    } catch {
      setLog((l) => [...l, { role: 'ai', text: 'Kunde inte nå assistenten just nu. Du kan alltid bygga schemat manuellt i Schema-fliken.' }]);
    }
    setBusy(false);
  }

  return (
    <div className="chat-view">
      <div className="chat-intro">
        <h1>Berätta vad som ska hända</h1>
        <p className="lead">Skriv eller prata som du brukar – assistenten gör ett bildschema. ”På måndag händer sju saker: musik, bild, svenska…”</p>
      </div>

      <div className="chat-log" aria-live="polite">
        {log.length === 0 && (
          <div className="chat-examples">
            <p className="muted">Prova till exempel:</p>
            {EXAMPLES.map((ex) => <button key={ex} className="example" onClick={() => send(ex)}>{ex}</button>)}
          </div>
        )}
        {log.map((m, i) => (
          <div key={i} className={'bubble ' + m.role}>
            <p>{m.text}</p>
            {m.schema?.dagar?.length > 0 && (
              <div className="preview">
                {m.schema.dagar.map((d, di) => (
                  <div key={di} className="preview-day">
                    <span className="preview-label">{d.dag}</span>
                    <div className="preview-cards">
                      {d.poster.map((p, pi) => <SymbolCard key={pi} symbol={{ id: p.id, namn: p.text || p.id }} compact />)}
                    </div>
                  </div>
                ))}
                <button className="btn" onClick={() => onSchema(m.schema)}>Öppna i schemabyggaren →</button>
                {m.source === 'local' && <span className="src">skapad lokalt</span>}
              </div>
            )}
          </div>
        ))}
        {busy && <div className="bubble ai"><p className="muted">Tänker…</p></div>}
      </div>

      <form className="chat-input" onSubmit={(e) => { e.preventDefault(); send(); }}>
        {SR && (
          <button type="button" className={'mic' + (listening ? ' on' : '')} onClick={toggleMic} aria-label="Prata">
            {listening ? '⏹' : '🎤'}
          </button>
        )}
        <input value={input} onChange={(e) => setInput(e.target.value)} placeholder={listening ? 'Lyssnar… prata nu' : 'Skriv vad som ska hända…'} aria-label="Meddelande" />
        <button className="btn" type="submit" disabled={busy}>Skapa</button>
      </form>
      {!SR && <p className="muted small">Röstinmatning kräver Chrome eller Edge – annars går det lika bra att skriva.</p>}
    </div>
  );
}