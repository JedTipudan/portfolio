import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { Cursor } from './components/Cursor';
import { Guard } from './components/Guard';
import { MotionPrompt } from './components/MotionPrompt';
import { Nav } from './components/Nav';
import { profile } from './data/profile';
import { projects } from './data/projects';
import { onIntroDone, scene } from './lib/scene';
import { useMedia } from './lib/hooks';
import { useMotion } from './lib/motion';
import { Router, useRouter } from './lib/router';
import { NotFound } from './pages/NotFound';
import { ProjectPage } from './pages/Project';
import { About } from './sections/About';
import { Contact } from './sections/Contact';
import { Hero } from './sections/Hero';
import { Journey } from './sections/Journey';
import { Playground } from './sections/Playground';
import { Projects } from './sections/Projects';
import { Skills } from './sections/Skills';
import { Ticker } from './sections/Ticker';
import { Threshold } from './sections/Threshold';

const Stage = lazy(() => import('./three/Stage'));

/** Graphics built into the processor. Measured on an Intel UHD 620, glow effects alone cost it more than a whole frame. */
const BUILT_IN = /Intel(?!.*Arc)|Radeon(\(TM\))? (RX )?(Vega \d+ )?(Graphics|\d+M)|Mali|Adreno|PowerVR|SwiftShader|llvmpipe|Basic Render/i;

function probe(): 'none' | 'basic' | 'strong' {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return 'none';
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    const name = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return BUILT_IN.test(name) ? 'basic' : 'strong';
  } catch { return 'none'; }
}

function Background({ covered }: { covered: boolean }) {
  const motion = useMotion(), small = useMedia('(max-width: 860px), (pointer: coarse)');
  const [mode, setMode] = useState<'wait' | 'basic' | 'strong'>('wait');

  // Without 3D the drawn signature takes over ("flat"), and nothing else changes.
  const fail = useCallback(() => { document.documentElement.classList.replace('has-3d', 'flat') || document.documentElement.classList.add('flat'); onIntroDone(); }, []);

  useEffect(() => {
    const saver = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
    const gpu = saver ? 'none' : probe();
    if (gpu === 'none') { fail(); return; }
    // Text and links first; 3D loads once the browser is free.
    const idle = window.requestIdleCallback ?? ((f: () => void) => setTimeout(f, 200));
    idle(() => setMode(gpu));
  }, [fail]);

  useEffect(() => {
    const move = (e: PointerEvent) => {
      scene.px = (e.clientX / innerWidth) * 2 - 1;
      scene.py = -((e.clientY / innerHeight) * 2 - 1);
      scene.moved = true;
    };
    addEventListener('pointermove', move, { passive: true });
    return () => removeEventListener('pointermove', move);
  }, []);

  const ready = useCallback(() => { document.documentElement.classList.add('has-3d'); if (motion !== 'full') onIntroDone(); }, [motion]);
  if (mode === 'wait') return null;
  return <Guard onFail={fail}><Suspense fallback={null}><Stage still={motion === 'off'} calm={motion !== 'full'} lite={small} glow={mode === 'strong' && !small} paused={covered} onReady={ready} /></Suspense></Guard>;
}

function Pages() {
  const { path } = useRouter();
  const [labOpen, setLabOpen] = useState(false);
  const home = path === '/';
  const slug = path.match(/^\/projects\/([\w-]+)$/)?.[1];
  useEffect(() => {
    document.documentElement.dataset.page = home ? 'home' : 'inner';
    const project = projects.find((p) => p.slug === slug);
    document.title = home ? `${profile.name} | Software and Creative Developer` : `${project?.name ?? 'Page not found'} | ${profile.name}`;
  }, [home, slug]);

  return (
    <>
      <a href="#main" className="skip-link" onClick={(e) => { e.preventDefault(); document.querySelector<HTMLElement>('main')!.focus(); }}>Skip to content</a>
      <Background covered={labOpen} />
      <Nav />
      {home ? (
        <main id="main" tabIndex={-1}>
          <Hero /><Threshold /><About /><Skills /><Ticker /><Projects /><Playground onCover={setLabOpen} /><Journey /><Contact />
        </main>
      ) : slug ? <ProjectPage slug={slug} /> : <NotFound />}
      <footer className="footer wrap">
        <p>© {new Date().getFullYear()} Jed Tipudan. Sculpted in Blender, moved by code.</p>
      </footer>
      <MotionPrompt />
      <Cursor />
    </>
  );
}

export const App = ({ path }: { path: string }) => <Router initial={path}><Pages /></Router>;
