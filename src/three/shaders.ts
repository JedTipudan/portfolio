/** Linear-light versions of the palette, shared by every shader. */
const PALETTE = /* glsl */ `
const vec3 CYAN   = vec3(0.0, 0.783, 1.0);
const vec3 ICE    = vec3(0.376, 0.896, 0.973);
const vec3 VIOLET = vec3(0.219, 0.105, 1.0);
const vec3 SOFT   = vec3(0.904, 0.930, 1.0);
`;

/** Signed distance to the interface pane, in the sculpture's space. Below 0 is "real". */
const PANE = /* glsl */ `
uniform float uPlane;
uniform vec3 uNormal;
float pane(vec3 p) { return dot(p - vec3(uPlane, 0.0, 0.0), uNormal); }
`;

export const sculptVert = /* glsl */ `
uniform mat4 uSway;
uniform float uTime;
attribute float aU;
varying vec3 vP; varying vec3 vN; varying vec3 vView; varying float vU;
void main() {
  // A slow breath runs along the stroke, like ink still moving.
  vec3 pos = position + normal * 0.012 * sin(aU * 46.0 - uTime * 1.6);
  vec4 p = uSway * vec4(pos, 1.0);
  vP = p.xyz; vU = aU;
  vN = normalize(mat3(modelMatrix) * mat3(uSway) * normal);
  vec4 w = modelMatrix * p;
  vView = normalize(w.xyz - cameraPosition);
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

/** Needs uTime declared first. */
const STUDIO = /* glsl */ `
// A small studio, written as math: two softboxes and two coloured flags. No textures to download.
vec3 studio(vec3 d) {
  float warp = 0.10 * sin(d.x * 3.2 + uTime * 0.22) + 0.06 * sin(d.z * 5.0 - uTime * 0.17);
  vec3 c = mix(vec3(0.002, 0.003, 0.010), vec3(0.020, 0.036, 0.095), smoothstep(-0.5, 0.9, d.y));
  float y = d.y + warp;
  // Nothing is lit behind the sculpture; otherwise edges pick up a dotted rim.
  float front = smoothstep(-0.92, -0.45, d.z);
  c += front * SOFT * 1.75 * smoothstep(0.17, 0.11, abs(y - 0.56));
  c += front * ICE * 0.55 * smoothstep(0.045, 0.02, abs(y - 0.16));
  c += front * SOFT * 0.30 * smoothstep(0.05, 0.03, abs(y + 0.34));
  c += CYAN * 0.95 * pow(max(dot(d, normalize(vec3(-0.9, -0.15, 0.35))), 0.0), 5.0);
  c += VIOLET * 1.5 * pow(max(dot(d, normalize(vec3(0.85, -0.45, 0.2))), 0.0), 3.5);
  return c;
}

`;

export const chromeFrag = /* glsl */ `
${PALETTE}${PANE}
uniform float uTime; uniform float uPulse;
${STUDIO}
varying vec3 vP; varying vec3 vN; varying vec3 vView; varying float vU;

