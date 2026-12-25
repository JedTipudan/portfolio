import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { BOUNDS, DOT, STROKE } from '../lib/script';
import { onIntroDone, scene } from '../lib/scene';
import { chromeFrag, paneFrag, paneVert, sculptVert, skyFrag, skyVert, wireFrag } from './shaders';
import { anchorRect, type StageProps } from './stage-utils';

const RADIUS = 0.15;
const curve = new THREE.CatmullRomCurve3(STROKE.map((p) => new THREE.Vector3(...p)));

/** Tube along the stroke, tapered at both ends like a pen lifting off the page. */
function strokeGeometry(along: number, around: number) {
  const g = new THREE.TubeGeometry(curve, along, RADIUS, around);
  const pos = g.attributes.position, u = new Float32Array(pos.count), c = new THREE.Vector3(), p = new THREE.Vector3();
  for (let i = 0; i <= along; i++) {
    const t = i / along;
    curve.getPointAt(t, c);
    const end = Math.min(t, 1 - t) * curve.getLength();
    const k = Math.sqrt(Math.max(0, 1 - Math.max(0, 1 - end / RADIUS) ** 2)) * (1 + 0.14 * Math.sin(t * 31));
    for (let j = 0; j <= around; j++) {
      const n = i * (around + 1) + j;
      p.fromBufferAttribute(pos, n).sub(c).multiplyScalar(k).add(c);
      pos.setXYZ(n, p.x, p.y, p.z);
      u[n] = t;
    }
  }
  g.setAttribute('aU', new THREE.BufferAttribute(u, 1));
  return g;
}

function dotGeometry(segments: number) {
  const g = new THREE.SphereGeometry(0.21, segments, segments).translate(...DOT);
  g.setAttribute('aU', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count).fill(1.08), 1));
  return g;
}

/** Rings and rails of a coarser tube, as line segments. */
function wireGeometry(along: number, around: number) {
  const solid = mergeGeometries([strokeGeometry(along, around), dotGeometry(12)])!;
  const old = solid.index!.array, lines: number[] = [];
  // Every quad is two triangles (a b d) (b c d): keep a-b and a-d, drop the diagonal.
  for (let i = 0; i < old.length; i += 6) lines.push(old[i], old[i + 1], old[i], old[i + 2]);
  solid.setIndex(lines);
  return solid;
}

const YAW = 0.5;
const PANE_SIZE = new THREE.Vector2(2.5, 5.1);
const ease = (t: number) => t * t * (3 - 2 * t);
/** How long the face holds the screen before the name is drawn. */
export const OPENING = 3.5;
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

