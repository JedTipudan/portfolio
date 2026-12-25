import { useEffect, useState } from 'react';
import { profile } from '../data/profile';
import { useMotion } from '../lib/motion';
import { scene } from '../lib/scene';
import { asset, scrollToId } from '../lib/router';
import { Elastic, LinkButton, Mark } from '../components/ui';

const LINES = ['BUILDING DIGITAL', 'EXPERIENCES', 'BEYOND LIMITS.'];

/** The current role is wiped in by the same line that runs the rest of the site. */
function Role() {
  const [i, setI] = useState(0), full = useMotion() === 'full';
  useEffect(() => {
    if (!full) return;
    const id = setInterval(() => { if (!document.hidden && scrollY < innerHeight) setI((n) => (n + 1) % profile.roles.length); }, 2800);
    return () => clearInterval(id);
  }, [full]);
  return <p className="role" aria-hidden="true"><span key={i} className="reveal">{profile.roles[i]}</span><span className="wipe-line" key={`l${i}`} /></p>;
}

export function Hero() {
  const [intro, setIntro] = useState(true);
  useEffect(() => {
    if (scene.introDone) setIntro(false);
    const done = () => setIntro(false), again = () => setIntro(true);
    addEventListener('intro-done', done);
    addEventListener('intro-start', again);
    return () => { removeEventListener('intro-done', done); removeEventListener('intro-start', again); };
  }, []);

  return (
    <section id="home" className="hero">
      <div className="hero-stage" data-anchor="hero"><Mark className="poster" width={0.3} ink /></div>
      <div className="hero-portrait" data-anchor="portrait-hero"><img src={asset('portrait.webp')} alt="" loading="lazy" /></div>
      <div className="hero-copy">
        <h1 aria-label="Building digital experiences beyond limits.">
          {LINES.map((l, i) => <Elastic key={l} text={l} className={`line-${i + 1}`} base={[92, 92, 134][i]} amount={58} />)}
        </h1>
        <div className="hero-side">
          <Role />
          <p>{profile.intro}</p>
          <div className="actions">
            <LinkButton to="/#projects" primary>Explore my work</LinkButton>
            <LinkButton to="/#contact">Let’s connect</LinkButton>
          </div>
        </div>
      </div>
      {intro
        ? <button type="button" className="hero-foot skip" onClick={() => { scene.skipIntro = true; }}>Skip intro</button>
        : <button type="button" className="hero-foot" onClick={() => scrollToId('about')}><span className="scroll-cue" aria-hidden="true" />Scroll to explore</button>}
    </section>
  );
}


