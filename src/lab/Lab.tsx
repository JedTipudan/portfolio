import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { Experiment } from '../sections/Playground';

type Props = { amount: number; lite: boolean };

/** Pointer on the z=0 plane of the scene, plus presses since the last frame. */
function usePointer() {
  const { gl, viewport } = useThree();
  const p = useRef({ x: 0, y: 0, nx: 0, ny: 0, inside: false, pressed: false });
  useEffect(() => {
    const el = gl.domElement, s = p.current;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      s.nx = ((e.clientX - r.left) / r.width) * 2 - 1; s.ny = 1 - ((e.clientY - r.top) / r.height) * 2;
      s.x = (s.nx * viewport.width) / 2; s.y = (s.ny * viewport.height) / 2; s.inside = true;
    };
    const down = (e: PointerEvent) => { move(e); s.pressed = true; };
    const out = () => { s.inside = false; };
    el.addEventListener('pointermove', move); el.addEventListener('pointerdown', down); el.addEventListener('pointerleave', out);
    return () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerdown', down); el.removeEventListener('pointerleave', out); };
  }, [gl, viewport.width, viewport.height]);
  return p;
}

function Swarm({ amount, lite }: Props) {
  const n = lite ? 5000 : 14000;
  const pointer = usePointer();
  const { size, gl } = useThree();
  const { geometry, material, home, vel } = useMemo(() => {
    const home = new Float32Array(n * 3), vel = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const a = i * 2.399963, y = 1 - (2 * (i + 0.5)) / n, r = Math.sqrt(1 - y * y), q = 1.9 + (i % 5) * 0.09;
      home.set([Math.cos(a) * r * q, y * q, Math.sin(a) * r * q], i * 3);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(home.slice(), 3).setUsage(THREE.DynamicDrawUsage));
    geometry.setAttribute('aSpeed', new THREE.BufferAttribute(new Float32Array(n), 1).setUsage(THREE.DynamicDrawUsage));
    const material = new THREE.ShaderMaterial({
      uniforms: { uSize: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `attribute float aSpeed; varying float vS; uniform float uSize;
        void main(){ vec4 m = modelViewMatrix*vec4(position,1.); vS = clamp(aSpeed*.11,0.,1.); gl_PointSize = uSize*(.8+vS)/-m.z; gl_Position = projectionMatrix*m; }`,
      fragmentShader: `varying float vS;
        void main(){ float a = smoothstep(.5,.1,length(gl_PointCoord-.5)); vec3 c = mix(vec3(.13,.07,.75), vec3(0.,.78,1.), smoothstep(0.,.5,vS)); c = mix(c, vec3(.9,.95,1.), smoothstep(.5,1.,vS)); gl_FragColor = vec4(c, a*(.45+vS*.55)); 
        #include <colorspace_fragment>
        }`,
    });
    return { geometry, material, home, vel };
  }, [n]);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.033), p = pointer.current, t = clock.elapsedTime;
    const pos = geometry.attributes.position.array, speed = geometry.attributes.aSpeed.array;
    const spring = 1.5 + amount * 9, damp = Math.exp(-2.4 * dt), burst = p.pressed; p.pressed = false;
    // Without a pointer, a slow visitor wanders through by itself.
    const tx = p.inside ? p.x : Math.sin(t * 0.5) * 2.6, ty = p.inside ? p.y : Math.sin(t * 0.8) * 1.2;
    const c = Math.cos(t * 0.12), s = Math.sin(t * 0.12);
    for (let i = 0; i < n * 3; i += 3) {
      const hx = home[i] * c + home[i + 2] * s, hz = home[i + 2] * c - home[i] * s;
      const dx = tx - pos[i], dy = ty - pos[i + 1], dz = 0.6 - pos[i + 2], d2 = dx * dx + dy * dy + dz * dz + 0.12;
      const f = burst ? -34 / d2 / dt / 60 : 15 / (d2 * (1 + d2 * 0.5));
      vel[i] = (vel[i] + ((hx - pos[i]) * spring + dx * f - dy * f * 0.7) * dt) * damp;
      vel[i + 1] = (vel[i + 1] + ((home[i + 1] - pos[i + 1]) * spring + dy * f + dx * f * 0.7) * dt) * damp;
      vel[i + 2] = (vel[i + 2] + ((hz - pos[i + 2]) * spring + dz * f) * dt) * damp;
      pos[i] += vel[i] * dt; pos[i + 1] += vel[i + 1] * dt; pos[i + 2] += vel[i + 2] * dt;
      speed[i / 3] = Math.abs(vel[i]) + Math.abs(vel[i + 1]) + Math.abs(vel[i + 2]);
    }
    geometry.attributes.position.needsUpdate = geometry.attributes.aSpeed.needsUpdate = true;
    material.uniforms.uSize.value = size.height * gl.getPixelRatio() * 0.022;
  });
  return <points geometry={geometry} material={material} frustumCulled={false} />;
}

