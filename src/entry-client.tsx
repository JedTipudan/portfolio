import '@fontsource-variable/anybody/standard.css';
import '@fontsource-variable/instrument-sans/index.css';
import './styles/base.css';
import './styles/sections.css';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { App } from './App';

const root = document.getElementById('root')!;
const base = import.meta.env.BASE_URL.replace(/\/$/, '');
const path = import.meta.env.VITE_MEMORY_ROUTER === '1' ? '/' : location.pathname.replace(base, '').replace(/\/+$/, '') || '/';

// Built pages arrive with their HTML already in place; in development the root is empty.
if (root.firstElementChild) hydrateRoot(root, <App path={path} />);
else createRoot(root).render(<App path={path} />);
