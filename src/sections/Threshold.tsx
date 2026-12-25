import { useEffect, useRef } from 'react';

const Lines = ({ of }: { of: string[] }) => <>{of.map((l) => <span key={l}>{l} </span>)}</>;

/** Scrolling pulls the pane across the whole screen: outline on one side, daylight on the other. */
export function Threshold() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = root.current!;
    const draw = () => {
      const r = el.getBoundingClientRect(), travel = r.height - innerHeight;
      const t = travel > 0 ? Math.min(1, Math.max(0, (-r.top / travel - 0.12) / 0.7)) : 1;
      el.style.setProperty('--at', `${(t * 100).toFixed(2)}%`);
      el.toggleAttribute('data-moving', t > 0 && t < 1);
    };
    draw();
    addEventListener('scroll', draw, { passive: true });
    addEventListener('resize', draw);
    return () => { removeEventListener('scroll', draw); removeEventListener('resize', draw); };
  }, []);

  return (
    <section className="threshold" ref={root} aria-label="My approach">
      <div className="threshold-view">
        <p className="wire"><Lines of={['Every idea', 'starts as', 'an outline.']} /></p>
        <p className="real"><Lines of={['I take it', 'beyond', 'the interface.']} /></p>
        <span className="threshold-line" aria-hidden="true" />
      </div>
    </section>
  );
}
