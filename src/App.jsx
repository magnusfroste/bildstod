import { useState } from 'react';
import HomeView from './views/HomeView.jsx';
import ChatView from './views/ChatView.jsx';
import SchemaView from './views/SchemaView.jsx';
import BibliotekView from './views/BibliotekView.jsx';
import SpelView from './views/SpelView.jsx';
import ArtiklarView from './views/ArtiklarView.jsx';
import OmView from './views/OmView.jsx';
import AgentView from './views/AgentView.jsx';

const TABS = [
  { id: 'hem', label: 'Hem', icon: '⌂' },
  { id: 'chatt', label: 'Chatt & röst', icon: '💬' },
  { id: 'schema', label: 'Schema', icon: '▦' },
  { id: 'bibliotek', label: 'Bildbibliotek', icon: '🖼' },
  { id: 'spel', label: 'Spel', icon: '🎲' },
  { id: 'artiklar', label: 'Pedagogik', icon: '📖' },
  { id: 'agenter', label: 'För agenter', icon: '🤖' },
  { id: 'om', label: 'Öppet & fritt', icon: '♥' },
];

export default function App() {
  const [view, setView] = useState('hem');
  const [pending, setPending] = useState(null);

  function openSchema(schema) { setPending(schema); setView('schema'); }

  return (
    <div className="app">
      <header className="topbar no-print">
        <button className="brand" onClick={() => setView('hem')} aria-label="Till startsidan">
          <img src={import.meta.env.BASE_URL + 'favicon.svg'} alt="" width="34" height="34" />
          <span>Bildstöd för alla</span>
        </button>
        <nav className="tabs" aria-label="Huvudmeny">
          {TABS.map((t) => (
            <button
              key={t.id}
              className={'tab' + (view === t.id ? ' active' : '')}
              onClick={() => setView(t.id)}
              aria-current={view === t.id ? 'page' : undefined}
            >
              <span aria-hidden="true">{t.icon}</span> {t.label}
            </button>
          ))}
        </nav>
      </header>

      <main>
        {view === 'hem' && <HomeView onNavigate={setView} />}
        {view === 'chatt' && <ChatView onSchema={openSchema} />}
        {view === 'schema' && <SchemaView incoming={pending} onConsumed={() => setPending(null)} />}
        {view === 'bibliotek' && <BibliotekView />}
        {view === 'spel' && <SpelView />}
        {view === 'artiklar' && <ArtiklarView />}
        {view === 'agenter' && <AgentView />}
        {view === 'om' && <OmView />}
      </main>

      <footer className="sitefoot no-print">
        <p>
          <strong>Bildstöd för alla</strong> – öppet bildstöd utan licenskostnader. Bilder och kod är
          fria att använda, ändra och dela.
        </p>
      </footer>
    </div>
  );
}