void main() {
  float d = pane(vP);
  if (d > 0.0) discard;
  vec3 col;
  if (!gl_FrontFacing && d > -0.8) {
    // Cut open, the stroke is lit from inside.
    col = mix(VIOLET * 0.55, CYAN * 1.6, smoothstep(-0.55, 0.0, d));
  } else {
    vec3 n = normalize(vN), v = normalize(vView);
    vec3 r = reflect(v, n);
    float f = pow(1.0 - max(dot(-v, n), 0.0), 4.0);
    // Slight spread between channels gives the metal its cold rainbow edge.
    col = vec3(studio(normalize(r + n * 0.035)).r, studio(r).g, studio(normalize(r - n * 0.045)).b);
    col = col * (0.82 + 0.5 * f) + ICE * f * 0.12;
    // Keep highlights in range here so edges stay smooth when samples are averaged.
    col = min(col, vec3(1.0));
  }
  if (vU > 1.0) { // the dot of the j: the one part that is always light
    float g = 0.55 + 0.45 * dot(normalize(vN), -normalize(vView));
    col = mix(col, CYAN * 1.5 * g + SOFT * pow(g, 6.0), 0.85);
  }
  col += CYAN * 5.0 * smoothstep(0.045, 0.0, -d);
  col += ICE * uPulse * 1.4 * smoothstep(0.09, 0.0, abs(vU - uPulse * 1.1));
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`;

export const wireFrag = /* glsl */ `
${PALETTE}${PANE}
uniform float uDraw; uniform float uAlpha; uniform float uTime;
varying vec3 vP; varying vec3 vN; varying vec3 vView; varying float vU;
void main() {
  float d = pane(vP);
  if (d < 0.0 || vU > uDraw) discard;
  float facing = 0.35 + 0.65 * max(dot(normalize(vN), -normalize(vView)), 0.0);
  float tip = smoothstep(0.03, 0.0, uDraw - vU) * step(uDraw, 1.09);
  float tick = smoothstep(0.985, 1.0, sin(vU * 40.0 - uTime * 1.3));
  vec3 col = mix(VIOLET * 1.2, ICE, facing) * (0.55 + tick * 1.2) + CYAN * tip * 4.0;
  gl_FragColor = vec4(col, (facing * 0.62 + tip) * uAlpha);
  #include <colorspace_fragment>
}`;

export const paneVert = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

export const paneFrag = /* glsl */ `
${PALETTE}
uniform float uAlpha; uniform vec2 uSize;
varying vec2 vUv;
void main() {
  vec2 p = (vUv - 0.5) * uSize, h = uSize * 0.5;
  vec2 e = h - abs(p);
  float edge = min(e.x, e.y);
  float line = smoothstep(0.022, 0.008, edge);
  float corner = line * step(max(e.x, e.y), 0.55);
  vec2 g = abs(fract(p * 2.0) - 0.5);
  float grid = smoothstep(0.485, 0.497, max(g.x, g.y)) * smoothstep(1.3, 0.0, edge);
  float sheen = 0.035 * (0.5 + 0.5 * sin((p.x + p.y) * 1.3));
  vec3 col = CYAN * (line * 0.55 + corner * 1.8) + ICE * grid * 0.10 + mix(VIOLET, CYAN, vUv.y) * sheen;
  gl_FragColor = vec4(col * uAlpha, 1.0);
  #include <colorspace_fragment>
}`;

export const pointsVert = /* glsl */ `
attribute vec3 aFrom; attribute vec3 aTo; attribute vec4 aSeed;
uniform float uT; uniform float uTime; uniform float uSize; uniform float uDrift; uniform vec2 uPointer; uniform float uAspect;
varying float vGlow; varying vec3 vSeed; varying float vKeep;
void main() {
  float t = clamp(uT * 1.6 - aSeed.x * 0.6, 0.0, 1.0);
  t = t * t * (3.0 - 2.0 * t);
  vec3 p = mix(aFrom, aTo, t);
  float mid = sin(t * 3.14159);
  p += mid * 0.55 * (aSeed.yzw - 0.5);
  p += uDrift * 0.5 * vec3(sin(uTime * 0.21 + aSeed.y * 40.0), sin(uTime * 0.17 + aSeed.z * 40.0), sin(uTime * 0.13 + aSeed.w * 40.0));
  p += 0.006 * vec3(sin(uTime * 1.7 + aSeed.y * 60.0), cos(uTime * 1.5 + aSeed.z * 60.0), 0.0);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vec4 clip = projectionMatrix * mv;
  // Points lean away from the pointer, so the space feels occupied.
  vec2 away = clip.xy / clip.w - uPointer; away.x *= uAspect;
  float push = exp(-dot(away, away) * 16.0);
  clip.xy += normalize(away + 1e-4) * push * 0.05 * clip.w / vec2(uAspect, 1.0);
  vGlow = mid + push * 0.8; vSeed = aSeed.xyz;
  // Loose dust is sparse; every point shows up once there is a shape to build.
  vKeep = mix(1.0, smoothstep(0.88, 0.91, aSeed.x), uDrift);
  gl_PointSize = uSize * (0.55 + aSeed.w * 0.9) / -mv.z;
  gl_Position = clip;
}`;

export const pointsFrag = /* glsl */ `
${PALETTE}
uniform float uAlpha;
varying float vGlow; varying vec3 vSeed; varying float vKeep;
void main() {
  float r = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.12, r);
  vec3 c = mix(ICE, vSeed.y > 0.72 ? VIOLET * 1.8 : CYAN, vSeed.z * 0.8);
  gl_FragColor = vec4(c * (0.8 + vGlow * 1.2), a * uAlpha * vKeep * (0.35 + 0.65 * vSeed.x));
  #include <colorspace_fragment>
}`;

export const skyVert = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.9999, 1.0); }`;

