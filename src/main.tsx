import { lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { StarterChat } from './components/StarterChat';
import { createAgent, createPresenterModel } from './presenter';
import './style.css';

const BookingApp = lazy(() =>
  import('./App').then(({ App }) => ({ default: App })),
);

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
    <Suspense>
      {createAgent !== undefined && createPresenterModel !== undefined ? (
        <BookingApp
          createAgent={createAgent}
          createModel={createPresenterModel}
        />
      ) : (
        <StarterChat />
      )}
    </Suspense>
  </main>,
);
