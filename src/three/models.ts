import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { asset } from '../lib/router';

/** Both files were modelled in Blender; see README. */
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);

/** Compressed files store small integers plus a transform. Bake it so shaders see real units. */
function bake(mesh: THREE.Mesh) {
  mesh.updateWorldMatrix(true, false);
  const g = mesh.geometry.clone();
  for (const name of Object.keys(g.attributes)) {
    const a = g.attributes[name], out = new Float32Array(a.count * a.itemSize);
    for (let i = 0; i < a.count; i++) for (let c = 0; c < a.itemSize; c++) out[i * a.itemSize + c] = a.getComponent(i, c);
    g.setAttribute(name, new THREE.BufferAttribute(out, a.itemSize));
  }
  return g.applyMatrix4(mesh.matrixWorld);
}

export async function loadPortrait() {
  const [gltf, map] = await Promise.all([loader.loadAsync(asset('models/bust.glb')), new THREE.TextureLoader().loadAsync(asset('portrait.webp'))]);
  let geometry!: THREE.BufferGeometry;
  gltf.scene.traverse((o) => { if ((o as THREE.Mesh).isMesh) geometry = bake(o as THREE.Mesh); });
  map.colorSpace = THREE.SRGBColorSpace;
  map.flipY = false;
  map.anisotropy = 4;
  return { geometry, map };
}

export type Emblem = { chrome: THREE.BufferGeometry; core: THREE.BufferGeometry; edges: THREE.BufferGeometry };

let emblems: Promise<Map<string, Emblem>> | undefined;
export const loadEmblems = () => emblems ??= loader.loadAsync(asset('models/props.glb')).then((gltf) => {
  const parts = new Map<string, Partial<Emblem>>();
  gltf.scene.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    // A mesh with two materials arrives as a group named after the object.
    const name = (mesh.parent && mesh.parent !== gltf.scene ? mesh.parent.name : mesh.name).replace(/_\d+$/, '');
    const part = (mesh.material as THREE.Material).name.startsWith('core') ? 'core' : 'chrome';
    parts.set(name, { ...parts.get(name), [part]: bake(mesh) });
  });
  for (const p of parts.values()) p.edges = new THREE.EdgesGeometry(p.chrome, 14);
  return parts as Map<string, Emblem>;
});