/** Background: a sheet of light falls from the pane, so the room is lit by the interface. */
export const skyFrag = /* glsl */ `
${PALETTE}
uniform float uBeam; uniform float uBeamX; uniform float uTime; uniform float uAspect;
varying vec2 vUv;
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
void main() {
  vec2 p = vec2((vUv.x - 0.5) * uAspect, vUv.y - 0.5);
  vec3 c = mix(vec3(0.0015, 0.0019, 0.0028), vec3(0.0024, 0.0044, 0.0100), smoothstep(-0.5, 0.6, p.y));
  float x = p.x - uBeamX * uAspect * 0.5;
  float haze = 0.55 + 0.45 * noise(vec2(p.x * 2.0 - uTime * 0.04, p.y * 1.5 + uTime * 0.02));
  float side = smoothstep(-0.012, 0.012, x);
  float right = exp(-max(x, 0.0) * 5.5) * side, left = exp(-max(-x, 0.0) * 1.7) * (1.0 - side);
  c += (VIOLET * 0.020 * right + mix(CYAN, VIOLET, 0.35) * 0.024 * left) * haze * uBeam * smoothstep(-0.2, 0.4, p.y);
  c += (hash(gl_FragCoord.xy + fract(uTime)) - 0.5) * 0.0011;
  gl_FragColor = vec4(max(c, 0.0), 1.0);
  #include <colorspace_fragment>
}`;

