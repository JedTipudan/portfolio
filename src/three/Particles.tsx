import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { scene } from '../lib/scene';
import { formation, type Formation } from './formations';
import { pointsFrag, pointsVert } from './shaders';
import { anchorRect, type StageProps } from './stage-utils';

const FREE: Formation[] = ['dust', 'terrain'];
const smooth = (t: number) => t * t * (3 - 2 * t);

/** Which shape the points should hold for the part of the page on screen. */
function wanted(): { name: Formation; alpha: number; rect: DOMRect | null } {
  const mid = innerHeight / 2;
  const over = (r: DOMRect | null) => !!r && r.top < mid && r.bottom > mid;
  const skills = anchorRect('skills-section');
  if (over(skills)) return { name: scene.skill, alpha: 0.95, rect: anchorRect('skills') };
  if (over(anchorRect('projects'))) return { name: 'terrain', alpha: 0.24, rect: null };
  if (over(anchorRect('journey-section'))) return { name: 'stream', alpha: innerWidth < 900 ? 0.35 : 0.6, rect: anchorRect('journey') };
  return { name: 'dust', alpha: 0.42, rect: null };
}

export function Particles({ still, lite }: StageProps) {
  const count = lite ? 2600 : 7000;
  const { viewport, size, gl } = useThree();
  const points = useRef<THREE.Points>(null!);
  const state = useRef({ name: 'dust' as Formation, t: 1, spin: 0, x: 0, y: 0, s: 1 });

  const { geometry, material } = useMemo(() => {
    const geometry = new THREE.BufferGeometry(), start = formation('dust', count), seed = new Float32Array(count * 4);
    for (let i = 0; i < seed.length; i++) seed[i] = Math.random();
    geometry.setAttribute('position', new THREE.BufferAttribute(start, 3));
    geometry.setAttribute('aFrom', new THREE.BufferAttribute(start.slice(), 3));
    geometry.setAttribute('aTo', new THREE.BufferAttribute(start.slice(), 3));
    geometry.setAttribute('aSeed', new THREE.BufferAttribute(seed, 4));
    const material = new THREE.ShaderMaterial({
      uniforms: {
        uT: { value: 1 }, uTime: { value: 0 }, uSize: { value: 1 }, uDrift: { value: 1 }, uAlpha: { value: 0 },
        uPointer: { value: new THREE.Vector2(9, 9) }, uAspect: { value: 1 },
      },
      vertexShader: pointsVert, fragmentShader: pointsFrag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    });
    return { geometry, material };
  }, [count]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05), k = (rate: number) => (still ? 1 : 1 - Math.exp(-rate * dt));
    const s = state.current, u = material.uniforms, want = wanted();

    if (want.name !== s.name) {
      // Freeze the points where they are now, then travel to the new shape from there.
      const from = geometry.attributes.aFrom as THREE.BufferAttribute, to = geometry.attributes.aTo as THREE.BufferAttribute;
      const seed = geometry.attributes.aSeed.array, a = from.array, b = to.array;
      const wasFree = FREE.includes(s.name), isFree = FREE.includes(want.name);
      points.current.updateMatrix();
      const old = points.current.matrix.clone();
      for (let i = 0; i < count; i++) {
        const t = smooth(Math.min(1, Math.max(0, s.t * 1.6 - seed[i * 4] * 0.6)));
        for (let c = 0; c < 3; c++) a[i * 3 + c] += (b[i * 3 + c] - a[i * 3 + c]) * t;
      }
      b.set(formation(want.name, count));
      s.name = want.name; s.t = 0;
      if (wasFree !== isFree || !isFree) {
        place(want.rect, isFree);
        points.current.updateMatrix();
        geometry.attributes.aFrom.applyMatrix4(points.current.matrix.clone().invert().multiply(old));
      }
      from.needsUpdate = to.needsUpdate = true;
    }
    s.t = still ? 1 : Math.min(1, s.t + dt / 1.5);
    if (!still) s.spin += dt * 0.35;

    place(want.rect, FREE.includes(s.name));

    u.uT.value = s.t;
    if (!still) u.uTime.value += dt;
    u.uDrift.value += ((s.name === 'dust' ? 1 : s.name === 'terrain' ? 0.25 : 0) - u.uDrift.value) * k(3);
    u.uAlpha.value += (want.alpha * (scene.introDone || still ? 1 : 0.35) - u.uAlpha.value) * k(2.5);
    u.uSize.value = (lite ? 0.17 : 0.13) * size.height * gl.getPixelRatio() * 0.62 * (FREE.includes(s.name) ? 0.44 : 0.55);
    u.uAspect.value = viewport.aspect;
    if (scene.moved) u.uPointer.value.set(scene.px, scene.py);
  });

  function place(rect: DOMRect | null, free: boolean) {
    const p = points.current, s = state.current;
    if (free || !rect) { p.position.set(0, 0, 0); p.rotation.set(0, 0, 0); p.scale.setScalar(1); return; }
    const px = viewport.height / innerHeight;
    p.position.set((rect.left + rect.width / 2 - innerWidth / 2) * px, -(rect.top + rect.height / 2 - innerHeight / 2) * px, 0);
    if (s.name === 'stream') { p.position.y = 0; p.scale.setScalar(innerWidth < 900 ? 0.55 : 1); p.rotation.set(0, s.spin * 0.6, 0.1); return; }
    p.scale.setScalar((Math.min(rect.width, rect.height) * px) / 2.75);
    // Flat shapes sway so they stay readable; round ones turn.
    const flat = s.name === 'window' || s.name === 'phone' || s.name === 'spiral';
    p.rotation.set(0.22 - scene.py * 0.15, (flat ? Math.sin(s.spin) * 0.55 : s.spin) + scene.px * 0.25, 0);
  }

  return <points ref={points} geometry={geometry} material={material} frustumCulled={false} />;
}
