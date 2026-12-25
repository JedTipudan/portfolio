/**
 * "jed" written as one continuous stroke. Single source for the 3D sculpture,
 * the hero poster, the nav mark and the favicon.
 * [x, y, z]: read x/y as handwriting; z keeps crossings apart in 3D.
 */
export const STROKE: [number, number, number][] = [
  [-3.0, 0.28, 0.1], [-2.55, 0.78, 0.2], [-2.2, 1.12, 0.25], [-2.12, 0.5, 0.25],
  [-2.14, -0.4, 0.2], [-2.24, -1.05, 0.05], [-2.6, -1.42, -0.2], [-2.95, -1.12, -0.35],
  [-2.7, -0.62, -0.35], [-2.05, -0.2, -0.3], [-1.4, 0.14, -0.15], [-0.8, 0.52, 0.1],
  [-0.42, 0.92, 0.25], [-0.66, 1.2, 0.3], [-1.06, 0.92, 0.2], [-1.12, 0.38, 0],
  [-0.78, 0.0, -0.2], [-0.24, 0.08, -0.3], [0.28, 0.5, -0.34], [0.78, 1.04, -0.32],
  [1.18, 1.12, -0.16], [1.24, 1.1, 0.12], [0.88, 1.1, 0.34], [0.44, 0.74, 0.36], [0.44, 0.22, 0.24],
  [0.84, -0.04, 0], [1.3, 0.34, -0.26], [1.62, 1.2, -0.42], [1.74, 2.0, -0.28],
  [1.56, 2.36, 0], [1.38, 1.98, 0.28], [1.44, 1.0, 0.5], [1.64, 0.2, 0.36],
  [2.08, 0.0, 0.12], [2.62, 0.4, -0.05], [3.0, 0.72, -0.1],
];
export const DOT: [number, number, number] = [-2.08, 1.92, 0.25];

/** Visible bounds including tube thickness, in stroke units. */
export const BOUNDS = { x: -3.25, y: -1.7, w: 6.5, h: 4.35 };

/** Smooth SVG path (y down) through the stroke: Catmull-Rom converted to cubic Béziers. */
export const SCRIPT_PATH = (() => {
  const p = STROKE.map(([x, y]) => [x, -y]);
  const f = (n: number) => +n.toFixed(3);
  let d = `M${f(p[0][0])} ${f(p[0][1])}`;
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i - 1] ?? p[i], b = p[i], c = p[i + 1], e = p[i + 2] ?? c;
    d += `C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`;
  }
  return d;
})();
export const VIEWBOX = `${BOUNDS.x} ${-(BOUNDS.y + BOUNDS.h)} ${BOUNDS.w} ${BOUNDS.h}`;
