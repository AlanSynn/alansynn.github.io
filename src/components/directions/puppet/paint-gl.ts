// Draws every leg of yarn as its own twisted, lit strand. The wall is left clear, so the page's
// own headline stays underneath and the sock's shadow falls across it.
import { COUNT, SHEET, STRANDS, STRIDE } from './sock';
import { button, tangle, type Scene, type View } from './look';

const COMMON = `#version 300 es
precision highp float;
precision highp int;
uniform vec4 u_eye;    // camera x, height, distance, pixels per unit
uniform vec4 u_frame;  // width, height, screen x and y of the camera axis
uniform vec3 u_lx, u_ly, u_lz;
uniform vec4 u_lc;     // centre of the lit region and half its size
uniform float u_flat;  // 1 while drawing the shadow map
vec3 fromLight(vec3 p) {
  vec3 d = p - u_lc.xyz;
  return vec3(dot(d, u_lx), dot(d, u_ly), dot(d, u_lz)) / u_lc.w;
}
vec4 project(vec3 p) {
  if (u_flat > 0.5) {
    vec3 q = fromLight(p);
    return vec4(q.xy, -q.z, 1.0);
  }
  float w = u_eye.z - p.z;
  vec2 px = (p.xy - u_eye.xy) * u_eye.w * u_eye.z;
  vec2 axis = vec2(u_frame.z, u_frame.y - u_frame.w);
  float n = 5.0, f = 18.0;
  return vec4(2.0 * (axis * w + px) / u_frame.xy - w, (w * (f + n) - 2.0 * f * n) / (f - n), w);
}
float hash(float n) { return fract(sin(n * 127.1 + 311.7) * 43758.5453); }
`;

const LIGHT = `
uniform highp sampler2D u_depth;
uniform float u_texel;
out vec4 o_colour;
float grain(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
vec2 disc(int i, float n, float turn) {
  float r = sqrt((float(i) + 0.5) / n), a = float(i) * 2.399963 + turn;
  return r * vec2(cos(a), sin(a));
}
// Shadows sharpen where cloth touches a surface and spread with distance.
float lightAt(vec3 p, float bias, float spread) {
  vec3 q = fromLight(p);
  vec2 uv = q.xy * 0.5 + 0.5;
  float z = -q.z * 0.5 + 0.5 - bias;
  float turn = grain(gl_FragCoord.xy) * 6.2832;
  float near = 0.0, hits = 0.0;
  for (int i = 0; i < 8; i++) {
    float d = texture(u_depth, uv + disc(i, 8.0, turn) * spread).r;
    if (d < z) { near += d; hits += 1.0; }
  }
  if (hits < 0.5) return 1.0;
  float size = clamp((z - near / hits) * 0.24, u_texel * 1.6, spread);
  float open = 0.0;
  for (int i = 0; i < 16; i++) open += step(z, texture(u_depth, uv + disc(i, 16.0, turn) * size).r);
  return open / 16.0;
}
vec3 screen(vec3 c) {
  c = max(c, 0.0);
  c = c * (1.0 + c * 0.12) / (1.0 + c * 0.16);
  return mix(12.92 * c, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  vec4 h = fract(sin(vec4(dot(i, vec2(127.1, 311.7)), dot(i + vec2(1, 0), vec2(127.1, 311.7)),
    dot(i + vec2(0, 1), vec2(127.1, 311.7)), dot(i + vec2(1, 1), vec2(127.1, 311.7)))) * 43758.5453);
  return mix(mix(h.x, h.y, f.x), mix(h.z, h.w, f.x), f.y);
}
`;

