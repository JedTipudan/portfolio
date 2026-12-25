import { useEffect, useState, useSyncExternalStore, type RefObject } from 'react';

/** Media query that is always false during prerender. */
export function useMedia(query: string) {
  return useSyncExternalStore(
    (cb) => { const m = matchMedia(query); m.addEventListener('change', cb); return () => m.removeEventListener('change', cb); },
    () => matchMedia(query).matches,
    () => false,
  );
}

export const useReducedMotion = () => useMedia('(prefers-reduced-motion: reduce)');

export function useInView(ref: RefObject<Element | null>, options?: IntersectionObserverInit) {
  const [seen, setSeen] = useState(false);
  const margin = options?.rootMargin, threshold = options?.threshold as number | undefined;
  useEffect(() => {
    if (!ref.current) return;
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { rootMargin: margin, threshold });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [ref, margin, threshold]);
  return seen;
}
