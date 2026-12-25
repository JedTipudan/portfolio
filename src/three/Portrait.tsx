import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { projects } from '../data/projects';
import { scene } from '../lib/scene';
import { emblemMaterials, useEmblems } from './Emblems';
import { loadPortrait } from './models';
import { dustFrag, dustVert, paneFrag, paneVert, portraitFrag, portraitVert } from './shaders';
import { OPENING } from './Sculpture';
import { anchorRect, type StageProps } from './stage-utils';

const YAW = 0.5, PANE = new THREE.Vector2(0.5, 1.06);
const ease = (t: number) => t * t * (3 - 2 * t);
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
const seen = (r: DOMRect | null) => !!r && r.width > 0 && r.bottom > 0 && r.top < innerHeight;

type Loaded = Awaited<ReturnType<typeof loadPortrait>>;

export function Portrait(props: StageProps) {
  const [data, set] = useState<Loaded | null>(null);
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    let alive = true;
    // If it can't load, the page keeps showing the plain photo.
    loadPortrait().then((d) => { if (alive) { set(d); scene.portrait = 'ready'; document.documentElement.classList.add('has-portrait'); invalidate(); } }, () => { scene.portrait = 'none'; });
    return () => { alive = false; document.documentElement.classList.remove('has-portrait'); };
  }, [invalidate]);
  return data && <Head {...props} {...data} />;
}

function Head({ still, calm, lite, geometry, map }: StageProps & Loaded) {
  const { viewport, size, gl } = useThree();
  const root = useRef<THREE.Group>(null!), pane = useRef<THREE.Mesh>(null!), orbit = useRef<THREE.Group>(null!);
  const s = useRef({ time: 0, form: 0, where: '', cut: -0.7, yaw: 0, pitch: 0, euler: new THREE.Euler() });

  const { u, face, dust, paneMat, points } = useMemo(() => {
    const u = {
      uMap: { value: map }, uTime: { value: 0 }, uShow: { value: 0 }, uLight: { value: new THREE.Vector2(-0.4, 0.5) },
      uPlane: { value: -0.7 }, uNormal: { value: new THREE.Vector3(Math.cos(YAW), 0, Math.sin(YAW)) }, uSway: { value: new THREE.Matrix4() },
      uForm: { value: 0 }, uSize: { value: 1 }, uFade: { value: 1 },
    };
    const seeds = new Float32Array(geometry.attributes.position.count * 4).map(() => Math.random());
    const points = geometry.clone();
    points.setIndex(null);
    points.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 4));
    return {
      u, points,
      face: new THREE.ShaderMaterial({ uniforms: u, vertexShader: portraitVert, fragmentShader: portraitFrag, side: THREE.DoubleSide, transparent: true }),
      dust: new THREE.ShaderMaterial({ uniforms: u, vertexShader: dustVert, fragmentShader: dustFrag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }),
      paneMat: new THREE.ShaderMaterial({ uniforms: { uAlpha: { value: 0 }, uSize: { value: PANE.clone().multiplyScalar(3.2) } }, vertexShader: paneVert, fragmentShader: paneFrag, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }),
    };
  }, [geometry, map]);

  useFrame((_, delta) => {
    const v = s.current, dt = Math.min(delta, 0.05), k = (rate: number) => (still ? 1 : 1 - Math.exp(-rate * dt));
    const hero = anchorRect('portrait-hero'), about = anchorRect('portrait');
    const where = scene.opening || (seen(hero) && (scene.introDone || still)) ? 'hero' : seen(about) ? 'about' : '';
    root.current.visible = !!where;
    if (where !== v.where) { v.where = where; v.form = still ? 1 : 0; v.cut = -0.75; }
    if (!where) return;

    if (!still) v.time += dt;
    v.form = Math.min(1, v.form + dt / (scene.opening ? 2.3 : 2.1));
    const t = v.time, px = viewport.height / innerHeight;
    // Phones have no place for the portrait up here, so there it opens the show and scatters.
    const box = where === 'about' ? about! : hero && hero.width > 0 ? hero : null;
    let cx = innerWidth / 2, cy = innerHeight * 0.54, unit = Math.min(innerWidth * 1.15, innerHeight * 0.92), form = v.form;
    const go = scene.opening ? ease(clamp01((scene.intro - OPENING + 0.25) / 1.5)) : 1;
    if (box) {
      cx += (box.left + box.width / 2 - cx) * go;
      cy += (box.top + box.height / 2 - cy) * go;
      unit += (Math.min(box.width, box.height) * (where === 'hero' ? 1.04 : 1) - unit) * go;
      // Scrolling away blows the face apart; scrolling back gathers it.
      if (where === 'hero' && go === 1 && !calm) form = Math.min(form, 1 - clamp01((scrollY / innerHeight - 0.12) / 0.6) * 0.95);
    } else form = Math.min(form, 1 - go);

    // Where the pointer is, measured from the face.
    const mx = ((scene.px + 1) / 2) * innerWidth, my = ((1 - scene.py) / 2) * innerHeight;
    const dx = (mx - cx) / unit, dy = (my - cy) / unit, over = scene.moved && Math.abs(dx) < 0.62 && Math.abs(dy) < 0.62;
    const look = scene.moved ? 1 : 0;
    v.yaw += (THREE.MathUtils.clamp(dx * 0.22, -0.24, 0.24) * look + Math.sin(t * 0.45) * (look ? 0.04 : 0.17) - v.yaw) * k(3);
    v.pitch += (THREE.MathUtils.clamp(dy * 0.15, -0.12, 0.12) * look + Math.sin(t * 0.33) * 0.03 - v.pitch) * k(3);
    // Off to one side of the screen we'd see the head at an angle; turn it to meet the viewer.
    const facing = -Math.atan(((cx - innerWidth / 2) * px) / 10);
    v.euler.set(v.pitch, v.yaw + facing, Math.sin(t * 0.27) * 0.012);
    u.uSway.value.makeRotationFromEuler(v.euler);

    const settled = clamp01((form - 0.72) / 0.28);
    const goal = settled < 0.6 ? -0.75 : over ? THREE.MathUtils.clamp(dx, -0.52, 0.6) : still ? 0.16 : 0.2 + Math.sin(t * 0.55) * 0.2;
    if (scene.opening && scene.intro < OPENING) v.cut = -0.6 + 1.25 * ease(clamp01((scene.intro - 2.15) / 1.05));
    else v.cut += (goal - v.cut) * k(over ? 7 : 2.4);

    u.uTime.value = t; u.uForm.value = form; u.uShow.value = settled; u.uFade.value = 1 - settled * 0.94;
    u.uPlane.value = v.cut;
    u.uLight.value.set(THREE.MathUtils.clamp(dx, -1.4, 1.4) * look - 0.3 * (1 - look), THREE.MathUtils.clamp(-dy, -1, 1) * look + 0.4 * (1 - look));
    u.uSize.value = size.height * gl.getPixelRatio() * 0.0125 * ((unit * px) / 3);

    root.current.position.set((cx - innerWidth / 2) * px, -(cy - innerHeight / 2) * px + Math.sin(t * 0.8) * 0.012, 0);
    root.current.scale.setScalar(unit * px);
    pane.current.position.x = v.cut;
    paneMat.uniforms.uAlpha.value = settled * (lite ? 0.45 : 0.6);
    orbit.current.visible = where === 'about';
    orbit.current.userData.t = t; orbit.current.userData.in = settled; orbit.current.userData.wide = box ? clamp01((box.width / box.height - 0.8) / 0.4) : 1;
  });

  return (
    <group ref={root} visible={false}>
      <mesh geometry={geometry} material={face} frustumCulled={false} renderOrder={1} />
      <points geometry={points} material={dust} frustumCulled={false} renderOrder={2} />
      <mesh ref={pane} rotation-y={YAW + Math.PI / 2} material={paneMat} renderOrder={3}><planeGeometry args={[PANE.x, PANE.y]} /></mesh>
      <group ref={orbit}><Orbit still={still} /></group>
    </group>
  );
}