const WOOL = `
in vec3 v_at, v_normal, v_along;
in vec3 v_tint;
in vec4 v_yarn;  // along, around, height above the cloth, random
in float v_form; // how far the cloth itself faces the light
uniform vec3 u_warm, u_sky, u_floor;
void main() {
  if (u_flat > 0.5) { o_colour = vec4(1.0); return; }
  vec3 t = normalize(v_along), n = normalize(v_normal);
  // Three plies wind around each strand; each ply is a bundle of fine fibres.
  float turns = v_yarn.y * 0.4775 + v_yarn.x * 2.9 + v_yarn.w;
  float wide = fwidth(turns);
  float ply = fract(turns) * 2.0 - 1.0;
  float clear = 1.0 - smoothstep(0.35, 0.95, wide);
  vec3 round = normalize(cross(t, n));
  vec3 lean = normalize(round * 0.86 + t * 0.5);
  float fibre = noise(vec2(turns * 9.0, v_yarn.x * 7.0 - v_yarn.y * 1.6 + v_yarn.w * 31.0)) - 0.5;
  n = normalize(n + lean * (ply * 0.62 + fibre * 0.5) * clear);
  float groove = mix(1.0, 1.0 - 0.52 * pow(abs(ply), 5.0), clear);
  vec3 eye = normalize(vec3(u_eye.xy, u_eye.z) - v_at);
  float facing = dot(n, u_lz);
  float wrap = clamp((facing + 0.35) / 1.35, 0.0, 1.0);
  float sun = lightAt(v_at + n * 0.02, 0.012, 0.02);
  float tuck = smoothstep(-0.12, 0.36, v_yarn.z);
  vec3 tint = v_tint * (0.93 + 0.14 * v_yarn.w) * (1.0 + fibre * 0.22 * clear);
  vec3 around = mix(u_floor, u_sky, n.y * 0.5 + 0.5);
  float form = smoothstep(-0.55, 0.95, v_form);
  vec3 c = tint * (u_warm * wrap * wrap * mix(0.16, 1.18, form) * mix(0.1, 1.0, sun) + around * mix(0.34, 1.0, tuck) * mix(0.7, 1.05, form));
  // Light bleeds a little through wool, so the shade keeps its colour.
  c += tint * tint * 0.16 * (1.0 - wrap) * tuck;
  float rim = pow(1.0 - clamp(dot(n, eye), 0.0, 1.0), 3.0);
  c += (tint * 0.75 + 0.12) * rim * 0.42 * mix(0.35, 1.0, sun) * tuck;
  c *= groove * mix(0.42, 1.0, tuck);
  o_colour = vec4(screen(c), 1.0);
}`;

const STITCH = `
layout(location = 0) in vec4 a_shape;  // along, around, which leg, 1 for the cloth behind it
layout(location = 1) in vec4 a_corner;
layout(location = 2) in vec4 a_across;
layout(location = 3) in vec4 a_along;
layout(location = 4) in vec4 a_tint;
out vec3 v_at, v_normal, v_along;
out vec3 v_tint;
out vec4 v_yarn;
out float v_form;
vec3 leg(float s, float side) {
  float out_ = sin(min(1.0, s * 1.08) * 1.5708);
  return vec3(side * (0.055 + 0.36 * out_ * out_ + 0.05 * s), -0.36 + 1.5 * s, 0.06 + 0.32 * sin(3.1416 * (0.1 + 0.82 * s)) - 0.2 * s * s);
}
void main() {
  vec3 C = a_across.xyz, R = a_along.xyz;
  float w = length(C);
  vec3 N = normalize(cross(R, C));
  float seed = hash(float(gl_InstanceID));
  v_tint = a_tint.rgb;
  v_form = dot(N, u_lz);
  if (a_shape.w > 0.5) {
    vec3 p = a_corner.xyz + C * a_shape.x + R * a_shape.y - N * w * (u_flat > 0.5 ? 0.02 : 0.1);
    v_at = p; v_normal = N; v_along = normalize(R);
    v_yarn = vec4(0.0, 0.0, -0.1, 0.5);
    v_tint *= 0.3;
    gl_Position = project(p);
    return;
  }
  float s = a_shape.x, pop = a_tint.a;
  mat3 m = mat3(C, R, N * w);
  vec3 q = leg(s, a_shape.z);
  q.z += pop * 0.35 * sin(3.1416 * s);
  vec3 p = m * q;
  vec3 T = normalize(m * (leg(s + 0.02, a_shape.z) - leg(s - 0.02, a_shape.z)));
  vec3 O = normalize(N - T * dot(N, T));
  vec3 S = cross(T, O);
  vec3 dir = O * cos(a_shape.y) + S * sin(a_shape.y);
  float r = w * 0.262 * pow(sin(3.1416 * (0.13 + 0.74 * s)), 0.62) * (1.0 + 0.35 * pop);
  p += a_corner.xyz + dir * r;
  v_at = p; v_normal = dir; v_along = T;
  v_yarn = vec4(s, a_shape.y * a_shape.z, q.z + 0.26 * cos(a_shape.y), hash(seed * 91.0 + a_shape.z));
  gl_Position = project(p);
}`;

const FUZZ = `
layout(location = 0) in vec2 a_fibre;  // which fibre, how far along it
layout(location = 1) in vec4 a_corner;
layout(location = 2) in vec4 a_across;
layout(location = 3) in vec4 a_along;
layout(location = 4) in vec4 a_tint;
out vec4 v_fuzz;
void main() {
  float id = float(gl_InstanceID) * 7.0 + a_fibre.x;
  float a = hash(id), b = hash(id + 0.31), c = hash(id + 0.67), d = hash(id + 0.13);
  vec3 C = a_across.xyz, R = a_along.xyz;
  float w = length(C);
  vec3 N = normalize(cross(R, C));
  vec3 u = C / w, v = normalize(R);
  vec3 from = a_corner.xyz + C * (a - 0.5) * 0.9 + R * b + N * w * 0.36;
  vec3 way = normalize(N * (0.35 + c * 0.7) + u * (d - 0.5) * 2.2 + v * (a - 0.5) * 2.2);
  float reach = w * (0.25 + 0.75 * c * c);
  float t = a_fibre.y;
  vec3 p = from + (way * t + (u * (c - 0.5) + v * (d - 0.5)) * t * t * 0.9) * reach;
  vec3 eye = normalize(vec3(u_eye.xy, u_eye.z) - p);
  float rim = 1.0 - abs(dot(N, eye));
  v_fuzz = vec4(a_tint.rgb * 0.9 + 0.09, (0.14 + 0.5 * rim * rim) * (1.0 - t * 0.75));
  gl_Position = project(p);
}`;
const FUZZ_PAINT = `
in vec4 v_fuzz;
void main() { o_colour = vec4(screen(v_fuzz.rgb) * v_fuzz.a, v_fuzz.a); }`;

