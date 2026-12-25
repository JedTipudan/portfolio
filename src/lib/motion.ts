import { useSyncExternalStore } from 'react';
import { scene } from './scene';

/**
 * full: everything. calm: things stay in place and move gently. off: nothing moves by itself.
 * A small script in index.html sets the first value before the page paints: the visitor's
 * saved choice, or "calm" when the device asks for less motion, or "full".
 */
export type Motion = 'full' | 'calm' | 'off';
const root = () => document.documentElement;

export const motion = () => (root().dataset.motion ?? 'full') as Motion;

const listen = (cb: () => void) => { addEventListener('motion', cb); return () => removeEventListener('motion', cb); };
export const useMotion = () => useSyncExternalStore(listen, motion, () => 'full' as Motion);
/** True while the visitor's device asked for less motion and they haven't chosen yet. */
export const useAsk = () => useSyncExternalStore(listen, () => 'ask' in root().dataset, () => false);

export function setMotion(next: Motion) {
  root().dataset.motion = next;
  delete root().dataset.ask;
  try { localStorage.setItem('motion', next); } catch { /* private window: the choice lasts for this visit */ }
  dispatchEvent(new Event('motion'));
}

/** Turn everything on and run the opening again from the top. */
export function playOpening() {
  if (document.getElementById('home')) {
    root().classList.remove('intro-done', 'titles');
    scene.introDone = scene.skipIntro = false;
    scene.replay = true;
    scrollTo({ top: 0, behavior: 'instant' });
    dispatchEvent(new Event('intro-start'));
  }
  setMotion('full');
}
