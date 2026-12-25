import type { Formation } from '../three/formations';

/**
 * Shared, mutable scene state. The 3D stage reads it every frame, so nothing
 * here triggers a React render. The DOM writes it, the canvas follows.
 */
export const scene = {
  /** Pointer in -1..1, y up. `moved` stays false until the visitor actually moves. */
  px: 0, py: 0, moved: false,
  skill: 'window' as Formation,
  /** Slug of the project whose emblem is on show. */
  project: 'kalawguide',
  /** 0..1: how much of the contact form is ready. Drives "make it real". */
  form: 0,
  /** Set to skip the opening; the stage sets `introDone` when it finishes. */
  skipIntro: false,
  introDone: false,
  /** The opening: his face forms in the middle of the screen, turns real, then takes its place. */
  opening: false,
  /** Seconds into the intro. */
  intro: 0,
  /** Asks the stage to run the intro again. */
  replay: false,
  portrait: 'wait' as 'wait' | 'ready' | 'none',
  /** Asks a demand-driven canvas for one more frame (reduced motion). */
  invalidate: () => {},
};

export function onIntroDone() {
  if (scene.introDone) return;
  scene.introDone = true;
  scene.opening = false;
  document.documentElement.classList.add('intro-done');
  dispatchEvent(new Event('intro-done'));
}
if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__scene = scene;
