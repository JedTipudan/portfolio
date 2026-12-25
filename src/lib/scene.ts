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
  /** Asks a demand-driven canvas for one more frame (reduced motion). */
  invalidate: () => {},
};

export function onIntroDone() {
  if (scene.introDone) return;
  scene.introDone = true;
  document.documentElement.classList.add('intro-done');
  dispatchEvent(new Event('intro-done'));
}