const STRAND = `
layout(location = 0) in vec2 a_shape;
layout(location = 1) in vec3 a_root;
layout(location = 2) in vec3 a_middle;
layout(location = 3) in vec3 a_tip;
layout(location = 4) in vec4 a_tint;  // colour and thickness
out vec3 v_at, v_normal, v_along;
out vec3 v_tint;
out vec4 v_yarn;
out float v_form;
void main() {
  float s = a_shape.x;
  v_form = 0.5;
  vec3 p = mix(mix(a_root, a_middle, s), mix(a_middle, a_tip, s), s);
  vec3 T = normalize(mix(a_middle - a_root, a_tip - a_middle, s) + 1e-5);
  vec3 S = normalize(cross(T, abs(T.z) > 0.8 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 0.0, 1.0)));
  vec3 O = cross(S, T);
  vec3 dir = O * cos(a_shape.y) + S * sin(a_shape.y);
  float r = a_tint.a * (1.0 - 0.25 * s * s) * (s > 0.985 ? 0.35 : 1.0);
  p += dir * r;
  v_at = p; v_normal = dir; v_along = T; v_tint = a_tint.rgb;
  float len = distance(a_root, a_middle) + distance(a_middle, a_tip);
  v_yarn = vec4(s * len / (a_tint.a * 5.0), a_shape.y, 0.4 + 0.2 * cos(a_shape.y), hash(float(gl_InstanceID) + 0.5));
  gl_Position = project(p);
}`;

