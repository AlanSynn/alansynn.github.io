// A small renderer for one workbench: wood, paint, leather and brass under a window.
//
// Everything is in millimetres. Two lights throw soft shadows: the window, and a wide pale sky in
// front of the table that darkens the places where parts lie close together.

import type { Mesh } from './shapes';

export type Matrix = Float32Array;
export type Vec = [number, number, number];
export interface Item {
  mesh: Solid;
  at: Matrix;
  kind: number;
  tint: Vec;
  gloss?: number; // roughness
}
export interface Solid {
  vao: WebGLVertexArrayObject;
  count: number;
  buffer: WebGLBuffer;
  type: number;
}
/** A camera that always looks straight ahead through a window standing at the board, so the board is drawn to scale. */
export interface View {
  eye: Vec;
  middle: [number, number];
  width: number;
  height: number;
}

export const STAINED = 0,
  BARE = 1,
  METAL = 2,
  LEATHER = 3,
  INK = 4,
  BOARD = 5,
  TABLE = 6,
  WALL = 7,
  BRAND = 8,
  DUST = 9;

/** What a stamp covers, in millimetres. A picture holds five of them, one above the other. */
export const STAMP = [190, 14];

const multiply = (a: Matrix, b: Matrix) => {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++)
    for (let r = 0; r < 4; r++)
      o[c * 4 + r] =
        a[r] * b[c * 4] +
        a[r + 4] * b[c * 4 + 1] +
        a[r + 8] * b[c * 4 + 2] +
        a[r + 12] * b[c * 4 + 3];
  return o;
};
export { multiply };
export const place = (x: number, y: number, z = 0, angle = 0, size = 1): Matrix => {
  const c = Math.cos(angle) * size,
    s = Math.sin(angle) * size;
  return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, size, 0, x, y, z, 1]);
};
const unit = (v: number[]): Vec => {
  const l = Math.hypot(...v);
  return v.map((x) => x / l) as Vec;
};
const cross = (a: number[], b: number[]) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const dot = (a: number[], b: number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
function lookAt(eye: number[], look: number[]): Matrix {
  const z = unit(eye.map((v, i) => v - look[i])),
    x = unit(cross([0, 1, 0], z)),
    y = cross(z, x);
  return new Float32Array([
    x[0],
    y[0],
    z[0],
    0,
    x[1],
    y[1],
    z[1],
    0,
    x[2],
    y[2],
    z[2],
    0,
    -dot(x, eye),
    -dot(y, eye),
    -dot(z, eye),
    1,
  ]);
}
const box = (w: number, h: number, near: number, far: number): Matrix =>
  new Float32Array([
    1 / w,
    0,
    0,
    0,
    0,
    1 / h,
    0,
    0,
    0,
    0,
    -2 / (far - near),
    0,
    0,
    0,
    -(far + near) / (far - near),
    1,
  ]);
export function camera({ eye: [x, y, z], middle: [mx, my], width, height }: View): Matrix {
  const near = z - 420,
    far = z + 700;
  return multiply(
    new Float32Array([
      (2 * z) / width,
      0,
      0,
      0,
      0,
      (2 * z) / height,
      0,
      0,
      (2 * (mx - x)) / width,
      (2 * (my - y)) / height,
      (far + near) / (near - far),
      -1,
      0,
      0,
      (2 * far * near) / (near - far),
      0,
    ]),
    new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, -x, -y, -z, 1]),
  );
}

const VERTEX = `#version 300 es
layout(location=0) in vec3 position; layout(location=1) in vec3 normal; layout(location=2) in vec4 extra;
uniform mat4 at, view, sun, sky; out vec3 wp, lp, wn, ln; out vec4 inSun, inSky, ex;
void main() {
  vec4 w = at * vec4(position, 1.0);
  wp = w.xyz; lp = position; wn = mat3(at) * normal; ln = normal; ex = extra;
  inSun = sun * vec4(w.xyz + normalize(wn) * 0.35, 1.0); inSky = sky * vec4(w.xyz + normalize(wn) * 0.5, 1.0);
  gl_Position = view * w;
}`;
const DEPTH = `#version 300 es
layout(location=0) in vec3 position; uniform mat4 at, view; void main() { gl_Position = view * at * vec4(position, 1.0); }`;
const NOTHING = `#version 300 es
precision mediump float; void main() {}`;

