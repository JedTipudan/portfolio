import { useEffect } from 'react';
import { projects } from '../data/projects';
import { scene } from '../lib/scene';
import { Link } from '../lib/router';
import { Icon, LinkButton } from '../components/ui';
import { Shot } from '../components/Shot';
import { Cover } from '../sections/Projects';
import { NotFound } from './NotFound';

export function ProjectPage({ slug }: { slug: string }) {
  const i = projects.findIndex((p) => p.slug === slug);
  useEffect(() => { scene.project = slug; scene.invalidate(); }, [slug]);
  if (i < 0) return <NotFound />;
  const p = projects[i], next = projects[(i + 1) % projects.length];
  const wide = p.shots.slice(1).filter((s) => !s.phone), phone = p.shots.filter((s) => s.phone);

  return (
    <main className="case" key={slug}>
      <div className="wrap case-head">
        <div className="emblem" data-anchor="emblem" aria-hidden="true" />
        <Link to="/#projects" className="text-link back"><Icon name="back" />All projects</Link>
        <h1 tabIndex={-1}>{p.name}</h1>
        <p className="case-lead">{p.summary}</p>
      </div>
      <div className="case-cover" style={{ viewTransitionName: 'project-shot' }}><Cover project={p} eager sizes="92vw" /></div>

      <div className="wrap case-body">
        <dl className="case-facts">
          <div><dt>Status</dt><dd><span className="status" data-status={p.status}>{p.status}</span>{p.statusNote}</dd></div>
          <div><dt>Type</dt><dd>{p.category}</dd></div>
          {p.period && <div><dt>When</dt><dd>{p.period}</dd></div>}
          {p.credit && <div><dt>Credit</dt><dd>{p.credit}</dd></div>}
          {p.stack.length > 0 && <div><dt>Built with</dt><dd>{p.stack.join(', ')}</dd></div>}
        </dl>
        <div className="case-text">
          {p.description.map((d) => <p key={d}>{d}</p>)}
          {p.features.length > 0 && <><h2>What it does</h2><ul>{p.features.map((f) => <li key={f}>{f}</li>)}</ul></>}
          {(p.live || p.repo) && (
            <div className="actions">
              {p.live && <LinkButton to={p.live} primary>Open the live site<Icon name="out" /></LinkButton>}
              {p.repo && <LinkButton to={p.repo}>View the code<Icon name="out" /></LinkButton>}
            </div>
          )}
        </div>
      </div>

      {wide.length + phone.length > 0 && (
        <div className="wrap gallery">
          {wide.map((s) => <figure key={s.file}><Shot shot={s} /><figcaption>{s.caption}</figcaption></figure>)}
          {phone.map((s) => <figure key={s.file} className="phone"><Shot shot={s} /><figcaption>{s.caption}</figcaption></figure>)}
        </div>
      )}

      <Link to={`/projects/${next.slug}`} className="next wrap"><span>Next project</span><strong>{next.name}</strong></Link>
    </main>
  );
}