/** What's on his mind: the seven projects, circling the head. */
function Orbit({ still }: { still: boolean }) {
  const all = useEmblems(), ring = useRef<THREE.Group>(null!);
  const items = useMemo(() => projects.map(() => emblemMaterials()), []);
  useFrame(() => {
    const { t = 0, in: shown = 0, wide = 1 } = ring.current.parent!.userData;
    ring.current.children.forEach((g, i) => {
      const a = (i / items.length) * Math.PI * 2 + t * 0.22, R = 0.41 + 0.06 * wide;
      g.position.set(Math.cos(a) * R, -0.07 + Math.sin(a) * 0.29 + Math.sin(t * 0.9 + i * 1.7) * 0.025, -Math.sin(a) * R * 1.15 - 0.06);
      g.scale.setScalar(0.078 * Math.min(1, shown * 1.4) * (still ? 1 : 1 + 0.05 * Math.sin(t + i)));
      const u = items[i].shared;
      u.uTime.value = t; u.uTurn.value.makeRotationY(Math.sin(t * 0.5 + i) * 0.9);
    });
  });
  return (
    <group ref={ring}>
      {all && projects.map((p, i) => {
        const e = all.get(p.slug);
        return <group key={p.slug}>{e && <><mesh geometry={e.chrome} material={items[i].chrome} frustumCulled={false} /><mesh geometry={e.core} material={items[i].core} frustumCulled={false} /></>}</group>;
      })}
    </group>
  );
}