const FRAGMENT = `#version 300 es
precision highp float; precision highp sampler2DShadow;
in vec3 wp, lp, wn, ln; in vec4 inSun, inSky, ex; out vec4 color;
uniform vec3 eye, tint, sunward, skyward, ground; uniform vec2 stretch, centre; uniform float gloss; uniform int kind;
uniform sampler2DShadow sunMap, skyMap; uniform sampler2D sunDepth, label;

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.0), f.x), f.y); }
float fbm(vec2 p) { return noise(p) * 0.5 + noise(p * 2.03 + 7.1) * 0.27 + noise(p * 4.1 + 3.7) * 0.15 + noise(p * 8.3) * 0.08; }

// The room, as a shiny thing would see it: a tall window on the left with a bar across, a pale wall behind the camera, a warm table below
vec3 room(vec3 d, float rough) {
  float soft = 0.03 + rough * 0.75;
  vec3 c = mix(vec3(0.60, 0.44, 0.30), vec3(0.66, 0.68, 0.71), smoothstep(-0.35 - rough, 0.35 + rough, d.y));
  c = mix(c, vec3(0.36, 0.38, 0.42), smoothstep(0.2, -0.9, d.z) * 0.5);
  vec2 w = vec2(atan(d.x, d.z) + 0.78, d.y - 0.42);
  float pane = smoothstep(soft, -soft, abs(w.x) - 0.30) * smoothstep(soft, -soft, abs(w.y) - 0.34);
  pane *= 1.0 - 0.85 * (1.0 - smoothstep(0.012, 0.03 + soft, abs(w.x))) * (1.0 - rough) - 0.85 * (1.0 - smoothstep(0.012, 0.03 + soft, abs(w.y - 0.04))) * (1.0 - rough);
  float strip = smoothstep(soft, -soft, abs(atan(d.x, d.z) - 1.25) - 0.10) * smoothstep(soft, -soft, abs(d.y - 0.2) - 0.55);
  return c * 0.85 + vec3(1.0, 0.97, 0.92) * pane * mix(5.0, 1.6, rough) + vec3(0.8, 0.9, 1.0) * strip * mix(1.3, 0.3, rough);
}

float turnBy() { return 6.2832 * fract(52.9829 * fract(dot(gl_FragCoord.xy, vec2(0.06711, 0.00584)))); }
vec2 disk(int i, int n, float turn) { float a = float(i) * 2.39996 + turn; return sqrt((float(i) + 0.5) / float(n)) * vec2(cos(a), sin(a)); }
float sunShade(float turn, bool far) {
  vec3 p = inSun.xyz * 0.5 + 0.5; if (p.x < 0.0 || p.x > 1.0 || p.y < 0.0 || p.y > 1.0) return 1.0;
  float gap = 0.0, n = 0.0;                      // the further the thing in the way, the softer its edge
  for (int i = 0; i < 10; i++) { float d = texture(sunDepth, p.xy + disk(i, 10, turn) * stretch * 0.022).r; if (d < p.z - 0.0004) { gap += p.z - d; n++; } }
  if (n < 0.5) return 1.0;
  float wide = clamp(gap / n * 0.20, 0.0010, 0.024), lit = 0.0; int taps = far ? 32 : 16;
  for (int i = 0; i < taps; i++) lit += texture(sunMap, vec3(p.xy + disk(i, taps, turn) * stretch * wide, p.z - 0.0006 - wide * 0.018));
  return lit / float(taps);
}
float skyShade(float turn, bool far) {
  vec3 p = inSky.xyz * 0.5 + 0.5; if (p.x < 0.0 || p.x > 1.0 || p.y < 0.0 || p.y > 1.0) return 1.0;
  float lit = 0.0; int taps = far ? 24 : 16;
  for (int i = 0; i < taps; i++) { float k = float(i) / float(taps); lit += texture(skyMap, vec3(p.xy + disk(i, taps, turn) * stretch * 0.032, p.z - 0.0008 - 0.0016 * k)); }
  return lit / float(taps);
}
float spread(float a, float nh) { float a2 = a * a, d = nh * nh * (a2 - 1.0) + 1.0; return a2 / (3.1416 * d * d); }
float mask(float a, float nv, float nl) { float k = (a + 1.0) * (a + 1.0) / 8.0; return 0.25 / ((nv * (1.0 - k) + k) * (nl * (1.0 - k) + k)); }

// Wood: rings through a log, seen where the part was cut from it. x runs across the grain and y along it
float fibre(vec3 p) { return noise(vec2(p.x * 2.6 + p.z * 1.7, p.y * 0.11)) * 0.6 + noise(vec2(p.x * 7.0 + p.z * 5.0, p.y * 0.35 + 9.0)) * 0.4; }
float rings(vec3 p, float size) {
  vec2 c = p.xz + vec2(fbm(p.yx * vec2(0.018, 0.03)) * 22.0, fbm(p.yz * 0.02 + 5.0) * 16.0) + vec2(31.0, 46.0);
  float r = length(c) / size, f = fract(r); return smoothstep(0.0, 0.72, f) * smoothstep(1.0, 0.86, f);
}
vec3 neutral(vec3 c) {                           // keeps a colour's own colour until it is very bright
  float x = min(c.r, min(c.g, c.b)), o = x < 0.08 ? x - 6.25 * x * x : 0.04; c -= o;
  float peak = max(c.r, max(c.g, c.b)); if (peak < 0.76) return c;
  float d = 0.24, n = 1.0 - d * d / (peak + d - 0.76); c *= n / peak; float g = 1.0 - 1.0 / (0.15 * (peak - n) + 1.0); return mix(c, vec3(n), g);
}
void main() {
  vec3 n = normalize(wn), v = normalize(eye - wp), base = tint, f0 = vec3(0.04); if (!gl_FrontFacing && kind != ${BOARD}) n = dot(n, v) < 0.0 ? -n : n;
  float rough = gloss, cavity = 1.0, metal = 0.0, turn = turnBy(); bool far = kind == ${WALL} || kind == ${TABLE};
  if (kind == ${STAINED} || kind == ${BARE}) {
    float g = fibre(lp), ring = rings(lp, 5.2), deep = kind == ${STAINED} ? 1.0 : 0.42;
    float pore = smoothstep(0.80, 0.95, noise(vec2(lp.x * 3.4 + lp.z * 2.0, lp.y * 0.42 + 3.0)));
    base *= mix(1.0, 0.70 + 0.30 * g, 0.55 * deep) * mix(1.0, 0.80 + 0.24 * ring, 0.62 * deep) * (1.0 - pore * 0.22 * deep);
    base = mix(base, base * vec3(0.88, 0.70, 0.60), (1.0 - ring) * 0.35 * deep);
    n = normalize(n + vec3(g - 0.5, 0.0, 0.0) * 0.07); rough += (g - 0.5) * 0.12 + pore * 0.1;
  } else if (kind == ${METAL}) {
    metal = 1.0; f0 = tint; base = vec3(0.0);
  } else if (kind == ${LEATHER}) {
    vec2 p = lp.xy * 2.2; float a = noise(p), e = 0.12, dx = noise(p + vec2(e, 0)) - a, dy = noise(p + vec2(0, e)) - a;
    n = normalize(n - vec3(dx, dy, 0.0) * 0.9); base *= 0.86 + 0.2 * a;
  } else if (kind == ${BOARD}) {
    // extra: how far along its piece, how long the piece is, how much of it is painted, and which stamp it carries
    float side = abs(ln.z); vec2 p = vec2(ex.x, lp.y);
    if (side > 0.5) {                            // painted face, with what is stamped into it
      float roll = noise(p * vec2(0.9, 2.4)) * 0.5 + noise(p * 5.0) * 0.5; base *= 0.95 + 0.07 * roll; n = normalize(n + vec3(0.0, (roll - 0.5) * 0.05, 0.0));
      float grain = fibre(vec3(p.y, p.x, 0.0)); base *= 0.965 + 0.06 * grain;
      vec3 raw = vec3(0.83, 0.63, 0.40) * (0.80 + 0.26 * fibre(vec3(p.y * 0.8, p.x, 3.0))) * (0.92 + 0.12 * rings(vec3(p.y * 0.5, p.x * 0.4, 8.0), 6.0));
      float join = p.x > ex.y * 0.5 ? p.x - ex.y : p.x, knob = length(vec2(join - 5.0, p.y - 19.0)) - 6.2, seam = min(join, knob);
      base = mix(raw, base, ex.z);
      vec2 at_ = vec2((p.x - 22.0) / ${STAMP[0]}.0, 1.0 - (p.y - 8.5) / ${STAMP[1]}.0);
      vec2 in_ = clamp(at_, vec2(0.002, 0.04), vec2(0.998, 0.96)); float cut = texture(label, vec2(in_.x, (in_.y + ex.w) / 5.0)).r * step(ex.w, 4.0) * float(in_ == at_);
      base = mix(base, mix(raw * 0.25, vec3(0.90, 0.75, 0.54), ex.z), cut);
      // A hole to pull it by, and the joint with the next piece
      vec2 q = vec2(p.x - ex.y + 34.0, p.y - 20.0); float hole = length(vec2(max(abs(q.x) - 11.0, 0.0), q.y)) - 6.6, w = fwidth(hole);
      float within = smoothstep(w, -w, hole), under = length(vec2(max(abs(q.x + 1.6) - 11.0, 0.0), q.y + 2.6)) - 6.6;
      base = mix(base, mix(vec3(0.62, 0.44, 0.27), vec3(0.10, 0.09, 0.09), smoothstep(0.2, -0.6, under)), within); cavity *= mix(1.0, 0.55, within);
      base *= 1.0 - 0.75 * smoothstep(0.55, 0.1, abs(seam)) * step(p.y, 60.0 + lp.y); base += 0.05 * smoothstep(0.5, 0.0, abs(seam - 0.8)) * ex.z;
      if (ex.z < 0.5) { float tick = min(fract(p.x / 10.0), 1.0 - fract(p.x / 10.0)) * 10.0; base *= 1.0 - 0.5 * smoothstep(0.35, 0.05, tick) * step(p.y, 13.0); }
    } else {                                     // the cut edge: thirteen thin layers, turned a quarter each time
      float layer = (lp.z / 18.0 + 0.5) * 13.0, odd = step(0.5, fract(layer * 0.5)), seam = smoothstep(0.10, 0.0, min(fract(layer), 1.0 - fract(layer)));
      vec3 ply = mix(vec3(0.90, 0.72, 0.48), vec3(0.68, 0.46, 0.26), odd) * (1.0 - seam * 0.3);
      base = mix(vec3(0.76, 0.565, 0.355), ply, clamp(1.6 - fwidth(layer) * 2.4, 0.0, 1.0)) * (0.84 + 0.26 * noise(vec2(ex.x * mix(0.7, 5.0, odd), lp.z * 6.0))); rough = 0.78;
    }
  } else if (kind == ${TABLE}) {
    float plank = floor(wp.z / 92.0 + 0.36), across = fract(wp.z / 92.0 + 0.36) * 92.0;
    vec3 p = vec3(across + plank * 37.0, wp.x * 0.7 + plank * 310.0, plank * 13.0);
    float g = fibre(p * vec3(0.8, 0.6, 1.0)), ring = rings(p * vec3(0.7, 0.55, 1.0), 8.5);
    base *= (0.84 + 0.22 * g) * mix(0.94, 1.03, ring) * (0.95 + 0.10 * hash(vec2(plank, 4.0))) * (1.0 - 0.10 * smoothstep(0.78, 0.95, noise(vec2(wp.x * 0.35, wp.z * 3.0))));
    float gap = min(across, 92.0 - across); base *= mix(0.38, 1.0, smoothstep(0.1, 0.9, gap)); rough += (g - 0.5) * 0.12;
  } else if (kind == ${WALL}) { float s = fbm(wp.xy * 0.05); base *= 0.98 + 0.035 * s + 0.02 * noise(wp.xy * 1.4); }
  float alpha = 1.0; if (kind == ${BRAND}) alpha = texture(label, ex.xy).r * 0.86;

  float nv = max(dot(n, v), 0.02), a = max(rough * rough, 0.02), sun = sunShade(turn, far), sky = skyShade(turn, far);
  vec3 l = sunward, h = normalize(l + v); float nl = clamp(dot(n, l), 0.0, 1.0), nh = max(dot(n, h), 0.0), vh = max(dot(v, h), 0.0), as = min(1.0, a + 0.05);
  vec3 fr = f0 + (1.0 - f0) * pow(1.0 - vh, 5.0), key = vec3(1.0, 0.945, 0.86) * 2.35;
  vec3 light = (base / 3.1416 * 1.0 + fr * min(spread(as, nh), 30.0) * mask(as, nv, nl)) * key * nl * sun * 1.35;
  float up = n.y * 0.5 + 0.5, open = mix(0.30, 1.0, sky);
  vec3 around = mix(ground * 0.52, vec3(0.80, 0.84, 0.92), up) * 0.40 + vec3(0.92, 0.92, 0.90) * clamp(dot(n, skyward), 0.0, 1.0) * 0.36;
  light += base * around * open; light *= cavity;
  vec3 fe = f0 + (max(vec3(1.0 - rough), f0) - f0) * pow(1.0 - nv, 5.0), m = reflect(-v, n);
  if (metal > 0.5) {                             // turned on a lathe: fine rings spread each reflection away from the middle
    vec3 out_ = vec3(normalize(wp.xy - centre + 1e-4), 0.0) * smoothstep(0.6, 0.95, abs(n.z)), seen = vec3(0.0); float ridge = (noise(vec2(length(lp.xy) * 7.0, 1.0)) - 0.5) * 0.10;
    for (int i = 0; i < 5; i++) seen += room(reflect(-v, normalize(n + out_ * (float(i - 2) * 0.17 + ridge))), rough);
    light += fe * seen / 5.0 * mix(0.40, 1.08, sky) * mix(0.72, 1.0, sun);
  } else light += fe * room(m, rough) * open * 0.8;
  color = vec4(pow(neutral(light), vec3(1.0 / 2.2)), alpha);
}`;

