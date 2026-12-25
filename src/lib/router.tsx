import { createContext, useContext, useEffect, useState, type ComponentProps, type MouseEvent, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { motion } from './motion';

const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');
/** Preview builds run inside a frame that has no URLs of its own. */
const MEMORY = import.meta.env.VITE_MEMORY_ROUTER === '1';

const Path = createContext<{ path: string; go: (to: string) => void }>({ path: '/', go: () => {} });
export const useRouter = () => useContext(Path);

const strip = (p: string) => (p.startsWith(BASE) ? p.slice(BASE.length) : p).replace(/\/+$/, '') || '/';
const instant = () => motion() !== 'full';

export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: instant() ? 'auto' : 'smooth' });
  // Move keyboard focus with the view, without showing a ring on the whole section.
  el.setAttribute('tabindex', '-1');
  el.focus({ preventScroll: true });
}

export function Router({ initial, children }: { initial: string; children: ReactNode }) {
  const [path, setPath] = useState(initial);

  useEffect(() => {
    if (MEMORY) return;
    history.scrollRestoration = 'manual';
    const scrolls = new Map<string, number>();
    let current = strip(location.pathname);
    const remember = () => scrolls.set(current, scrollY);
    const pop = () => {
      const next = strip(location.pathname);
      if (next === current) return;
      current = next;
      swap(() => { setPath(next); }, () => scrollTo({ top: scrolls.get(next) ?? 0, behavior: 'instant' }));
    };
    const pushed = () => { current = strip(location.pathname); };
    addEventListener('scroll', remember, { passive: true });
    addEventListener('popstate', pop);
    addEventListener('router-push', pushed);
    if (location.hash) document.fonts.ready.then(() => document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' }));
    return () => { removeEventListener('scroll', remember); removeEventListener('popstate', pop); removeEventListener('router-push', pushed); };
  }, []);

  const go = (to: string) => {
    const [target, hash] = to.split('#');
    const next = target || '/';
    if (next === path) { if (hash) { scrollToId(hash); if (!MEMORY) history.replaceState(null, '', BASE + next + '#' + hash); } return; }
    swap(
      () => {
        if (!MEMORY) { history.pushState(null, '', BASE + next + (hash ? '#' + hash : '')); dispatchEvent(new Event('router-push')); }
        setPath(next);
      },
      () => {
        if (hash) document.getElementById(hash)?.scrollIntoView({ behavior: 'instant' });
        else { scrollTo({ top: 0, behavior: 'instant' }); document.querySelector<HTMLElement>('main h1')?.focus({ preventScroll: true }); }
      },
    );
  };

  return <Path.Provider value={{ path, go }}>{children}</Path.Provider>;
}

/** Change page inside a native view transition where the browser has one. */
function swap(change: () => void, after: () => void) {
  const run = () => { flushSync(change); after(); };
  if (!document.startViewTransition || instant()) run();
  else document.startViewTransition(run);
}

export function Link({ to, onClick, ...rest }: { to: string } & Omit<ComponentProps<'a'>, 'href'>) {
  const { go } = useRouter();
  const click = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    go(to);
  };
  return <a href={BASE + to} onClick={click} {...rest} />;
}

export const asset = (p: string) => `${import.meta.env.BASE_URL}${p}`;