/** Portrait: a relief sculpted from one photo. */
export const portraitVert = /* glsl */ `
uniform mat4 uSway;
varying vec3 vP; varying vec3 vN; varying vec3 vView; varying vec2 vUv;
void main() {
  vUv = uv;
  vec4 p = uSway * vec4(position, 1.0);
  vP = p.xyz;
  vN = normalize(mat3(modelMatrix) * mat3(uSway) * normal);
  vec4 w = modelMatrix * p;
  vView = normalize(w.xyz - cameraPosition);
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

export const portraitFrag = /* glsl */ `
${PALETTE}${PANE}
uniform sampler2D uMap; uniform float uTime; uniform float uShow; uniform vec2 uLight;
varying vec3 vP; varying vec3 vN; varying vec3 vView; varying vec2 vUv;
void main() {
  vec4 t = texture2D(uMap, vUv);
  if (t.a < 0.03) discard;
  float d = pane(vP), edge = smoothstep(0.010, 0.0, abs(d));
  vec3 n = normalize(vN), v = normalize(vView);
  float rim = pow(1.0 - abs(dot(n, v)), 2.6);
  vec3 col; float a = t.a * t.a; // squared: soft edges look soft in linear light
  if (!gl_FrontFacing) {
    col = mix(VIOLET * 0.25, CYAN * 0.9, smoothstep(-0.25, 0.0, d)); a *= step(d, 0.0);
  } else if (d < 0.0) {
    // The photo itself, lit a little by the pointer and by the room's two colours.
    float key = max(dot(n, normalize(vec3(uLight * 0.9, 0.75))), 0.0);
    col = t.rgb * (0.70 + 0.46 * key);
    col += rim * mix(VIOLET, CYAN * 0.7, smoothstep(0.25, -0.25, n.x)) * (0.06 + t.rgb * 0.5);
    col = min(col, vec3(0.7));
  } else {
    // Engraving: rings of light that follow the relief and swell where the photo is bright.
    float lum = pow(clamp(dot(t.rgb, vec3(0.3, 0.59, 0.11)) * 1.9, 0.0, 1.0), 0.62);
    float f = vP.y * 78.0 + vP.z * 46.0 - uTime * 0.35;
    float w = max(fwidth(f), 1e-4), saw = abs(fract(f) - 0.5) * 2.0;
    float line = smoothstep(1.0 - lum * 0.92 - w * 1.6, 1.0 - lum * 0.92 + w * 0.4, saw);
    col = mix(vec3(0.004, 0.006, 0.016), mix(VIOLET * 1.1, ICE, lum), line * (0.35 + lum * 0.65)) + rim * CYAN * 0.35;
    a *= 0.94;
  }
  col += CYAN * 3.2 * edge;
  gl_FragColor = vec4(col, a * uShow);
  #include <colorspace_fragment>
}`;

export const dustVert = /* glsl */ `
uniform mat4 uSway; uniform sampler2D uMap; uniform float uForm; uniform float uSize; uniform float uTime;
attribute vec4 aSeed;
varying vec3 vC; varying float vA;
void main() {
  vec4 t = texture2D(uMap, uv);
  float k = clamp(uForm * 1.7 - aSeed.w * 0.7, 0.0, 1.0); k = 1.0 - pow(1.0 - k, 3.0);
  vec3 far = (aSeed.xyz - 0.5) * vec3(3.4, 2.4, 2.4);
  float turn = (1.0 - k) * 2.4; far.xz = mat2(cos(turn), -sin(turn), sin(turn), cos(turn)) * far.xz;
  vec3 p = mix(far, (uSway * vec4(position, 1.0)).xyz, k);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vC = mix(CY, t.rgb * 1.5 + 0.02, k); vA = t.a * smoothstep(0.0, 0.12, uForm);
  gl_PointSize = uSize * (0.6 + aSeed.w * 0.7) / -mv.z;
  gl_Position = projectionMatrix * mv;
}`.replace('CY', 'vec3(0.0, 0.783, 1.0)');

export const dustFrag = /* glsl */ `
uniform float uFade; varying vec3 vC; varying float vA;
void main() {
  float a = smoothstep(0.5, 0.2, length(gl_PointCoord - 0.5));
  gl_FragColor = vec4(vC, a * vA * uFade);
  #include <colorspace_fragment>
}`;

/** Project emblems: the same chrome, the same pane, in their own space. */
export const emblemVert = /* glsl */ `
varying vec3 vP; varying vec3 vN; varying vec3 vView;
uniform mat4 uTurn;
void main() {
  vec4 p = uTurn * vec4(position, 1.0);
  vP = p.xyz;
  vN = normalize(mat3(modelMatrix) * mat3(uTurn) * normal);
  vec4 w = modelMatrix * p;
  vView = normalize(w.xyz - cameraPosition);
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

export const emblemFrag = /* glsl */ `
${PALETTE}${PANE}
uniform float uTime; uniform float uCore;
varying vec3 vP; varying vec3 vN; varying vec3 vView;
${STUDIO}
void main() {
  float d = pane(vP);
  if (d > 0.0) discard;
  vec3 n = normalize(vN), v = normalize(vView);
  if (!gl_FrontFacing) n = -n;
  vec3 r = reflect(v, n);
  float f = pow(1.0 - max(dot(-v, n), 0.0), 4.0);
  vec3 col = vec3(studio(normalize(r + n * 0.03)).r, studio(r).g, studio(normalize(r - n * 0.04)).b) * (0.85 + 0.5 * f) + ICE * f * 0.10;
  col = min(col, vec3(1.0));
  float glow = 0.6 + 0.4 * max(dot(-v, n), 0.0);
  col = mix(col, CYAN * 1.25 * glow + SOFT * 0.12, uCore);
  col += CYAN * 4.0 * smoothstep(0.03, 0.0, -d);
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`;

export const edgeVert = /* glsl */ `
uniform mat4 uTurn; varying vec3 vP;
void main() { vec4 p = uTurn * vec4(position, 1.0); vP = p.xyz; gl_Position = projectionMatrix * modelViewMatrix * p; }`;

export const edgeFrag = /* glsl */ `
${PALETTE}${PANE}
varying vec3 vP;
void main() {
  float d = pane(vP);
  if (d < 0.0) discard;
  gl_FragColor = vec4(mix(ICE, VIOLET * 1.6, smoothstep(0.0, 1.8, d)), 0.7);
  #include <colorspace_fragment>
}`;
