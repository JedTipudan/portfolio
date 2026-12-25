import { useState, type CSSProperties } from 'react';
import { Heading } from '../components/Heading';
import { profile, socials } from '../data/profile';
import { Fill } from '../components/ui';
import { asset } from '../lib/router';

/** The same person twice: as data, and as an interface. The visitor drags the line between them. */
function IdentityPanel() {
  const [at, setAt] = useState(46);
  return (
    <div className="identity" style={{ '--at': `${at}%` } as CSSProperties}>
      <div className="identity-code" aria-hidden="true">
        <pre>{`const jed = {
  name: "${profile.name}",
  roles: [
${profile.roles.map((r) => `    "${r}",`).join('\n')}
  ],
  cares: ["UI", "UX", "motion"],
  github: "${socials[0].handle}",
  build(idea) {
    return idea
      .design()
      .code()
      .ship();
  },
};`}</pre>
      </div>
      <div className="identity-card">
        <p className="identity-name">{profile.name}</p>
        <ul>{profile.roles.map((r) => <li key={r}>{r}</li>)}</ul>
        <p>Cares about interface design, user experience and motion.</p>
        <p>Takes an idea through design and code until it’s out in the world.</p>
      </div>
      <span className="identity-line" aria-hidden="true" />
      <input
        type="range" min={0} max={100} value={at} onChange={(e) => setAt(+e.target.value)}
        aria-label="Drag between the code and the interface"
        aria-valuetext={at > 50 ? 'Mostly interface' : 'Mostly code'}
      />
    </div>
  );
}

export function About() {
  return (
    <section id="about" className="about wrap">
      <div className="about-head">
        <div>
          <Heading>Not just writing code. Creating possibilities.</Heading>
          <div className="about-text">
            {profile.about.map((p) => <p key={p}>{p}</p>)}
            <dl className="facts">
              <Fill label="Background" field="background" value={profile.background} />
              <Fill label="Based in" field="location" value={profile.location} />
              <Fill label="Education" field="education" value={profile.education} />
              <Fill label="Availability" field="availability" value={profile.availability} />
            </dl>
          </div>
        </div>
        <div className="about-portrait" data-anchor="portrait">
          <img src={asset('portrait.webp')} width={1024} height={1024} alt="Portrait of Jed Tipudan, with short dark hair and a light blue shirt" loading="lazy" />
        </div>
      </div>
      <div className="about-grid">
        <figure>
          <IdentityPanel />
          <figcaption>Drag the line. Left is what people see, right is what I write.</figcaption>
        </figure>
        <dl className="principles">
          {profile.principles.map((p) => <div key={p.title}><dt>{p.title}</dt><dd>{p.body}</dd></div>)}
        </dl>
      </div>
    </section>
  );
}
