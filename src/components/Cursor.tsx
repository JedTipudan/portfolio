import { useEffect, useRef } from 'react';
import { useMotion } from '../lib/motion';

/** A ring that trails the real cursor and names the action on things that open. */
export function Cursor() {
  const ref = useRef<HTMLDivElement>(null), full = useMotion() === 'full';
  useEffect(() => {
    if (!full || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const el = ref.current!;
    let x = 0, y = 0, cx = 0, cy = 0, raf = 0;
    const tick = () => {
      cx += (x - cx) * 0.2; cy += (y - cy) * 0.2;
      el.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      raf = Math.abs(x - cx) + Math.abs(y - cy) > 0.2 ? requestAnimationFrame(tick) : 0;
    };
    const move = (e: PointerEvent) => {
      x = e.clientX; y = e.clientY;
      if (!el.dataset.on) { cx = x; cy = y; el.dataset.on = '1'; }
      const t = e.target as Element, label = t.closest<HTMLElement>('[data-cursor]')?.dataset.cursor ?? '';
      el.dataset.state = label ? 'label' : t.closest('a, button, label, [role=slider]') ? 'link' : '';
      if (label) el.firstElementChild!.textContent = label;
      raf ||= requestAnimationFrame(tick);
    };
    // Scrolling moves the page under a still pointer, so the old label no longer applies.
    const scrolled = () => { el.dataset.state = ''; };
    const hide = () => { delete el.dataset.on; };
    addEventListener('pointermove', move, { passive: true });
    addEventListener('scroll', scrolled, { passive: true });
    document.addEventListener('pointerleave', hide);
    return () => { removeEventListener('scroll', scrolled); cancelAnimationFrame(raf); removeEventListener('pointermove', move); document.removeEventListener('pointerleave', hide); };
  }, [full]);
  return <div className="cursor" ref={ref} aria-hidden="true"><span /></div>;
}
