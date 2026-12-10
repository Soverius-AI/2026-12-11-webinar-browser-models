import { createRoot } from 'react-dom/client';
import { App } from './App';
import { presenterSetup } from './presenter';
import './style.css';

const root = document.getElementById('root');
if (!root) throw new Error('Missing app root element.');
const presenter = new URLSearchParams(location.search).has('presenter');
createRoot(root).render(<App setup={presenter ? presenterSetup : undefined} />);
