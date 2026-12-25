import { useEffect, useRef, type ComponentProps, type PointerEvent, type ReactNode } from 'react';
import { DOT, SCRIPT_PATH, VIEWBOX } from '../lib/script';
import { useMotion } from '../lib/motion';
import { Link } from '../lib/router';

/** The signature as flat vector art. */
export function Mark({ className, width = 0.34, ink }: { className?: string; width?: number; ink?: boolean }) {
  return (
    <svg className={className} viewBox={VIEWBOX} fill="none" strokeLinecap="round" aria-hidden="true">
      {ink && (
        <linearGradient id="ink" gradientUnits="userSpaceOnUse" x1={-3} y1={-2} x2={3} y2={1.4}>
          <stop stopColor="#f4f7ff" /><stop offset="0.45" stopColor="#a5f3fc" /><stop offset="0.6" stopColor="#00e5ff" /><stop offset="1" stopColor="#815bff" />
        </linearGradient>
      )}
      <path d={SCRIPT_PATH} stroke="currentColor" strokeWidth={width} pathLength={1} />
      <circle cx={DOT[0]} cy={-DOT[1]} r={width * 0.72} fill="var(--cyan)" />
    </svg>
  );
}

const PATHS = {
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM16 16l4.5 4.5',
  arrow: 'M5 12h14M13 6l6 6-6 6',
  back: 'M19 12H5M11 6l-6 6 6 6',
  out: 'M7 17 17 7M9 7h8v8',
  copy: 'M9 9h10v11H9zM5 15V4h10',
  check: 'm5 12.5 4.5 4.5L19 7.5',
  sound: 'M4 10v4h3.5L12 18V6L7.5 10zM15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11',
  play: 'M7 5v14l12-7z',
  pause: 'M8 5v14M16 5v14',
  mute: 'M4 10v4h3.5L12 18V6L7.5 10zM16 9.5l5 5M21 9.5l-5 5',
};
export function Icon({ name }: { name: keyof typeof PATHS }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}

/** Leans toward the pointer. Mouse only; touch and keyboard get a plain button. */
export function Magnetic({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);
  const move = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    const r = ref.current!.getBoundingClientRect();
    ref.current!.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.18}px ${(e.clientY - r.top - r.height / 2) * 0.28}px`;
  };
  return (
    <span ref={ref} className="magnetic" onPointerMove={move} onPointerLeave={() => { ref.current!.style.translate = ''; }}>
      {children}
    </span>
  );
}

type ButtonProps = { to: string; primary?: boolean } & Omit<ComponentProps<'a'>, 'href'>;
export function LinkButton({ to, primary, children, ...rest }: ButtonProps) {
  const cls = `button${primary ? ' primary' : ''}`;
  return (
    <Magnetic>
      {to.startsWith('http')
        ? <a href={to} target="_blank" rel="noreferrer" className={cls} {...rest}>{children}</a>
        : <Link to={to} className={cls} {...rest}>{children}</Link>}
    </Magnetic>
  );
}

/** Editable placeholder: a reminder while developing, nothing at all once published. */
export function Fill({ value, field, label }: { value: string; field: string; label: string }) {
  if (value) return <div className="fact"><dt>{label}</dt><dd>{value}</dd></div>;
  if (!import.meta.env.DEV) return null;
  return <div className="fact todo"><dt>{label}</dt><dd>Add <code>{field}</code> in src/data/profile.ts</dd></div>;
}

/**
 * Letters on a rubber sheet: the ones near the pointer widen and the rest give up
 * exactly that much space, so a line never changes length.
 */
export function Elastic({ text, className, base = 100, amount = 70, live = true }: { text: string; className?: string; base?: number; amount?: number; live?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null), full = useMotion() === 'full';
  useEffect(() => {
    if (!live || !full || !matchMedia('(hover: hover)').matches) return;
    const el = ref.current!;
    const letters = [...el.children] as HTMLElement[];
    const now = letters.map(() => 0);
    let raf = 0, x = 0, y = 0, on = false;
    const tick = () => {
      const r = el.getBoundingClientRect(), size = r.height;
      const near = on && y > r.top - size * 0.8 && y < r.bottom + size * 0.8;
      const goal = letters.map((_, i) => near ? Math.exp(-(((x - r.left) / r.width - (i + 0.5) / letters.length) ** 2) * letters.length * 1.9) : 0);
      const mean = goal.reduce((a, b) => a + b, 0) / goal.length;
      let moving = false;
      letters.forEach((l, i) => {
        const step = (goal[i] - mean - now[i]) * 0.14;
        now[i] += step;
        if (Math.abs(step) > 0.0008) moving = true;
        l.style.setProperty('--w', (now[i] * amount).toFixed(1));
      });
      raf = moving ? requestAnimationFrame(tick) : 0;
    };
    const move = (e: globalThis.PointerEvent) => { x = e.clientX; y = e.clientY; on = true; raf ||= requestAnimationFrame(tick); };
    const leave = () => { on = false; raf ||= requestAnimationFrame(tick); };
    addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerleave', leave);
    return () => { cancelAnimationFrame(raf); removeEventListener('pointermove', move); document.removeEventListener('pointerleave', leave); };
  }, [text, amount, live, full]);

  return (
    <span className={`elastic ${className ?? ''}`} ref={ref} style={{ '--base': base } as React.CSSProperties}>
      {[...text].map((c, i) => <span key={i} aria-hidden="true">{c === ' ' ? '\u00a0' : c}</span>)}
    </span>
  );
}