const SOLID = `
layout(location = 0) in vec3 a_at;
layout(location = 1) in vec3 a_normal;
layout(location = 2) in vec2 a_place;
out vec3 v_at, v_normal;
out vec2 v_place;
uniform mat4 u_put;
void main() {
  vec4 p = u_put * vec4(a_at, 1.0);
  v_at = p.xyz;
  v_normal = mat3(u_put) * a_normal;
  v_place = a_place;
  gl_Position = project(p.xyz);
}`;
const SOLID_PAINT = `
in vec3 v_at, v_normal;
in vec2 v_place;
uniform vec3 u_tint, u_warm, u_sky, u_floor;
uniform int u_kind;       // 0 felt, 1 button, 2 painted wood, 3 wall, 4 knob
uniform vec4 u_ball[9];   // the sock, as round shapes that keep light out of corners
uniform float u_holes;
float open(vec3 p, vec3 n) {
  float k = 1.0;
  for (int i = 0; i < 9; i++) {
    vec3 d = u_ball[i].xyz - p;
    float l = length(d);
    k *= 1.0 - clamp(dot(n, d / l), 0.0, 1.0) * clamp(u_ball[i].w * u_ball[i].w / (l * l), 0.0, 1.0) * 0.62;
  }
  return k;
}
void main() {
  if (u_flat > 0.5) { o_colour = vec4(1.0); return; }
  vec3 n = normalize(v_normal);
  vec3 eye = normalize(vec3(u_eye.xy, u_eye.z) - v_at);
  if (u_kind == 3) {
    float dark = (1.0 - lightAt(v_at, 0.004, 0.05)) * 0.34;
    // The shadow is faint enough to show steps, so break them up.
    dark = max(0.0, dark + (grain(gl_FragCoord.xy + 17.0) - 0.5) / 255.0 * step(0.002, dark));
    o_colour = vec4(screen(u_tint) * dark, dark);
    return;
  }
  if (dot(n, eye) < 0.0 && u_kind == 0) n = -n;
  vec3 h = normalize(u_lz + eye);
  vec3 tint = u_tint;
  float sheen = 0.0, sun;
  if (u_kind == 0) {
    float f = noise(v_place * 90.0) * 0.6 + noise(v_place * 210.0) * 0.4;
    n = normalize(n + vec3(f - 0.5, noise(v_place * 90.0 + 7.0) - 0.5, 0.0) * 0.55);
    tint *= 0.86 + 0.28 * f;
    sun = lightAt(v_at, 0.012, 0.02);
    float side = clamp((dot(n, u_lz) + 0.3) / 1.3, 0.0, 1.0);
    vec3 c = tint * (u_warm * side * mix(0.12, 1.0, sun) + mix(u_floor, u_sky, n.y * 0.5 + 0.5) * 0.8);
    float deep = smoothstep(0.0, 0.5, v_place.y);
    c *= mix(0.32, 1.0, deep);
    c += tint * pow(1.0 - clamp(dot(n, eye), 0.0, 1.0), 3.0) * 0.35;
    o_colour = vec4(screen(c), 1.0);
    return;
  }
  sun = lightAt(v_at, u_kind == 2 ? 0.006 : 0.01, u_kind == 2 ? 0.045 : 0.02);
  float side = max(dot(n, u_lz), 0.0);
  vec3 around = mix(u_floor, u_sky, n.y * 0.5 + 0.5);
  float gloss, tight;
  if (u_kind == 1) {
    // Holes and the dish around them.
    float hole = 1.0;
    for (int i = 0; i < 4; i++) {
      float a = u_holes > 3.0 ? 0.7854 + float(i) * 1.5708 : float(i) * 3.1416;
      hole = min(hole, length(v_place - vec2(cos(a), sin(a)) * 0.27) - 0.115);
    }
    float edge = fwidth(hole);
    float in_ = 1.0 - smoothstep(-edge, edge, hole);
    tint = mix(tint, tint * 0.08, in_);
    gloss = 0.5 * (1.0 - in_); tight = 70.0;
  } else if (u_kind == 4) { gloss = 0.55; tight = 90.0; }
  else {
    float along = noise(vec2(v_at.x * 1.7, v_at.y * 46.0)) * 0.6 + noise(vec2(v_at.x * 5.0, v_at.y * 130.0)) * 0.4;
    tint *= 0.984 + 0.032 * along;
    n = normalize(n + vec3(0.0, along - 0.5, 0.0) * 0.022);
    gloss = 0.05; tight = 26.0;
  }
  float hold = u_kind == 2 ? open(v_at, n) : 1.0;
  vec3 c = tint * (u_warm * side * mix(0.06, 1.0, sun) + around * hold);
  float bounce = pow(max(dot(n, h), 0.0), tight);
  c += bounce * gloss * sun;
  // A window and a wall, seen in the gloss.
  vec3 r = reflect(-eye, n);
  if (u_kind != 2) {
    float pane = smoothstep(0.32, 0.36, r.y) * smoothstep(0.74, 0.7, r.y) * smoothstep(-0.7, -0.66, r.x) * smoothstep(-0.14, -0.18, r.x);
    c += pane * 0.5 * (u_kind == 1 ? 0.7 : 1.0);
    c += pow(1.0 - max(dot(n, eye), 0.0), 4.0) * around * 0.6;
  }
  o_colour = vec4(screen(c), 1.0);
}`;

type Locations = Record<string, WebGLUniformLocation | null>;
interface Program {
  id: WebGLProgram;
  at: Locations;
}
interface Mesh {
  array: WebGLVertexArrayObject;
  count: number;
}

export interface Painter {
  readonly name: 'wool' | 'paper';
  readonly lost: boolean;
  paint(view: View, scene: Scene): void;
}

const LIGHT_AT = [-0.46, 0.5, 0.86];
const WARM = [0.95, 0.9, 0.83];
const unit = (v: number[]) => {
  const l = Math.hypot(...v);
  return v.map((x) => x / l);
};
const cross = (a: number[], b: number[]) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];

