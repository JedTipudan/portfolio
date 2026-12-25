import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { scene } from '../lib/scene';
import { loadEmblems, type Emblem } from './models';
import { edgeFrag, edgeVert, emblemFrag, emblemVert } from './shaders';
import { anchorRect, type StageProps } from './stage-utils';

const NORMAL = new THREE.Vector3(Math.cos(0.5), 0, Math.sin(0.5));

export function useEmblems() {
  const [all, set] = useState<Map<string, Emblem> | null>(null);
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    let alive = true;
    loadEmblems().then((m) => { if (alive) { set(m); invalidate(); } }, () => {});
    return () => { alive = false; };
  }, [invalidate]);
  return all;
}

/** Chrome and light materials that share one pane and one rotation. */
export function emblemMaterials() {
  const shared = { uTime: { value: 0 }, uPlane: { value: 9 }, uNormal: { value: NORMAL }, uTurn: { value: new THREE.Matrix4() } };
  const solid = (core: number) => new THREE.ShaderMaterial({ uniforms: { ...shared, uCore: { value: core } }, vertexShader: emblemVert, fragmentShader: emblemFrag, side: THREE.DoubleSide });
  return {
    shared, chrome: solid(0), core: solid(1),
    edges: new THREE.ShaderMaterial({ uniforms: shared, vertexShader: edgeVert, fragmentShader: edgeFrag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }),
  };
}

/** The current project's emblem. Each change draws it as wire, then the pane turns it to metal. */
export function ProjectEmblem({ still }: StageProps) {
  const all = useEmblems(), { viewport } = useThree();
  const group = useRef<THREE.Group>(null!), chrome = useRef<THREE.Mesh>(null!), core = useRef<THREE.Mesh>(null!), edges = useRef<THREE.LineSegments>(null!);
  const mat = useMemo(emblemMaterials, []), s = useRef({ slug: '', t: 0, spin: 0, turn: new THREE.Euler() });

  useFrame((_, delta) => {
    const box = anchorRect('emblem'), v = s.current;
    const shown = !!all && !!box && box.width > 0 && box.bottom > 0 && box.top < innerHeight;
    group.current.visible = shown;
    if (!shown) { v.slug = ''; return; }
    const dt = Math.min(delta, 0.05);
    if (scene.project !== v.slug) {
      const e = all.get(scene.project);
      if (!e) { group.current.visible = false; return; }
      v.slug = scene.project; v.t = 0; v.spin = -1.1;
      chrome.current.geometry = e.chrome; core.current.geometry = e.core; edges.current.geometry = e.edges;
    }
    v.t = still ? 9 : v.t + dt;
    if (!still) v.spin += dt * (0.45 + 2.4 * Math.exp(-v.t * 2.2));
    const k = Math.min(1, Math.max(0, (v.t - 0.25) / 1.1)), ease = k * k * (3 - 2 * k);
    const u = mat.shared;
    u.uTime.value += still ? 0 : dt;
    u.uPlane.value = -1.7 + 3.6 * ease;
    // Sways instead of spinning all the way, so the emblem always shows its face.
    v.turn.set(0.12 - scene.py * 0.25, Math.sin(v.spin) * 0.62 + scene.px * 0.3, Math.sin(v.spin * 0.7) * 0.06);
    u.uTurn.value.makeRotationFromEuler(v.turn);
    const px = viewport.height / innerHeight, size = Math.min(box.width, box.height) * px;
    group.current.position.set((box.left + box.width / 2 - innerWidth / 2) * px, -(box.top + box.height / 2 - innerHeight / 2) * px + Math.sin(u.uTime.value * 0.9) * size * 0.02, 0);
    group.current.scale.setScalar((size / 2.35) * (0.8 + 0.2 * ease));
  });

  return (
    <group ref={group} visible={false}>
      <mesh ref={chrome} material={mat.chrome} frustumCulled={false} />
      <mesh ref={core} material={mat.core} frustumCulled={false} />
      <lineSegments ref={edges} material={mat.edges} frustumCulled={false} />
    </group>
  );
}
