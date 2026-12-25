import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Guard } from '../components/Guard';
import { Elastic } from '../components/ui';
import { useInView, useMedia } from '../lib/hooks';
import { useMotion } from '../lib/motion';
import { Heading } from '../components/Heading';

const Lab = lazy(() => import('../lab/Lab'));

export type Experiment = 'swarm' | 'liquid' | 'type' | 'light';
const EXPERIMENTS: { id: Experiment; name: string; hint: string; slider?: [string, string] }[] = [
  { id: 'swarm', name: 'Swarm', hint: 'Move to pull the particles in. Press to scatter them.', slider: ['Loose', 'Tight'] },
  { id: 'liquid', name: 'Liquid metal', hint: 'Move to stir. The drops merge when they touch.', slider: ['Separate', 'Merged'] },
  { id: 'type', name: 'Rubber type', hint: 'Type any word, then move across it.' },
  { id: 'light', name: 'Light table', hint: 'Your pointer is the lamp. Press to send a wave.', slider: ['Violet', 'Cyan'] },
];

export function Playground({ onCover }: { onCover: (covered: boolean) => void }) {
  const root = useRef<HTMLElement>(null);
  const near = useInView(root, { rootMargin: '60%' }), visible = useInView(root);
  const [id, setId] = useState<Experiment>('swarm');
  const [amount, setAmount] = useState(0.5);
  const [word, setWord] = useState('BEYOND');
  const still = useMotion() === 'off', lite = useMedia('(max-width: 860px), (pointer: coarse)');
  const now = EXPERIMENTS.find((e) => e.id === id)!;

  // While the lab fills the screen, the main scene behind it can rest.
  useEffect(() => {
    const io = new IntersectionObserver(
      ([e]) => onCover(e.intersectionRect.height >= innerHeight * 0.98),
      { threshold: Array.from({ length: 41 }, (_, i) => i / 40) },
    );
    io.observe(root.current!);
    return () => { io.disconnect(); onCover(false); };
  }, [onCover]);

  return (
    <section id="playground" className="lab" ref={root}>
      <div className="lab-view" data-experiment={id}>
        {id === 'type'
          ? <div className="lab-type" style={{ '--chars': Math.max(4, word.length) } as React.CSSProperties}><Elastic text={word || ' '} base={100} amount={95} /></div>
          : near && (
            <Guard fallback={<p className="lab-off">This experiment needs WebGL, which is turned off in this browser. Rubber type works without it.</p>}>
              <Suspense fallback={null}><Lab id={id} amount={amount} running={visible} still={still} lite={lite} /></Suspense>
            </Guard>
          )}
      </div>
      <div className="lab-ui wrap">
        <Heading>The lab</Heading>
        <div className="lab-controls">
          <p role="status">{now.hint}</p>
          {now.slider && (
            <label className="slider">
              <span>{now.slider[0]}</span>
              <input type="range" min={0} max={1} step={0.01} value={amount} onChange={(e) => setAmount(+e.target.value)} aria-label={`${now.slider[0]} to ${now.slider[1].toLowerCase()}`} />
              <span>{now.slider[1]}</span>
            </label>
          )}
          {id === 'type' && (
            <label className="slider">
              <span>Your word</span>
              <input type="text" maxLength={12} value={word} onChange={(e) => setWord(e.target.value.toUpperCase())} spellCheck={false} autoComplete="off" />
            </label>
          )}
          <div className="lab-tabs" role="group" aria-label="Experiments">
            {EXPERIMENTS.map((e) => <button key={e.id} type="button" aria-pressed={e.id === id} onClick={() => setId(e.id)}>{e.name}</button>)}
          </div>
        </div>
      </div>
    </section>
  );
}
