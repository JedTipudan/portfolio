import { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Bloom, ChromaticAberration, EffectComposer } from '@react-three/postprocessing';
import { Vector2 } from 'three';
import { scene } from '../lib/scene';
import { ProjectEmblem } from './Emblems';
import { Particles } from './Particles';
import { Portrait } from './Portrait';
import { Sculpture } from './Sculpture';
import type { StageProps } from './stage-utils';

const SPLIT = new Vector2(0.0006, 0.0003);

/** Steps quality down when frames run long, instead of guessing from the device name. */
function Watchdog({ onSlow }: { onSlow: () => void }) {
  const seen = useRef({ frames: 0, time: 0, skip: 8 });
  useFrame((_, delta) => {
    if (delta > 0.25) return; // tab switch, not slowness
    const s = seen.current;
    if (s.skip-- > 0) return; // the first frames compile shaders
    s.frames++; s.time += delta;
    if (s.time < 1) return;
    if (s.time / s.frames > 1 / 38) onSlow();
    s.frames = s.time = 0;
  });
  return null;
}

/** With motion off the stage renders on demand: redraw when the page scrolls or resizes. */
function OnDemand() {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    const draw = () => invalidate();
    scene.invalidate = draw;
    addEventListener('scroll', draw, { passive: true });
    draw();
    return () => { scene.invalidate = () => {}; removeEventListener('scroll', draw); };
  }, [invalidate]);
  return null;
}

export default function Stage({ still, calm, lite, glow, paused, onReady }: StageProps & { glow: boolean; paused: boolean; onReady: () => void }) {
  // 0 glow and full resolution, 1 no glow, 2 lower resolution
  const [step, setStep] = useState(glow ? 0 : 1);
  const max = step === 0 ? 1.75 : lite ? 1.5 : 1.25;
  return (
    <Canvas
      className="stage"
      aria-hidden="true"
      dpr={step < 2 ? [1, max] : 1}
      flat
      frameloop={paused ? 'never' : still ? 'demand' : 'always'}
      camera={{ position: [0, 0, 10], fov: 35, near: 0.1, far: 40 }}
      gl={{ antialias: true, powerPreference: 'high-performance', stencil: false }}
      onCreated={({ gl }) => {
        gl.setClearColor('#050609');
        requestAnimationFrame(onReady);
      }}
    >
      <Sculpture still={still} calm={calm} lite={lite} />
      <Particles still={still} calm={calm} lite={lite} />
      <Portrait still={still} calm={calm} lite={lite} />
      <ProjectEmblem still={still} calm={calm} lite={lite} />
      {step === 0 && (
        <EffectComposer multisampling={4}>
          <Bloom mipmapBlur intensity={0.7} luminanceThreshold={0.72} luminanceSmoothing={0.3} radius={0.72} />
          <ChromaticAberration offset={SPLIT} radialModulation modulationOffset={0.35} />
        </EffectComposer>
      )}
      {still ? <OnDemand /> : step < 2 && <Watchdog onSlow={() => setStep((s) => s + 1)} />}
    </Canvas>
  );
}
