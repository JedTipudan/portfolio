import { asset } from '../lib/router';
import type { Shot as S } from '../data/projects';

export function Shot({ shot, eager, sizes = '(min-width: 900px) 55vw, 92vw' }: { shot: S; eager?: boolean; sizes?: string }) {
  const src = asset(`shots/${shot.file}`);
  return (
    <img
      src={`${src}.webp`}
      srcSet={`${src}-sm.webp 720w, ${src}.webp ${shot.phone ? 780 : 1440}w`}
      sizes={shot.phone ? '320px' : sizes}
      width={shot.phone ? 780 : 1440}
      height={shot.phone ? 1688 : 900}
      alt={shot.alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
    />
  );
}
