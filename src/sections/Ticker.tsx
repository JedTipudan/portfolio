import { useEffect, useRef } from 'react';
import { projects } from '../data/projects';
import { useMotion } from '../lib/motion';

/** Two bands of project names. Scrolling pushes them; standing still lets them drift. */
export function Ticker() {
  const root = useRef<HTMLDivElement>(null), full = useMotion() === 'full';
  useEffect(() => {
    if (!full) return;
    const el = root.current!;
    let raf = 0, x = 0, speed = 0, last = scrollY, then = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - then) / 1000);
      then = now;
      speed += ((scrollY - last) * 0.9 - speed) * 0.12; last = scrollY;
      if (!el.matches(':hover')) x = (x + dt * 2.2 + Math.abs(speed) * 0.02) % 50;
      el.style.setProperty('--x', `${x.toFixed(3)}%`);
      el.style.setProperty('--skew', `${Math.max(-9, Math.min(9, speed * 0.16)).toFixed(2)}deg`);
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting) { then = performance.now(); last = scrollY; raf = requestAnimationFrame(tick); }
    });
    io.observe(el);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, [full]);
  const names = [...projects, ...projects].map((p, i) => <span key={i}>{p.name}</span>);
  return <div className="ticker" ref={root} aria-hidden="true"><div>{names}</div><div>{names}</div></div>;
}
