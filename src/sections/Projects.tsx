import { useEffect, useRef, useState } from 'react';
import { Heading } from '../components/Heading';
import { projects, type Project } from '../data/projects';
import { useInView } from '../lib/hooks';
import { scene } from '../lib/scene';
import { asset, Link } from '../lib/router';
import { Shot } from '../components/Shot';

/** Shown when a project has nothing real to show yet. It says so instead of faking a screen. */
export function Blueprint({ project }: { project: Project }) {
  return (
    <div className="blueprint">
      <span>{project.name}</span>
      <small>{project.status === 'Concept' ? 'Still a drawing' : 'Screens coming soon'}</small>
    </div>
  );
}

export const Cover = ({ project, eager, sizes }: { project: Project; eager?: boolean; sizes?: string }) =>
  project.shots[0] ? <Shot shot={project.shots[0]} eager={eager} sizes={sizes} /> : <Blueprint project={project} />;

export function Projects() {
  const [[now, before], set] = useState([0, 0]);
  const show = (i: number) => set(([n]) => (n === i ? [n, n] : [i, n]));
  useEffect(() => { scene.project = projects[now].slug; scene.invalidate(); }, [now]);
  const root = useRef<HTMLElement>(null), near = useInView(root, { rootMargin: '40%' });

  // Have the covers ready before the first hover, so the wipe never reveals an empty frame.
  useEffect(() => {
    if (near && matchMedia('(min-width: 900px)').matches) projects.forEach((p) => { if (p.shots[0]) new Image().src = asset(`shots/${p.shots[0].file}.webp`); });
  }, [near]);

  return (
    <section id="projects" className="projects wrap" data-anchor="projects" ref={root}>
      <div className="projects-head">
        <div>
          <Heading>My digital creations</Heading>
          <p>Every screen here is from the real thing. Apps are shown with sample data.</p>
        </div>
        <div className="emblem" data-anchor="emblem" aria-hidden="true" />
      </div>
      <div className="projects-grid" onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty('--tx', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
        e.currentTarget.style.setProperty('--ty', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
      }}>
        <ul className="project-list">
          {projects.map((p, i) => (
            <li key={p.slug} data-on={i === now || undefined}>
              <Link to={`/projects/${p.slug}`} data-cursor="Open" onPointerEnter={(e) => e.pointerType === 'mouse' && show(i)} onFocus={() => show(i)}>
                <span className="project-cover"><Cover project={p} /></span>
                <span className="project-name">{p.name}</span>
                <span className="project-meta"><span className="status" data-status={p.status}>{p.status}</span>{p.category}</span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="project-stage" aria-hidden="true">
          <div className="project-frame" style={{ viewTransitionName: 'project-shot' }}>
            <div className="layer"><Cover project={projects[before]} /></div>
            <div className="layer reveal" key={now}><Cover project={projects[now]} /></div>
            <span className="wipe-line" key={`l${now}`} />
          </div>
          <p>{projects[now].summary}</p>
        </div>
      </div>
    </section>
  );
}
