import { createRoot } from 'react-dom/client';
import { App } from './App';
import { createAgent, bindBookingActions } from './hikeAgent';
import './style.css';

const root = document.getElementById('root');
if (!root) throw new Error('Missing app root element.');

createRoot(root).render(
  <main>
    <header className="hero">
      <img
        className="hero-logo"
        src="/presenter/soverius-ai-logo.png"
        alt="Soverius AI"
        width={2560}
        height={736}
      />
      <h1>Guided hikes in the Alps</h1>
    </header>
    <App createAgent={createAgent} bindActions={bindBookingActions} />
  </main>,
);
