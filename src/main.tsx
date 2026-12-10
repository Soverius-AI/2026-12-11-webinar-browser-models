import { lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { StarterChat } from './components/StarterChat';
import { presenterSetup } from './presenter';
import './style.css';

const BookingApp = lazy(() =>
  import('./App').then(({ App }) => ({ default: App })),
);

const root = document.getElementById('root');
if (!root) throw new Error('Missing app root element.');
const finishedDemo = new URLSearchParams(location.search).has('demo');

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
      {finishedDemo || presenterSetup.chat ? (
        <BookingApp setup={finishedDemo ? undefined : presenterSetup} />
      ) : (
        <StarterChat />
      )}
    </Suspense>
  </main>,
);