/** Ray-marched drops with a smooth union. One quad, no geometry. */
function Liquid({ amount, lite }: Props) {
  const pointer = usePointer(), { viewport } = useThree();
  const material = useMemo(() => new THREE.ShaderMaterial({
    defines: { STEPS: lite ? 34 : 56 },
    uniforms: { uTime: { value: 0 }, uAspect: { value: 1 }, uBlend: { value: 0.5 }, uP: { value: new THREE.Vector2() } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `
      varying vec2 vUv; uniform float uTime, uAspect, uBlend; uniform vec2 uP;
      float smin(float a, float b, float k){ float h = max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
      float map(vec3 p){
        float k = .08+uBlend*1.25, d = length(p-vec3(uP,.25))-.48;
        for(int i=0;i<6;i++){ float f=float(i), a=uTime*(.22+f*.035)+f*1.9;
          d = smin(d, length(p-vec3(cos(a)*(1.05+f*.13), sin(a*1.27+f)*.82, sin(a*.8)*.6))-(.27+.05*f), k); }
        return d + .012*sin(p.x*7.+uTime)*sin(p.y*7.-uTime*.8);
      }
      vec3 studio(vec3 d){
        float y = d.y+.12*sin(d.x*3.+uTime*.3);
        vec3 c = mix(vec3(.002,.003,.01), vec3(.02,.036,.095), smoothstep(-.5,.9,y));
        c += vec3(.9,.93,1.)*1.5*smoothstep(.2,.1,abs(y-.55));
        c += vec3(.38,.9,.97)*.5*smoothstep(.05,.02,abs(y-.12));
        c += vec3(0.,.78,1.)*pow(max(dot(d,normalize(vec3(-.9,-.1,.35))),0.),5.);
        c += vec3(.22,.1,1.)*1.6*pow(max(dot(d,normalize(vec3(.85,-.5,.2))),0.),3.);
        return c;
      }
      void main(){
        vec2 q = (vUv-.5)*vec2(uAspect,1.)*3.6; vec3 o = vec3(0.,0.,5.), r = normalize(vec3(q,-5.));
        float t = 3., d = 0., near = 1e3;
        for(int i=0;i<STEPS;i++){ d = map(o+r*t); near = min(near,d); if(d<.002||t>8.) break; t += d*.9; }
        vec3 c = vec3(.0016,.002,.004)+vec3(.05,.04,.3)*exp(-near*4.5)*.35;
        if(d<.02){ vec3 p=o+r*t; vec2 e=vec2(.004,0.);
          vec3 n=normalize(vec3(map(p+e.xyy)-map(p-e.xyy),map(p+e.yxy)-map(p-e.yxy),map(p+e.yyx)-map(p-e.yyx)));
          vec3 m=reflect(r,n); float f=pow(1.-max(dot(-r,n),0.),4.);
          c = vec3(studio(normalize(m+n*.05)).r, studio(m).g, studio(normalize(m-n*.06)).b)*(.85+.5*f)+vec3(.38,.9,.97)*f*.25; }
        gl_FragColor = vec4(c,1.);
        #include <colorspace_fragment>
      }`,
  }), [lite]);
  useFrame((_, delta) => {
    const u = material.uniforms, p = pointer.current, k = 1 - Math.exp(-5 * Math.min(delta, 0.05));
    u.uTime.value += Math.min(delta, 0.05);
    u.uAspect.value = viewport.aspect;
    u.uBlend.value += (amount - u.uBlend.value) * k;
    u.uP.value.x += ((p.inside ? p.nx * viewport.aspect * 1.75 : 0) - u.uP.value.x) * k;
    u.uP.value.y += ((p.inside ? p.ny * 1.75 : 0) - u.uP.value.y) * k;
  });
  return <mesh material={material} frustumCulled={false}><planeGeometry args={[2, 2]} /></mesh>;
}

const COLS = 30, ROWS = 16;
const VIOLET = new THREE.Color('#815BFF'), CYAN = new THREE.Color('#00E5FF');

function LightTable({ amount }: Props) {
  const pointer = usePointer();
  const mesh = useRef<THREE.InstancedMesh>(null!), lamp = useRef<THREE.PointLight>(null!), bulb = useRef<THREE.Mesh>(null!);
  const waves = useRef<{ x: number; y: number; t: number }[]>([]);
  const dummy = useMemo(() => new THREE.Object3D(), []), color = useMemo(() => new THREE.Color(), []);
  useFrame(({ clock }, delta) => {
    const p = pointer.current, t = clock.elapsedTime, k = 1 - Math.exp(-7 * Math.min(delta, 0.05));
    const tx = p.inside ? p.x * 1.15 : Math.sin(t * 0.5) * 3, ty = p.inside ? p.y * 1.35 + 0.4 : Math.cos(t * 0.37) * 1.4;
    lamp.current.position.x += (tx - lamp.current.position.x) * k; lamp.current.position.y += (ty - lamp.current.position.y) * k;
    if (p.pressed) { waves.current = [...waves.current.slice(-3), { x: tx, y: ty, t }]; p.pressed = false; }
    color.copy(VIOLET).lerp(CYAN, amount);
    lamp.current.color.copy(color);
    bulb.current.position.copy(lamp.current.position);
    (bulb.current.material as THREE.MeshBasicMaterial).color.copy(color).lerp(new THREE.Color('white'), 0.6);
    for (let i = 0; i < COLS * ROWS; i++) {
      const x = ((i % COLS) - (COLS - 1) / 2) * 0.46, y = (Math.floor(i / COLS) - (ROWS - 1) / 2) * 0.46;
      const d = Math.hypot(x - lamp.current.position.x, y - lamp.current.position.y);
      let z = -0.95 * Math.exp(-d * d * 0.55) + 0.08 * Math.sin(x * 1.3 + t * 0.7) * Math.cos(y * 1.1 - t * 0.5);
      for (const w of waves.current) { const a = t - w.t, q = Math.hypot(x - w.x, y - w.y) - a * 4.2; z += 0.6 * Math.exp(-q * q * 3 - a * 1.3); }
      dummy.position.set(x, y, z - 0.5);
      dummy.rotation.set(0, 0, 0.05 * z);
      dummy.updateMatrix();
      mesh.current.setMatrixAt(i, dummy.matrix);
    }
    mesh.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <group rotation-x={-0.55} position-y={0.5}>
      <ambientLight intensity={0.05} color="#A5F3FC" />
      <pointLight ref={lamp} position={[0, 0, 0.75]} intensity={26} decay={1.9} />
      <mesh ref={bulb}><sphereGeometry args={[0.07, 20, 20]} /><meshBasicMaterial /></mesh>
      <instancedMesh ref={mesh} args={[undefined, undefined, COLS * ROWS]} frustumCulled={false}>
        <boxGeometry args={[0.4, 0.4, 1.2]} />
        <meshStandardMaterial color="#aab4cc" metalness={0.55} roughness={0.32} />
      </instancedMesh>
    </group>
  );
}

const SCENES = { swarm: Swarm, liquid: Liquid, light: LightTable };

export default function Lab({ id, amount, running, still, lite }: Props & { id: Exclude<Experiment, 'type'>; running: boolean; still: boolean }) {
  const Scene = SCENES[id];
  return (
    <Canvas
      aria-hidden="true" flat
      // Reduced motion: frames are drawn only while the visitor is interacting.
      frameloop={!running ? 'never' : still ? 'demand' : 'always'}
      dpr={id === 'liquid' ? [0.6, lite ? 0.8 : 1] : [1, 1.5]}
      camera={{ position: [0, 0, 7], fov: 45 }}
      style={{ touchAction: 'pan-y' }}
    >
      <color attach="background" args={['#050609']} />
      {still && <DrawOnInput key={`${id}${amount}`} />}
      <Scene amount={amount} lite={lite} />
    </Canvas>
  );
}

function DrawOnInput() {
  const { gl, invalidate } = useThree();
  useEffect(() => {
    const el = gl.domElement, draw = () => invalidate();
    draw();
    el.addEventListener('pointermove', draw); el.addEventListener('pointerdown', draw);
    return () => { el.removeEventListener('pointermove', draw); el.removeEventListener('pointerdown', draw); };
  }, [gl, invalidate]);
  return null;
}