const CONTEXT: WebGLContextAttributes = {
  alpha: true,
  antialias: true,
  premultipliedAlpha: true,
  powerPreference: 'high-performance',
  failIfMajorPerformanceCaveat: true,
};
/** A canvas can only ever have one kind of context, so ask on a spare one. */
let fast: boolean | null = null;
function hasGPU() {
  if (fast !== null) return fast;
  const gl = document.createElement('canvas').getContext('webgl2', CONTEXT);
  if (!gl) return (fast = false);
  const about = gl.getExtension('WEBGL_debug_renderer_info');
  const name = String(gl.getParameter(about ? about.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return (fast = !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(name));
}

export function paintWithGL(canvas: HTMLCanvasElement, fine: boolean): Painter | null {
  const gl = hasGPU() && canvas.getContext('webgl2', CONTEXT);
  if (!gl) return null;

  const build = (vertex: string, fragment: string): Program => {
    const id = gl.createProgram()!;
    for (const [type, source] of [
      [gl.VERTEX_SHADER, COMMON + vertex],
      [gl.FRAGMENT_SHADER, COMMON + LIGHT + fragment],
    ] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(id, shader);
    }
    gl.linkProgram(id);
    if (!gl.getProgramParameter(id, gl.LINK_STATUS)) {
      const logs = gl.getAttachedShaders(id)!.map((s) => gl.getShaderInfoLog(s));
      throw new Error('The sock could not be drawn: ' + logs.join(' ') + gl.getProgramInfoLog(id));
    }
    const at: Locations = {};
    const total = gl.getProgramParameter(id, gl.ACTIVE_UNIFORMS) as number;
    for (let i = 0; i < total; i++) {
      const key = gl.getActiveUniform(id, i)!.name;
      at[key.replace('[0]', '')] = gl.getUniformLocation(id, key);
    }
    return { id, at };
  };
  const wool = build(STITCH, WOOL);
  const fuzz = build(FUZZ, FUZZ_PAINT);
  const strand = build(STRAND, WOOL);
  const solid = build(SOLID, SOLID_PAINT);

  const buffer = (data: BufferSource | number, use: number = gl.STATIC_DRAW) => {
    const id = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, id);
    if (typeof data === 'number') gl.bufferData(gl.ARRAY_BUFFER, data, use);
    else gl.bufferData(gl.ARRAY_BUFFER, data, use);
    return id;
  };
  const attribute = (at: number, size: number, stride = 0, offset = 0, each = 0) => {
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, size, gl.FLOAT, false, stride * 4, offset * 4);
    gl.vertexAttribDivisor(at, each);
  };
  const indices = (data: number[]) => {
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(data), gl.STATIC_DRAW);
    return data.length;
  };

  // One stitch: a piece of dark cloth, then two legs of yarn.
  const rings = fine ? 8 : 6;
  const sides = fine ? 8 : 6;
  const shape: number[] = [];
  const faces: number[] = [];
  for (const [x, y] of [
    [-0.62, -0.15],
    [0.62, -0.15],
    [-0.62, 1.15],
    [0.62, 1.15],
  ])
    shape.push(x, y, 0, 1);
  faces.push(0, 1, 2, 2, 1, 3);
  for (const side of [-1, 1]) {
    const first = shape.length / 4;
    for (let i = 0; i < rings; i++)
      for (let j = 0; j < sides; j++)
        shape.push(i / (rings - 1), (j / (sides - 1) - 0.5) * 4.3, side, 0);
    for (let i = 0; i < rings - 1; i++)
      for (let j = 0; j < sides - 1; j++) {
        const a = first + i * sides + j;
        faces.push(a, a + 1, a + sides, a + sides, a + 1, a + sides + 1);
      }
  }
  const shapeBuffer = buffer(new Float32Array(shape));
  const FIBRES = fine ? 9 : 5;
  const fibres: number[] = [];
  for (let i = 0; i < FIBRES; i++) for (const t of [0, 0.4, 0.4, 0.75, 0.75, 1]) fibres.push(i, t);
  const fibreBuffer = buffer(new Float32Array(fibres));

  const tube: number[] = [];
  const tubeFaces: number[] = [];
  const TUBE = 16,
    AROUND = 9;
  for (let i = 0; i <= TUBE; i++)
    for (let j = 0; j < AROUND; j++)
      tube.push(i === TUBE ? 1 : i / (TUBE + 0.25), (j / (AROUND - 1)) * Math.PI * 2);
  for (let i = 0; i < TUBE; i++)
    for (let j = 0; j < AROUND - 1; j++) {
      const a = i * AROUND + j;
      tubeFaces.push(a, a + 1, a + AROUND, a + AROUND, a + 1, a + AROUND + 1);
    }
  const tubeBuffer = buffer(new Float32Array(tube));

  // Each sock on stage keeps its own buffers.
  const THREADS = 4;
  const strandSize = 13;
  const makeSock = () => {
    const places = buffer(COUNT * STRIDE * 4, gl.DYNAMIC_DRAW);
    const tints = buffer(COUNT * 16, gl.DYNAMIC_DRAW);
    const instanced = () => {
      gl.bindBuffer(gl.ARRAY_BUFFER, places);
      for (let k = 0; k < 3; k++) attribute(1 + k, 4, STRIDE, k * 4, 1);
      gl.bindBuffer(gl.ARRAY_BUFFER, tints);
      attribute(4, 4, 0, 0, 1);
    };
    const cloth = gl.createVertexArray()!;
    gl.bindVertexArray(cloth);
    gl.bindBuffer(gl.ARRAY_BUFFER, shapeBuffer);
    attribute(0, 4);
    instanced();
    const clothCount = indices(faces);
    const haze = gl.createVertexArray()!;
    gl.bindVertexArray(haze);
    gl.bindBuffer(gl.ARRAY_BUFFER, fibreBuffer);
    attribute(0, 2);
    instanced();
    const strands = new Float32Array((STRANDS + THREADS) * strandSize);
    const strandBuffer = buffer(strands.byteLength, gl.DYNAMIC_DRAW);
    const hair = gl.createVertexArray()!;
    gl.bindVertexArray(hair);
    gl.bindBuffer(gl.ARRAY_BUFFER, tubeBuffer);
    attribute(0, 2);
    gl.bindBuffer(gl.ARRAY_BUFFER, strandBuffer);
    attribute(1, 3, strandSize, 0, 1);
    attribute(2, 3, strandSize, 3, 1);
    attribute(3, 3, strandSize, 6, 1);
    attribute(4, 4, strandSize, 9, 1);
    const hairCount = indices(tubeFaces);

    const { across, along } = SHEET;
    const sheetFaces: number[] = [];
    for (let j = 0; j < along - 1; j++)
      for (let i = 0; i < across - 1; i++) {
        const a = j * across + i;
        sheetFaces.push(a, a + 1, a + across, a + across, a + 1, a + across + 1);
      }
    const sheets = [0, 1, 2].map(() => {
      const data = new Float32Array(across * along * 8);
      for (let j = 0; j < along; j++)
        for (let i = 0; i < across; i++) {
          data[(j * across + i) * 8 + 6] = i / (across - 1);
          data[(j * across + i) * 8 + 7] = j / (along - 1);
        }
      const id = buffer(data.byteLength, gl.DYNAMIC_DRAW);
      const array = gl.createVertexArray()!;
      gl.bindVertexArray(array);
      gl.bindBuffer(gl.ARRAY_BUFFER, id);
      attribute(0, 3, 8, 0);
      attribute(1, 3, 8, 3);
      attribute(2, 2, 8, 6);
      return { array, data, id, count: indices(sheetFaces) };
    });
    return {
      places,
      tints,
      cloth,
      clothCount,
      haze,
      strands,
      strandBuffer,
      hair,
      hairCount,
      sheets,
      tinted: -1,
    };
  };
  type Sock = ReturnType<typeof makeSock>;
  const socks: Sock[] = [];

  /** A profile of [position, position, normal, normal] pulled along x or spun around z. */
  const mesh = (data: number[], order: number[]): Mesh => {
    const array = gl.createVertexArray()!;
    gl.bindVertexArray(array);
    buffer(new Float32Array(data));
    attribute(0, 3, 8, 0);
    attribute(1, 3, 8, 3);
    attribute(2, 2, 8, 6);
    return { array, count: indices(order) };
  };
  const spin = (profile: number[][], steps: number) => {
    const data: number[] = [],
      order: number[] = [];
    const n = profile.length;
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * Math.PI * 2,
        c = Math.cos(a),
        s = Math.sin(a);
      for (const [r, z, nr, nz] of profile)
        data.push(r * c, r * s, z, nr * c, nr * s, nz, r * c, r * s);
    }
    for (let i = 0; i < steps; i++)
      for (let j = 0; j < n - 1; j++) {
        const a = i * n + j;
        order.push(a, a + n, a + 1, a + 1, a + n, a + n + 1);
      }
    return mesh(data, order);
  };
  const pull = (profile: number[][]) => {
    const data: number[] = [],
      order: number[] = [];
    for (const x of [-16, 16])
      for (const [y, z, ny, nz] of profile) data.push(x, y, z, 0, ny, nz, x, y);
    const n = profile.length;
    for (let j = 0; j < n - 1; j++) order.push(j, j + n, j + 1, j + 1, j + n, j + n + 1);
    return mesh(data, order);
  };
  const board: number[][] = [
    [-6, 0, 0, 1],
    [-0.05, 0, 0, 1],
  ];
  for (let i = 1; i <= 6; i++) {
    const a = (i / 6) * (Math.PI / 2);
    board.push([-0.05 + 0.05 * Math.sin(a), -0.05 + 0.05 * Math.cos(a), Math.sin(a), Math.cos(a)]);
  }
  board.push(
    [0, -0.12, 1, 0],
    [-0.01, -0.15, 0.8, -0.6],
    [-0.05, -0.16, 0, -1],
    [-1, -0.16, 0, -1],
  );
  const front = pull(board);
  const rear = pull([
    [-3, -1.2, 0, 1],
    [-0.02, -1.2, 0, 1],
    [0, -1.22, 1, 0],
    [0, -1.34, 1, 0],
  ]);
  const wall = pull([
    [-3, -1.7, 0, 1],
    [7, -1.7, 0, 1],
  ]);
  const disc = spin(button.profile, 44);
  const ball: number[][] = [
    [0.055, 0, 1, 0],
    [0.05, 0.05, 1, 0],
  ];
  for (let i = 0; i <= 14; i++) {
    const a = -1.2 + (i / 14) * (Math.PI / 2 + 1.2);
    ball.push([0.15 * Math.cos(a), 0.18 + 0.13 * Math.sin(a), Math.cos(a), Math.sin(a)]);
  }
  const knob = spin(ball, 40);

  const MAP = fine ? 1536 : 1024;
  const depth = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, depth);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, MAP, MAP);
  for (const [key, value] of [
    [gl.TEXTURE_MIN_FILTER, gl.NEAREST],
    [gl.TEXTURE_MAG_FILTER, gl.NEAREST],
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
  ])
    gl.texParameteri(gl.TEXTURE_2D, key, value);
  const blank = gl.createTexture();
  const target = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, target);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depth, 0);
  gl.drawBuffers([gl.NONE]);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.bindTexture(gl.TEXTURE_2D, blank);

  const lz = unit(LIGHT_AT);
  const lx = unit(cross([0, 1, 0], lz));
  const ly = cross(lz, lx);
  const identity = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  const put = new Float32Array(16);
  const balls = new Float32Array(9 * 4);
  let lost = false;
  canvas.addEventListener('webglcontextlost', () => (lost = true));

  const fill = (sock: Sock, index: number, scene: Scene) => {
    const { puppet, tint } = scene.socks[index];
    const { cloth, pose } = puppet;
    gl.bindBuffer(gl.ARRAY_BUFFER, sock.places);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, cloth.stitch);
    if (sock.tinted !== tint.version) {
      gl.bindBuffer(gl.ARRAY_BUFFER, sock.tints);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, tint.data);
      sock.tinted = tint.version;
    }
    const s = sock.strands;
    for (let i = 0; i < STRANDS; i++) {
      s.set(pose.hair.subarray(i * 9, i * 9 + 9), i * strandSize);
      s.set(tint.hair, i * strandSize + 9);
      s[i * strandSize + 12] = 0.021;
    }
    // Two threads cross on each button.
    tangle(cloth.buttons, s, STRANDS * strandSize, strandSize);
    gl.bindBuffer(gl.ARRAY_BUFFER, sock.strandBuffer);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, s);
    const { across, along } = SHEET;
    sock.sheets.forEach((sheet, k) => {
      const p = cloth.sheets[k];
      for (let j = 0; j < along; j++)
        for (let i = 0; i < across; i++) {
          const at = (x: number, y: number) =>
            (Math.min(along - 1, Math.max(0, y)) * across + Math.min(across - 1, Math.max(0, x))) *
            3;
          const l = at(i - 1, j),
            r = at(i + 1, j),
            b = at(i, j - 1),
            t = at(i, j + 1),
            o = at(i, j);
          const n = cross(
            [p[r] - p[l], p[r + 1] - p[l + 1], p[r + 2] - p[l + 2]],
            [p[t] - p[b], p[t + 1] - p[b + 1], p[t + 2] - p[b + 2]],
          );
          const q = (j * across + i) * 8;
          for (let c = 0; c < 3; c++) {
            sheet.data[q + c] = p[o + c];
            sheet.data[q + 3 + c] = n[c];
          }
        }
      gl.bindBuffer(gl.ARRAY_BUFFER, sheet.id);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, sheet.data);
    });
  };

  const setButton = (b: Float32Array, i: number) => {
    const o = i * 9;
    const n = [b[o + 3], b[o + 4], b[o + 5]],
      up = [b[o + 6], b[o + 7], b[o + 8]];
    const s = cross(up, n);
    const r = button.sizes[i];
    for (let k = 0; k < 3; k++) {
      put[k] = s[k] * r;
      put[4 + k] = up[k] * r;
      put[8 + k] = n[k] * r;
      put[12 + k] = b[o + k];
    }
    put[15] = 1;
  };

  return {
    name: 'wool',
    get lost() {
      return lost || gl.isContextLost();
    },
    paint(view, scene) {
      const { width, height, dpr } = view;
      const w = Math.round(width * dpr),
        h = Math.round(height * dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      while (socks.length < scene.socks.length) socks.push(makeSock());
      let middle = 0;
      scene.socks.forEach((s, i) => {
        fill(socks[i], i, scene);
        middle += (s.puppet.foot + s.puppet.head.x) / 2 / scene.socks.length;
        for (let k = 0; k < 9; k++) {
          if (i) continue;
          const node = Math.min(24, 8 + k * 2) * 3;
          balls[k * 4] = s.puppet.pose.at[node];
          balls[k * 4 + 1] = s.puppet.pose.at[node + 1];
          balls[k * 4 + 2] = s.puppet.pose.at[node + 2];
          balls[k * 4 + 3] = k > 5 ? 0.36 : 0.3;
        }
      });

      const setup = (program: Program, flat: boolean) => {
        const { id, at } = program;
        gl.useProgram(id);
        gl.uniform4f(at.u_eye, view.eye.x, view.eye.y, view.eye.z, view.unit * dpr);
        gl.uniform4f(at.u_frame, w, h, view.axis.x * dpr, view.axis.y * dpr);
        gl.uniform3fv(at.u_lx, lx);
        gl.uniform3fv(at.u_ly, ly);
        gl.uniform3fv(at.u_lz, lz);
        gl.uniform4f(at.u_lc, middle, 0.75, -0.2, scene.reach);
        gl.uniform1f(at.u_flat, flat ? 1 : 0);
        gl.uniform1i(at.u_depth, 0);
        gl.uniform1f(at.u_texel, 1 / MAP);
        gl.uniform3fv(at.u_warm, WARM);
        gl.uniform3fv(at.u_sky, scene.sky);
        gl.uniform3fv(at.u_floor, scene.floor);
        return at;
      };
      const draw = (m: Mesh) => {
        gl.bindVertexArray(m.array);
        gl.drawElements(gl.TRIANGLES, m.count, gl.UNSIGNED_SHORT, 0);
      };

      // What the light sees.
      gl.bindTexture(gl.TEXTURE_2D, blank);
      gl.bindFramebuffer(gl.FRAMEBUFFER, target);
      gl.viewport(0, 0, MAP, MAP);
      gl.enable(gl.DEPTH_TEST);
      gl.disable(gl.BLEND);
      gl.depthMask(true);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      setup(wool, true);
      for (let i = 0; i < scene.socks.length; i++) {
        gl.bindVertexArray(socks[i].cloth);
        gl.drawElementsInstanced(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0, COUNT);
      }
      setup(strand, true);
      for (let i = 0; i < scene.socks.length; i++) {
        gl.bindVertexArray(socks[i].hair);
        gl.drawElementsInstanced(gl.TRIANGLES, socks[i].hairCount, gl.UNSIGNED_SHORT, 0, STRANDS);
      }
      let at = setup(solid, true);
      scene.socks.forEach(({ puppet }) => {
        for (let k = 0; k < 2; k++) {
          setButton(puppet.cloth.buttons, k);
          gl.uniformMatrix4fv(at.u_put, false, put);
          draw(disc);
        }
      });
      for (const x of scene.knobs) {
        identity[12] = x;
        identity[13] = scene.knobHeight;
        gl.uniformMatrix4fv(at.u_put, false, identity);
        draw(knob);
      }

      // What we see.
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.bindTexture(gl.TEXTURE_2D, depth);
      gl.viewport(0, 0, w, h);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      at = setup(solid, false);
      gl.uniform4fv(at.u_ball, balls);
      identity[12] = identity[13] = 0;
      gl.uniformMatrix4fv(at.u_put, false, identity);
      gl.uniform1i(at.u_kind, 3);
      gl.uniform3fv(at.u_tint, scene.shade);
      gl.disable(gl.DEPTH_TEST);
      draw(wall);
      gl.enable(gl.DEPTH_TEST);
      gl.uniform1i(at.u_kind, 2);
      gl.uniform3fv(at.u_tint, scene.wood);
      draw(front);
      gl.uniform3fv(
        at.u_tint,
        scene.wood.map((v) => v * 0.62),
      );
      draw(rear);
      gl.uniform1i(at.u_kind, 4);
      gl.uniform3fv(at.u_tint, scene.knob);
      for (const x of scene.knobs) {
        identity[12] = x;
        identity[13] = scene.knobHeight;
        gl.uniformMatrix4fv(at.u_put, false, identity);
        draw(knob);
      }
      identity[12] = identity[13] = 0;
      scene.socks.forEach(({ puppet, tint }, i) => {
        gl.uniform1i(at.u_kind, 0);
        gl.uniformMatrix4fv(at.u_put, false, identity);
        socks[i].sheets.forEach((sheet, k) => {
          gl.uniform3fv(at.u_tint, k === 2 ? tint.tongue : tint.mouth);
          draw(sheet);
        });
        gl.uniform1i(at.u_kind, 1);
        for (let k = 0; k < 2; k++) {
          setButton(puppet.cloth.buttons, k);
          gl.uniformMatrix4fv(at.u_put, false, put);
          gl.uniform3fv(at.u_tint, tint.buttons[k]);
          gl.uniform1f(at.u_holes, button.holes[k]);
          draw(disc);
        }
      });
      setup(wool, false);
      for (let i = 0; i < scene.socks.length; i++) {
        gl.bindVertexArray(socks[i].cloth);
        gl.drawElementsInstanced(gl.TRIANGLES, socks[i].clothCount, gl.UNSIGNED_SHORT, 0, COUNT);
      }
      setup(strand, false);
      for (let i = 0; i < scene.socks.length; i++) {
        gl.bindVertexArray(socks[i].hair);
        gl.drawElementsInstanced(
          gl.TRIANGLES,
          socks[i].hairCount,
          gl.UNSIGNED_SHORT,
          0,
          STRANDS + THREADS,
        );
      }
      setup(fuzz, false);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
      for (let i = 0; i < scene.socks.length; i++) {
        gl.bindVertexArray(socks[i].haze);
        gl.drawArraysInstanced(gl.LINES, 0, FIBRES * 6, COUNT);
      }
      gl.depthMask(true);
      gl.disable(gl.BLEND);
      gl.bindVertexArray(null);
    },
  };
}