export function Sculpture({ still, calm, lite }: StageProps) {
  const { camera, viewport } = useThree();
  const group = useRef<THREE.Group>(null!), pane = useRef<THREE.Mesh>(null!);
  const clock = useRef(0), intro = useRef(calm || scene.introDone ? 99 : 0), waited = useRef(0), real = useRef(0), plane = useRef(-4), last = useRef({ form: 0, pulse: 0 });
  const sway = useMemo(() => new THREE.Euler(), []);

  const { solid, wire, u, chromeMat, wireMat, paneMat, skyMat } = useMemo(() => {
    const u = {
      uTime: { value: 0 }, uPlane: { value: -4 }, uNormal: { value: new THREE.Vector3(Math.cos(YAW), 0, Math.sin(YAW)) },
      uSway: { value: new THREE.Matrix4() }, uDraw: { value: 0 }, uAlpha: { value: 1 }, uPulse: { value: 0 },
      uSize: { value: PANE_SIZE }, uBeam: { value: 0 }, uBeamX: { value: 0 }, uAspect: { value: 1 },
    };
    return {
      u,
      solid: mergeGeometries([strokeGeometry(lite ? 320 : 560, lite ? 16 : 28), dotGeometry(lite ? 20 : 36)])!,
      wire: wireGeometry(lite ? 150 : 230, 8),
      chromeMat: new THREE.ShaderMaterial({ uniforms: u, vertexShader: sculptVert, fragmentShader: chromeFrag, side: THREE.DoubleSide }),
      wireMat: new THREE.ShaderMaterial({ uniforms: u, vertexShader: sculptVert, fragmentShader: wireFrag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }),
      paneMat: new THREE.ShaderMaterial({ uniforms: { uAlpha: { value: 0 }, uSize: u.uSize }, vertexShader: paneVert, fragmentShader: paneFrag, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }),
      skyMat: new THREE.ShaderMaterial({ uniforms: u, vertexShader: skyVert, fragmentShader: skyFrag, depthWrite: false, depthTest: false }),
    };
  }, [lite]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05), k = (rate: number) => (still ? 1 : 1 - Math.exp(-rate * dt));
    if (!still) clock.current += dt;
    const t = clock.current;

    // The sculpture sits wherever the page reserves room for it: the hero or the contact section.
    const hero = anchorRect('hero'), contact = anchorRect('contact');
    const inContact = !!contact && contact.top < innerHeight * 1.1 && (!hero || hero.bottom < 0);
    const box = inContact ? contact : hero;
    const visible = !!box && box.bottom > -innerHeight * 0.35 && box.top < innerHeight * 1.1;
    if (scene.replay) { scene.replay = false; intro.current = 0; waited.current = real.current = 0; plane.current = -4; }
    // Arrived somewhere else on the page: there is no opening to wait for.
    if (!scene.introDone && (!visible || inContact)) { intro.current = 99; onIntroDone(); }
    group.current.visible = pane.current.visible = visible;
    u.uTime.value = t;
    u.uAspect.value = viewport.aspect;
    if (!box || !visible) { u.uBeam.value += (0 - u.uBeam.value) * k(3); return; }

    const px = viewport.height / innerHeight;
    const scale = Math.min((box.width * px) / BOUNDS.w, (box.height * px) / BOUNDS.h);
    const leave = inContact ? 0 : clamp01(-box.top / (innerHeight * 0.75));

    let target: number, draw = 1.1;
    if (inContact) {
      target = -3.5 + 7.6 * scene.form;
    } else {
      if (!scene.introDone) {
        // The face opens the show, if it arrives in time and the title isn't already up.
        if (intro.current === 0) {
          waited.current += dt;
          scene.opening = scene.portrait === 'ready' && !document.documentElement.classList.contains('titles');
          if (scene.opening) intro.current = 0.001;
          else if (scene.portrait === 'none' || waited.current > 2.5) intro.current = OPENING;
        } else intro.current += dt;
        // Skipped, scrolled past, or on a machine too slow to enjoy it.
        real.current += Math.min(delta, 1);
        if (scene.skipIntro || scrollY > innerHeight * 0.3 || real.current > 11) intro.current = 99;
      } else intro.current += dt;
      scene.intro = intro.current;
      const i = intro.current - OPENING;
      if (i > -0.1) document.documentElement.classList.add('titles');
      draw = 1.1 * ease(clamp01((i - 0.1) / 1.7));
      // Resting position leaves most of the name finished; the pointer takes over from there.
      const idle = still ? 1.1 : 0.9 + Math.sin(t * 0.42) * 1.5;
      target = scene.moved ? scene.px * 3.7 : idle;
      if (i < 1.7) target = -4;
      if (i > 2.9) onIntroDone();
      target += (-4.2 - target) * ease(clamp01(leave * 1.5));
    }
    plane.current += (target - plane.current) * k(intro.current < OPENING + 3.2 ? 3.2 : 5);
    u.uPlane.value = plane.current;
    u.uDraw.value = draw;
    u.uAlpha.value = 1 - ease(clamp01((leave - 0.45) / 0.5));

    if (scene.form >= 1 && last.current.form < 1) last.current.pulse = 0.001;
    last.current.form = scene.form;
    if (last.current.pulse > 0) last.current.pulse = last.current.pulse > 1.2 ? 0 : last.current.pulse + dt * 0.8;
    u.uPulse.value = still ? 0 : last.current.pulse;

    const settle = ease(clamp01((intro.current - OPENING - 1.2) / 2.2));
    sway.set((-scene.py * 0.1 + Math.sin(t * 0.31) * 0.05) * settle, (scene.px * 0.2 + Math.sin(t * 0.23) * 0.16) * settle + leave * 0.9, Math.sin(t * 0.19) * 0.015 * settle);
    u.uSway.value.makeRotationFromEuler(sway);

    const cx = (box.left + box.width / 2 - innerWidth / 2) * px, cy = -(box.top + box.height / 2 - innerHeight / 2) * px;
    group.current.scale.setScalar(scale * (1 + leave * 0.55));
    group.current.position.set(cx - (BOUNDS.x + BOUNDS.w / 2) * scale, cy - (BOUNDS.y + BOUNDS.h / 2) * scale, leave * 3);
    pane.current.position.set(plane.current, BOUNDS.y + BOUNDS.h / 2, 0);

    const paneOn = ease(clamp01((intro.current - OPENING - 1.5) / 0.6)) * (1 - ease(clamp01(leave * 2)));
    paneMat.uniforms.uAlpha.value = paneOn * clamp01((plane.current + 4) / 0.6);
    u.uBeam.value += (paneOn - u.uBeam.value) * k(4);
    u.uBeamX.value = ((plane.current * scale + group.current.position.x) / viewport.width) * 2;

    if (!calm) {
      camera.position.x += (scene.px * 0.35 - camera.position.x) * k(2.2);
      camera.position.y += (scene.py * 0.2 - camera.position.y) * k(2.2);
      camera.lookAt(0, 0, 0);
    }
  });

  return (
    <>
      <mesh frustumCulled={false} renderOrder={-10} material={skyMat}><planeGeometry args={[2, 2]} /></mesh>
      <group ref={group} visible={false}>
        <mesh geometry={solid} material={chromeMat} frustumCulled={false} />
        <lineSegments geometry={wire} material={wireMat} frustumCulled={false} />
        <mesh ref={pane} rotation-y={YAW + Math.PI / 2} material={paneMat}><planeGeometry args={[PANE_SIZE.x, PANE_SIZE.y]} /></mesh>
      </group>
    </>
  );
}
