export type Formation = 'dust' | 'window' | 'layers' | 'phone' | 'cylinder' | 'spiral' | 'knot' | 'gem' | 'terrain' | 'stream';

type Point = (i: number, n: number, r: () => number) => [number, number, number];

/** Small seeded generator, so every visit gets the same shapes. */
function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Point on the outline of a w×h rectangle, u in 0..1. */
function outline(u: number, w: number, h: number): [number, number] {
  let d = u * 2 * (w + h);
  if (d < w) return [d - w / 2, h / 2];
  if ((d -= w) < h) return [w / 2, h / 2 - d];
  if ((d -= h) < w) return [w / 2 - d, -h / 2];
  return [-w / 2, d - w - h / 2];
}

const TAU = Math.PI * 2;

/** Anchored shapes fit inside a unit of about 2×2, centred on 0. */
const shapes: Record<Formation, Point> = {
  dust: (_i, _n, r) => [(r() - 0.5) * 17, (r() - 0.5) * 9, (r() - 0.5) * 9 - 1],

  // A browser window: frame, title bar, sidebar and lines of content.
  window: (_i, _n, r) => {
    const k = r(), z = (r() - 0.5) * 0.05;
    if (k < 0.42) { const [x, y] = outline(r(), 2.3, 1.6); return [x, y, z + (r() < 0.35 ? -0.35 : 0)]; }
    if (k < 0.52) return [(r() - 0.5) * 2.3, 0.56, z];
    if (k < 0.58) { const a = r() * TAU; return [-1.02 + Math.floor(r() * 3) * 0.13 + Math.cos(a) * 0.035, 0.68 + Math.sin(a) * 0.035, z]; }
    if (k < 0.74) return [-1.05 + r() * 0.42, 0.42 - r() * 1.1, 0.12 + z];
    if (k < 0.88) return [-0.45 + r() * 1.5, 0.42 - r() * 0.5, 0.3 + z];
    const row = Math.floor(r() * 4);
    return [-0.45 + r() * [1.5, 1.2, 1.4, 0.8][row], -0.25 - row * 0.14, 0.12 + z];
  },

  // Stacked slabs with requests travelling between them.
  layers: (_i, _n, r) => {
    if (r() < 0.12) { const c = Math.floor(r() * 5); return [[-0.7, -0.3, 0.1, 0.5, 0.75][c], (r() - 0.5) * 1.5, [0.3, -0.4, 0.5, -0.2, 0.35][c]]; }
    const y = (Math.floor(r() * 4) - 1.5) * 0.5;
    if (r() < 0.5) { const [x, z] = outline(r(), 2, 1.4); return [x, y, z]; }
    return [(r() - 0.5) * 2, y, (r() - 0.5) * 1.4];
  },

  phone: (_i, _n, r) => {
    const k = r();
    if (k < 0.55) { const [x, y] = outline(r(), 1.0, 2.0); return [x, y, (r() < 0.5 ? 0.08 : -0.08)]; }
    if (k < 0.62) return [(r() - 0.5) * 0.3, 0.88, 0.09];
    if (k < 0.9) { const c = Math.floor(r() * 3), q = Math.floor(r() * 4); return [-0.28 + c * 0.28 + (r() - 0.5) * 0.18, 0.55 - q * 0.29 + (r() - 0.5) * 0.18, 0.1]; }
    return [(r() - 0.5) * 0.8, -0.78 + (r() - 0.5) * 0.14, 0.12];
  },

  cylinder: (_i, _n, r) => {
    const a = r() * TAU, tier = Math.floor(r() * 3), base = (tier - 1) * 0.66;
    if (r() < 0.4) { const q = Math.sqrt(r()) * 0.85; return [Math.cos(a) * q, base + 0.25, Math.sin(a) * q]; }
    return [Math.cos(a) * 0.85, base + (r() < 0.5 ? (r() < 0.5 ? -0.25 : 0.25) : (r() - 0.5) * 0.5), Math.sin(a) * 0.85];
  },

  // Golden-angle spiral: the proportion behind the layout.
  spiral: (i, n, r) => {
    const q = Math.sqrt(i / n), a = i * 2.399963;
    return [Math.cos(a) * q * 1.1, Math.sin(a) * q * 1.1, Math.cos(q * 5) * 0.28 + (r() - 0.5) * 0.02];
  },

  knot: (_i, _n, r) => {
    const t = r() * TAU, a = r() * TAU, q = 0.17;
    const s = 0.62 + 0.25 * Math.cos(3 * t);
    const x = s * Math.cos(2 * t), y = s * Math.sin(2 * t), z = 0.3 * Math.sin(3 * t);
    return [(x + Math.cos(a) * q * Math.cos(2 * t)) * 1.1, (y + Math.cos(a) * q * Math.sin(2 * t)) * 1.1, z + Math.sin(a) * q];
  },

  // Icosahedron edges.
  gem: (_i, _n, r) => {
    const [a, b] = EDGES[Math.floor(r() * EDGES.length)], t = r(), j = () => (r() - 0.5) * 0.02;
    return [a[0] + (b[0] - a[0]) * t + j(), a[1] + (b[1] - a[1]) * t + j(), a[2] + (b[2] - a[2]) * t + j()];
  },

  terrain: (i, n) => {
    const cols = Math.ceil(Math.sqrt(n * 2.2)), rows = Math.ceil(n / cols);
    const x = ((i % cols) / cols - 0.5) * 19, z = (Math.floor(i / cols) / rows) * -11 + 3.5;
    return [x, -2.7 + 0.45 * Math.sin(x * 0.7 + z * 0.4) * Math.cos(z * 0.75), z];
  },

  stream: (i, n, r) => {
    const t = i / n, a = t * 30, strand = i % 3, q = 0.28 + 0.1 * strand;
    return [Math.cos(a + strand * 2.1) * q * 1.6 + (r() - 0.5) * 0.05, (t - 0.5) * 13.5, Math.sin(a + strand * 2.1) * q * 1.6];
  },
};

const EDGES = (() => {
  const g = (1 + Math.sqrt(5)) / 2, v: [number, number, number][] = [];
  for (const a of [-1, 1]) for (const b of [-g, g]) v.push([0, a, b], [a, b, 0], [b, 0, a]);
  const s = 1.1 / Math.hypot(1, g), e: [number[], number[]][] = [];
  v.forEach((p, i) => v.slice(i + 1).forEach((q) => {
    if (Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < 2.01) e.push([p.map((c) => c * s), q.map((c) => c * s)]);
  }));
  return e;
})();

const cache = new Map<string, Float32Array>();

export function formation(name: Formation, n: number): Float32Array {
  const key = name + n;
  let out = cache.get(key);
  if (!out) {
    out = new Float32Array(n * 3);
    const r = rng(name.length * 7919 + 11);
    for (let i = 0; i < n; i++) out.set(shapes[name](i, n, r), i * 3);
    cache.set(key, out);
  }
  return out;
}
