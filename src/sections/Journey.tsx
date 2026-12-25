import { useEffect, useRef } from 'react';
import { journey } from '../data/journey';
import { Heading } from '../components/Heading';
import { projects } from '../data/projects';
import { Link } from '../lib/router';

export function Journey() {
  const list = useRef<HTMLOListElement>(null);
  useEffect(() => {
    // The dotted plan turns into a solid line as you pass it.
    const draw = () => {
      const r = list.current!.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight * 0.6 - r.top) / r.height));
      list.current!.style.setProperty('--p', p.toFixed(4));
      [...list.current!.children].forEach((li) => li.toggleAttribute('data-past', (li as HTMLElement).offsetTop < r.height * p));
    };
    draw();
    addEventListener('scroll', draw, { passive: true });
    addEventListener('resize', draw);
    return () => { removeEventListener('scroll', draw); removeEventListener('resize', draw); };
  }, []);

  return (
    <section id="journey" className="journey wrap" data-anchor="journey-section">
      <div className="journey-shape" data-anchor="journey" aria-hidden="true" />
      <Heading>How I got here, one commit at a time</Heading>
      <ol ref={list}>
        {journey.map((s) => {
          const p = projects.find((x) => x.slug === s.project);
          return (
            <li key={s.title}>
              <p className="when">{s.date}</p>
              <h3>{s.title}</h3>
              <p>{s.body}</p>
              {p && <Link to={`/projects/${p.slug}`} className="text-link">See {p.name}</Link>}
              {s.url && <a href={s.url} target="_blank" rel="noreferrer" className="text-link">View the code</a>}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
