import { useEffect, useRef } from 'react';
import { useMotion } from '../lib/motion';

/** A section title that starts as an outline. When it arrives, the line passes and fills it in. */
export function Heading({ children }: { children: string }) {
  const ref = useRef<HTMLHeadingElement>(null), full = useMotion() === 'full';
  useEffect(() => {
    const el = ref.current!;
    if (!full || el.getBoundingClientRect().top < innerHeight * 0.7) return;
    el.dataset.pass = 'wait';
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.dataset.pass = 'go'; io.disconnect(); } }, { rootMargin: '0px 0px -28% 0px' });
    io.observe(el);
    return () => { io.disconnect(); delete el.dataset.pass; };
  }, [full]);
  return <h2 ref={ref} className="pass"><span className="pass-real">{children}</span><span className="pass-wire" aria-hidden="true">{children}</span><i aria-hidden="true" /></h2>;
}