export class Bench {
  readonly gl: WebGL2RenderingContext;
  private main: Program;
  private shade: Program;
  private maps: {
    size: number;
    frame: WebGLFramebuffer;
    depth: WebGLTexture;
    compare: WebGLSampler;
    plain: WebGLSampler;
  }[];
  private stamp: WebGLTexture;
  sunward = unit([-0.52, 0.66, 0.6]);
  skyward = unit([0.1, 0.42, 0.9]);
  focus: Vec = [0, 150, 0];
  reach: [number, number] = [520, 300]; // the part of the bench that gets shadows, half its width and height
  ground: Vec = [0.86, 0.68, 0.48];

  constructor(readonly canvas: HTMLCanvasElement) {
    const gl = canvas.getContext('webgl2', {
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    if (!gl) throw new Error('WebGL2 is not available');
    this.gl = gl;
    this.main = new Program(gl, VERTEX, FRAGMENT);
    this.shade = new Program(gl, DEPTH, NOTHING);
    this.maps = [2048, 1024].map((size) => {
      const depth = gl.createTexture()!,
        frame = gl.createFramebuffer()!;
      gl.bindTexture(gl.TEXTURE_2D, depth);
      gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, size, size);
      gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depth, 0);
      const compare = gl.createSampler()!,
        plain = gl.createSampler()!;
      for (const s of [compare, plain])
        for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
          gl.samplerParameteri(s, w, gl.CLAMP_TO_EDGE);
      gl.samplerParameteri(compare, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
      for (const f of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) {
        gl.samplerParameteri(compare, f, gl.LINEAR);
        gl.samplerParameteri(plain, f, gl.NEAREST);
      }
      return { size, frame, depth, compare, plain };
    });
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    this.stamp = gl.createTexture()!;
    this.label(Object.assign(document.createElement('canvas'), { width: 1, height: 1 }));
    gl.enable(gl.DEPTH_TEST);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  }
  solid({ data, index }: Mesh): Solid {
    const { gl } = this,
      vao = gl.createVertexArray()!,
      buffer = gl.createBuffer()!,
      big = data.length / 6 > 65535;
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(
      gl.ELEMENT_ARRAY_BUFFER,
      big ? new Uint32Array(index) : new Uint16Array(index),
      gl.STATIC_DRAW,
    );
    gl.bindVertexArray(null);
    return { vao, buffer, count: index.length, type: big ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT };
  }
  /** A strip that is laid again every frame: ten numbers a corner, the last four for what is painted on it. */
  ribbon(columns: number, rows: [number, number][]): Solid {
    const { gl } = this,
      vao = gl.createVertexArray()!,
      buffer = gl.createBuffer()!,
      index: number[] = [],
      n = rows.flat().length;
    for (let c = 0; c < columns - 1; c++)
      for (let k = 0; k < rows.length; k++) {
        const a = c * n + k * 2;
        index.push(a, a + n, a + 1, a + 1, a + n, a + n + 1);
      }
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    [3, 3, 4].forEach((size, i) => {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, size, gl.FLOAT, false, 40, [0, 12, 24][i]);
    });
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(index), gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    return { vao, buffer, count: index.length, type: gl.UNSIGNED_INT };
  }
  lay(strip: Solid, data: Float32Array) {
    const { gl } = this;
    gl.bindBuffer(gl.ARRAY_BUFFER, strip.buffer);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
  }
  label(picture: HTMLCanvasElement) {
    const { gl } = this;
    gl.bindTexture(gl.TEXTURE_2D, this.stamp);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, picture);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }
  /** Change a solid that is already there. */
  recut(solid: Solid, { data }: Mesh) {
    const { gl } = this;
    gl.bindBuffer(gl.ARRAY_BUFFER, solid.buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.DYNAMIC_DRAW);
  }
  draw(view: View, items: Item[]) {
    const { gl, main, shade, focus, reach } = this;
    const lights = [this.sunward, this.skyward].map((d) =>
      multiply(
        box(reach[0], reach[1], 100, 1300),
        lookAt(
          focus.map((v, k) => v + d[k] * 700),
          focus,
        ),
      ),
    );
    gl.useProgram(shade.id);
    gl.enable(gl.POLYGON_OFFSET_FILL);
    gl.polygonOffset(1.5, 2);
    this.maps.forEach((map, i) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, map.frame);
      gl.viewport(0, 0, map.size, map.size);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.uniformMatrix4fv(shade.at('view'), false, lights[i]);
      for (const item of items)
        if (![WALL, TABLE, BRAND].includes(item.kind)) this.put(shade, item);
    });
    gl.disable(gl.POLYGON_OFFSET_FILL);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.clearColor(0.9, 0.88, 0.84, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(main.id);
    [
      [this.maps[0].depth, this.maps[0].compare, 'sunMap'],
      [this.maps[1].depth, this.maps[1].compare, 'skyMap'],
      [this.maps[0].depth, this.maps[0].plain, 'sunDepth'],
      [this.stamp, null, 'label'],
    ].forEach(([texture, sampler, name], unitAt) => {
      gl.activeTexture(gl.TEXTURE0 + unitAt);
      gl.bindTexture(gl.TEXTURE_2D, texture as WebGLTexture);
      gl.bindSampler(unitAt, sampler as WebGLSampler | null);
      gl.uniform1i(main.at(name as string), unitAt);
    });
    gl.uniformMatrix4fv(main.at('view'), false, camera(view));
    gl.uniformMatrix4fv(main.at('sun'), false, lights[0]);
    gl.uniformMatrix4fv(main.at('sky'), false, lights[1]);
    gl.uniform3fv(main.at('eye'), view.eye);
    gl.uniform3fv(main.at('sunward'), this.sunward);
    gl.uniform3fv(main.at('skyward'), this.skyward);
    gl.uniform3fv(main.at('ground'), this.ground);
    gl.uniform2f(main.at('stretch'), reach[1] / reach[0], 1);
    for (const item of items) {
      gl.uniform1i(main.at('kind'), item.kind);
      gl.uniform3fv(main.at('tint'), item.tint);
      gl.uniform1f(main.at('gloss'), item.gloss ?? 0.5);
      gl.uniform2f(main.at('centre'), item.at[12], item.at[13]);
      (item.kind === BRAND ? gl.enable : gl.disable).call(gl, gl.BLEND);
      this.put(main, item);
    }
    gl.activeTexture(gl.TEXTURE0);
  }
  private put(program: Program, { mesh, at }: Item) {
    const { gl } = this;
    gl.uniformMatrix4fv(program.at('at'), false, at);
    gl.bindVertexArray(mesh.vao);
    gl.drawElements(gl.TRIANGLES, mesh.count, mesh.type, 0);
  }
}

class Program {
  readonly id: WebGLProgram;
  private found = new Map<string, WebGLUniformLocation | null>();
  constructor(
    private gl: WebGL2RenderingContext,
    vertex: string,
    fragment: string,
  ) {
    this.id = gl.createProgram()!;
    for (const [type, source] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
        throw new Error(gl.getShaderInfoLog(shader) ?? 'shader');
      gl.attachShader(this.id, shader);
    }
    gl.linkProgram(this.id);
    if (!gl.getProgramParameter(this.id, gl.LINK_STATUS))
      throw new Error(gl.getProgramInfoLog(this.id) ?? 'program');
  }
  at(name: string) {
    if (!this.found.has(name)) this.found.set(name, this.gl.getUniformLocation(this.id, name));
    return this.found.get(name)!;
  }
}
