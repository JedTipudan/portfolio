import { useEffect, useRef, useState } from 'react';
import { Link, useRouter } from '../lib/router';
import { playOpening, setMotion, useMotion } from '../lib/motion';
import { setSound } from '../lib/sound';
import { QuickJump } from './QuickJump';
import { Icon, Mark } from './ui';

const SECTIONS = [
  ['home', 'Home'], ['about', 'About'], ['skills', 'Skills'], ['projects', 'Projects'],
  ['playground', 'Playground'], ['journey', 'Journey'], ['contact', 'Contact'],
] as const;

function useActive(path: string) {
  const [active, setActive] = useState('home');
  useEffect(() => {
    if (path !== '/') { setActive(path.startsWith('/projects/') ? 'projects' : ''); return; }
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-50% 0px -50% 0px' },
    );
    SECTIONS.forEach(([id]) => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, [path]);
  return active;
}

export function Nav() {
  const { path } = useRouter();
  const active = useActive(path);
  const menu = useRef<HTMLDialogElement>(null);
  const [sound, set] = useState(false), full = useMotion() === 'full';
  const toggle = () => { setSound(!sound); set(!sound); };

  const links = (onClick?: () => void) => SECTIONS.map(([id, label]) => (
    <li key={id}>
      <Link to={`/#${id}`} onClick={onClick} aria-current={active === id ? 'true' : undefined}>{label}</Link>
    </li>
  ));

  return (
    <header className="nav">
      <Link to="/#home" className="nav-mark" aria-label="Jed Tipudan, home"><Mark /></Link>
      <nav aria-label="Main" className="nav-links"><ul>{links()}</ul></nav>
      <QuickJump sections={SECTIONS} />
      <button type="button" className="nav-button" onClick={toggle} aria-pressed={sound} aria-label="Ambient sound">
        <Icon name={sound ? 'sound' : 'mute'} />
      </button>
      <button type="button" className="nav-button" onClick={() => (full ? setMotion('off') : playOpening())} aria-pressed={full} aria-label="Motion" title={full ? 'Stop the motion' : 'Play with full motion'}>
        <Icon name={full ? 'pause' : 'play'} />
      </button>
      <button type="button" className="nav-button nav-open" onClick={() => menu.current!.showModal()}>Menu</button>
      <dialog ref={menu} className="menu" aria-label="Menu" onClick={(e) => e.target === menu.current && menu.current!.close()}>
        <div className="menu-inner">
          <button type="button" className="nav-button" onClick={() => menu.current!.close()}>Close</button>
          <nav aria-label="Sections"><ul>{links(() => menu.current!.close())}</ul></nav>
        </div>
      </dialog>
    </header>
  );
}
