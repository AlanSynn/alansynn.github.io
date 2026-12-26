// A night sky with one flower in it. The visitor's own stroke stays lit and is the only warm light;
// the copies are pale cloth that takes its colour from that light and from the moon.
import { PETALS, petals } from './flower';
import { SAMPLES } from './stroke';
import type { Bloom, Painter, Sky } from './scene';

const COMMON = `#version 300 es
precision highp float;
precision highp int;
uniform highp sampler2D u_path;    // the move: place, time and width; its direction
uniform highp sampler2D u_petals;  // how each copy is turned, raised, sized and bent
uniform vec2 u_size;               // the canvas in CSS pixels
uniform vec3 u_where;              // the flower's centre and reach in CSS pixels
uniform vec2 u_lean;               // turned by the visitor's pointer
uniform float u_angle, u_fall, u_age, u_rate, u_flat, u_raise, u_point;
uniform vec3 u_moonX, u_moonY, u_moonZ;
const float FAR = 4.4;
float hash(float n) { return fract(sin(n * 91.7 + 47.3) * 43758.5453); }
vec4 row(int y, float s) {
  float x = clamp(s, 0.0, 1.0) * ${SAMPLES - 1}.0;
  int i = min(int(x), ${SAMPLES - 2});
  return mix(texelFetch(u_path, ivec2(i, y), 0), texelFetch(u_path, ivec2(i + 1, y), 0), x - float(i));
}
struct Copy { float turn, rise, size, curl, delay, seed, lift, own; };
Copy copyAt(int i) {
  vec4 a = texelFetch(u_petals, ivec2(i, 0), 0), b = texelFetch(u_petals, ivec2(i, 1), 0);
  return Copy(a.x + u_angle, a.y, a.z, a.w, b.x, b.y, b.z, i == 0 ? 1.0 : 0.0);
}
// A point of one petal: s runs along the move, w across it.
vec3 place(Copy c, float s, float w, float wide) {
  vec4 q = row(0, s);
  vec2 way = normalize(row(1, s).xy + 1e-5);
  float tip = pow(max(0.0, 1.0 - pow(clamp(s, 0.0, 1.0), mix(9.0, 4.2, u_point))), mix(0.5, 0.78, u_point));
  float half_ = q.w * tip * wide * (1.0 - smoothstep(0.1, 0.85, u_fall));
  vec2 p = q.xy + vec2(-way.y, way.x) * w * half_;
  float ca = cos(c.turn), sa = sin(c.turn), ce = cos(c.rise), se = sin(c.rise);
  vec3 out_ = vec3(ca * ce, sa * ce, se), side = vec3(-sa, ca, 0.0), up = cross(out_, side);
  float bend = c.curl * p.x * abs(p.x) + w * w * half_ * 0.75 + s * 0.012;
  vec3 at = (out_ * p.x + side * p.y + up * bend) * c.size + vec3(0.0, 0.0, c.lift);
  // The visitor's own stroke rises with the flower and stays on top of it.
  at.z += c.own * u_raise * (0.58 - 0.30 * min(1.0, dot(p, p)));
  if (u_fall > 0.0) {
    // Let go: each petal drifts off by itself.
    float f = u_fall * (0.75 + 0.5 * c.seed);
    vec3 mid = out_ * 0.5 * c.size;
    float t = f * (c.seed - 0.5) * 5.0;
    vec3 d = at - mid;
    d.xy = mat2(cos(t), sin(t), -sin(t), cos(t)) * d.xy;
    at = mid + d + out_ * f * 0.5 + vec3(0.0, -0.8 * f * f, 0.0);
  }
  return at;
}
vec3 leaned(vec3 p) {
  float cx = cos(u_lean.x), sx = sin(u_lean.x), cy = cos(u_lean.y), sy = sin(u_lean.y);
  p = vec3(p.x * cx + p.z * sx, p.y, -p.x * sx + p.z * cx);
  return vec3(p.x, p.y * cy - p.z * sy, p.y * sy + p.z * cy);
}
vec4 project(vec3 p) {
  if (u_flat > 0.5) return vec4(dot(p, u_moonX) / 1.35, dot(p, u_moonY) / 1.35, -dot(p, u_moonZ) / 1.6, 1.0);
  // Lengths are multiples of the reach, so keep the camera equally far away from a stroke that has only just begun.
  float far = FAR * max(1.0, 120.0 / u_where.z);
  float k = (far - p.z) / far;
  vec2 px = u_where.xy * k + vec2(p.x, -p.y) * u_where.z;
  vec2 ndc = px / u_size * 2.0 - k;
  return vec4(ndc.x, -ndc.y, -p.z * 0.25 * k, k);
}
// Hot metal: white, gold, orange, then a dull red.
vec3 fire(float h) { return vec3(1.7 * pow(h, 0.75), 1.05 * pow(h, 1.6), 0.55 * pow(h, 3.2)) * step(0.004, h); }
`;

const PETAL = `
uniform float u_own;  // 1 to draw the visitor's stroke, 0 for the copies
layout(location = 0) in vec2 a_grid;
layout(location = 1) in vec2 a_now;  // how far this petal has grown, seconds since its spark left
out vec3 v_at, v_normal;
out vec2 v_grid;
out vec4 v_state;  // heat, seed, lit, distance from the middle of the flower
void main() {
  Copy c = copyAt(gl_InstanceID);
  float lit = c.own;
  // Light throws no shadow, and is added after the cloth.
  if (abs(lit - u_own) > 0.5) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  float head = a_now.x;
  float s = min(a_grid.x, head), w = a_grid.y;
  float since = a_now.y - row(0, s).z;
  float open = head < 0.9995 ? smoothstep(0.0, 0.12, head - s) : 1.0;
  float wide = mix(0.09, 1.0, smoothstep(0.02, lit > 0.5 ? 0.7 : 1.15, since)) * open * smoothstep(0.0, 0.06, head);
  float e = 0.012;
  vec3 p = place(c, s, w, wide);
  vec3 ds = place(c, s + e, w, wide) - place(c, s - e, w, wide);
  vec3 dw = place(c, s, w + 0.08, wide) - place(c, s, w - 0.08, wide);
  vec3 n = normalize(cross(ds, dw) + vec3(0.0, 0.0, 1e-6));
  p = leaned(p);
  v_at = p;
  v_normal = leaned(n);
  v_grid = vec2(s, w);
  float ember = exp(-max(since, 0.0) / 0.36);
  if (head < 0.9995) ember = max(ember, exp(-(head - s) * 16.0));
  v_state = vec4(ember, c.seed, lit, length(p.xy));
  gl_Position = project(p);
}`;

const PETAL_PAINT = `
in vec3 v_at, v_normal;
in vec2 v_grid;
in vec4 v_state;
uniform highp sampler2D u_shade;
uniform vec4 u_lights[7];  // along the lit stroke: place and strength
uniform float u_glow;      // 1 while collecting light for the glow
uniform float u_moon, u_flare, u_ember, u_flicker;
uniform vec2 u_run;          // a bead of light that repeats the move: where, and how bright
out vec4 o_colour;
float grain(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
vec3 screen(vec3 c) {
  c = max(c, 0.0);
  c = (c * (2.51 * c + 0.03)) / (c * (2.43 * c + 0.59) + 0.14);
  return pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2));
}
void main() {
  if (u_flat > 0.5) { o_colour = vec4(1.0); return; }
  float heat = v_state.x, lit = v_state.z, s = v_grid.x, w = v_grid.y;
  float edge = abs(w);
  vec3 glow = fire(heat) * mix(1.5, 0.35, edge);
  if (lit > 0.5) {
    // The move itself is a long exposure: threads of light with no edge of their own.
    float wide = max(fwidth(w), 0.004);
    float bright = exp(-pow(w / (0.075 + wide), 2.0)) * 1.5;
    vec3 c = vec3(1.0, 0.86, 0.62) * bright;
    for (int i = 0; i < 6; i++) {
      float k = float(i);
      float at = (k - 2.5) * 0.27 * (0.75 + 0.25 * sin(s * (5.0 + k) + k * 2.1)) + 0.10 * sin(s * (11.0 - k) + k * 4.0);
      float thin = 0.030 + 0.012 * hash(k) + wide * 0.7;
      float line = exp(-pow((w - at) / thin, 2.0)) * (0.35 + 0.65 * smoothstep(0.1, 0.9, sin(s * (7.0 + 2.0 * k) + k * 1.7 + u_flicker) * 0.5 + 0.5));
      c += mix(vec3(1.0, 0.62, 0.22), vec3(1.0, 0.34, 0.08), abs(at)) * line;
    }
    float veil = pow(max(0.0, 1.0 - w * w), 2.0);
    c += vec3(1.0, 0.36, 0.08) * veil * 0.34;
    c = mix(c, fire(1.0) * (0.35 * veil + bright), heat * 0.7) * u_flare;
    float behind = u_run.x - s;
    float bead = behind > 0.0 ? exp(-behind * 7.0) : exp(-pow(behind / 0.018, 2.0));
    c *= 1.0 + u_run.y * (1.7 * bead - 0.18);
    c += vec3(1.0, 0.72, 0.40) * u_run.y * bead * exp(-pow(w / 0.42, 2.0)) * 0.5;
    c *= smoothstep(0.0, 0.03, s) * (1.0 - smoothstep(0.55, 1.0, u_fall * 1.6));
    o_colour = vec4(u_glow > 0.5 ? c * 1.5 : c, 0.0);
    return;
  }
  if (u_glow > 0.5) { o_colour = vec4(glow, 1.0); return; }
  vec3 n = normalize(v_normal);
  // Fine grooves run along each petal.
  float fold = sin(w * 13.0 + v_state.y * 6.0) * 0.6 + sin(w * 29.0 + s * 3.0) * 0.3;
  vec3 across = normalize(cross(n, vec3(-v_at.y, v_at.x, 0.001)));
  n = normalize(n + across * fold * 0.16 * (1.0 - edge * edge));
  if (n.z < 0.0) n = -n;

  vec3 q = vec3(dot(v_at, u_moonX) / 1.35, dot(v_at, u_moonY) / 1.35, -dot(v_at, u_moonZ) / 1.6);
  vec2 uv = q.xy * 0.5 + 0.5;
  float z = q.z * 0.5 + 0.5 - 0.0045, open = 0.0, turn = grain(gl_FragCoord.xy) * 6.2832;
  for (int i = 0; i < 14; i++) {
    float r = sqrt((float(i) + 0.5) / 14.0) * 0.022, a = float(i) * 2.399963 + turn;
    open += step(z, texture(u_shade, uv + r * vec2(cos(a), sin(a))).r);
  }
  open /= 14.0;

  float face = dot(n, u_moonZ);
  float deep = mix(0.16, 1.0, smoothstep(0.02, 0.6, s)) * mix(0.55, 1.0, smoothstep(0.02, 0.45, v_state.w));
  vec3 cloth = mix(vec3(0.95, 0.42, 0.55), vec3(1.0, 0.84, 0.86), smoothstep(0.05, 0.9, s)) * (0.90 + 0.18 * v_state.y);
  vec3 moon = vec3(0.13, 0.20, 0.62) * u_moon * (max(face, 0.0) * mix(0.06, 1.0, open) + 0.06 * max(-face, 0.0));
  vec3 night = mix(vec3(0.018, 0.008, 0.050), vec3(0.030, 0.034, 0.120), n.y * 0.5 + 0.5) * u_moon;

  // Warm light from the stroke reaches through thin petals as well as onto them.
  vec3 warm = vec3(0.0);
  for (int i = 0; i < 7; i++) {
    vec3 d = u_lights[i].xyz - v_at;
    float r2 = dot(d, d) + 0.004;
    float c = dot(n, d) / sqrt(r2);
    float reach = u_lights[i].w / (0.03 + r2);
    warm += (vec3(1.0, 0.50, 0.17) * max(c, 0.0) + vec3(1.0, 0.20, 0.13) * (0.16 + 0.55 * max(-c, 0.0))) * reach;
  }
  // The middle of the flower keeps some heat, like the bed of a fire.
  vec3 d = vec3(0.0, 0.0, 0.16) - v_at;
  float r2 = dot(d, d);
  warm += vec3(1.0, 0.20, 0.12) * (0.35 + 0.65 * abs(dot(n, d) / sqrt(r2 + 1e-4))) * u_ember / (0.05 + r2 * 3.4);
  vec3 c = cloth * ((moon + night) * deep + warm * mix(0.30, 1.0, deep) * mix(0.72, 1.0, open));
  float rim = pow(1.0 - abs(n.z), 3.0);
  c += vec3(0.16, 0.22, 0.62) * rim * 0.4 * deep * u_moon * mix(0.3, 1.0, open);
  c = mix(c, vec3(0.0), clamp(heat * 1.4, 0.0, 1.0)) + glow;
  c *= 1.0 - 0.85 * smoothstep(0.0, 0.8, u_fall);
  o_colour = vec4(screen(c * 1.12), 1.0);
}`;

const SPARK = `
layout(location = 0) in vec2 a_corner;
uniform float u_live;      // 1 while a hand is still moving: every spark leaves the one stroke
uniform float u_idle;      // 1 when only a few sparks still drift off it
uniform float u_seconds;   // how long the move takes
uniform float u_shown;
uniform float u_wide;      // how thick a spark is, in CSS pixels
out vec4 v_spark;
float when(float t) {
  float low = 0.0, high = 1.0;
  for (int i = 0; i < 8; i++) { float mid = (low + high) * 0.5; if (row(0, mid).z <= t) low = mid; else high = mid; }
  return low;
}
void main() {
  int k = gl_InstanceID;
  int i = u_live + u_idle > 0.5 ? 0 : k % ${PETALS};
  float r = hash(float(k) + 0.17), r2 = hash(float(k) + 0.43), r3 = hash(float(k) + 0.77);
  Copy c = copyAt(i);
  float now = u_live > 0.5 ? u_age : (u_age - c.delay) * u_rate;
  float every = u_idle > 0.5 ? 2.6 : 0.55;
  float born = (floor((now + r * every) / every) - r) * every;
  float age = now - born, life = every * (0.35 + 0.65 * r2);
  gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
  v_spark = vec4(0.0);
  float last = u_live + u_idle > 0.5 ? 1e6 : u_seconds + 0.12;
  if (u_idle > 0.5) r3 = hash(float(k) + floor(born * 7.0) * 0.013);
  if (born < 0.0 || born > last || age > life || float(i) > u_shown) return;
  float s = u_idle > 0.5 ? 0.12 + 0.88 * fract(r3 * 17.0) : u_live > 0.5 && row(0, 1.0).z <= born ? 1.0 : when(born);
  vec3 from = leaned(place(c, s, 0.0, 0.1));
  float turn = r2 * 6.2832 * 7.0, tall = r3 * 2.0 - 1.0;
  float speed = (u_live > 0.5 ? 1.0 : u_idle > 0.5 ? 0.16 : 0.34) * (0.35 + 1.3 * r * r);
  float size = u_live > 0.5 ? 90.0 / u_where.z : 1.0;
  vec3 v = vec3(vec2(cos(turn), sin(turn)) * sqrt(1.0 - tall * tall), tall) * speed * size * 3.2;
  float drag = u_idle > 0.5 ? 1.6 : 5.5;
  vec3 pull = vec3(0.0, u_idle > 0.5 ? -0.05 : -0.9, 0.0) * size;
  vec3 a = from + v * (1.0 - exp(-drag * age)) / drag + pull * age * age;
  float before = max(0.0, age - 0.045);
  vec3 b = from + v * (1.0 - exp(-drag * before)) / drag + pull * before * before;
  vec4 pa = project(a), pb = project(b);
  vec2 along = (pa.xy / pa.w - pb.xy / pb.w) * u_size;
  float len = length(along);
  vec2 dir = len > 1e-4 ? along / len : vec2(1.0, 0.0);
  vec2 off = vec2(-dir.y, dir.x) * a_corner.y * u_wide * (1.0 - 0.6 * age / life);
  vec4 p = mix(pb, pa, a_corner.x * 0.5 + 0.5);
  p.xy += (off + dir * a_corner.x * u_wide) / u_size * 2.0 * p.w;
  p.z = -0.9 * p.w;
  float fade = 1.0 - age / life;
  if (u_idle > 0.5) fade *= smoothstep(0.0, 0.25, age) * (0.6 + 0.4 * sin(age * 23.0 + r * 40.0));
  v_spark = vec4(fire(0.35 + 0.65 * fade) * fade * 1.3, 1.0);
  gl_Position = p;
}`;
const SPARK_PAINT = `
in vec4 v_spark;
uniform float u_strength;
out vec4 o_colour;
void main() { o_colour = vec4(v_spark.rgb * u_strength, 0.0); }`;

// The burning tip of every petal that is still growing.
const TIP = `
layout(location = 0) in vec2 a_corner;
layout(location = 1) in vec2 a_now;
uniform float u_live, u_wide;
out vec2 v_corner;
out float v_heat;
void main() {
  v_corner = a_corner;
  bool burning = (a_now.x > 0.0 || u_live > 0.5) && a_now.x < 0.9995 || (u_live > 0.5 && gl_InstanceID == 0);
  Copy c = copyAt(gl_InstanceID);
  vec4 p = project(leaned(place(c, a_now.x, 0.0, 0.1)));
  float size = u_live > 0.5 ? 15.0 : 3.4;
  size *= 0.8 + 0.4 * hash(floor(u_age * 40.0) + float(gl_InstanceID));
  p.xy += a_corner * size * u_wide / u_size * 2.0 * p.w;
  p.z = -0.92 * p.w;
  v_heat = u_live > 0.5 ? 1.0 : 0.8;
  gl_Position = burning ? p : vec4(2.0, 2.0, 2.0, 1.0);
}`;
const TIP_PAINT = `
in vec2 v_corner;
in float v_heat;
uniform float u_strength;
out vec4 o_colour;
void main() {
  float d = length(v_corner);
  float k = exp(-d * d * 5.0) + 0.6 * exp(-d * 5.0);
  o_colour = vec4(fire(v_heat) * k * u_strength * step(d, 1.0) * 1.5, 0.0);
}`;

const SHEET = `
layout(location = 0) in vec2 a_corner;
out vec2 v_uv;
void main() { v_uv = a_corner * 0.5 + 0.5; gl_Position = vec4(a_corner, 0.9999, 1.0); }`;
const SKY = `
in vec2 v_uv;
uniform float u_smoke, u_time, u_ratio;
uniform vec3 u_puff;
uniform vec4 u_words[3];  // left, top, right, bottom of the text: a star there would read as punctuation
out vec4 o_colour;
float cell(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(cell(i), cell(i + vec2(1, 0)), f.x), mix(cell(i + vec2(0, 1)), cell(i + vec2(1, 1)), f.x), f.y);
}
float cloud(vec2 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.03 + 11.3; a *= 0.5; } return v; }
void main() {
  vec2 px = vec2(v_uv.x, 1.0 - v_uv.y) * u_size;
  vec3 c = mix(vec3(0.0030, 0.0022, 0.0150), vec3(0.0160, 0.0062, 0.0520), pow(1.0 - v_uv.y, 1.2));
  float open = 1.0;
  for (int k = 0; k < 3; k++) {
    vec2 away = max(u_words[k].xy - px, px - u_words[k].zw);
    open *= smoothstep(0.0, 14.0, max(away.x, away.y));
  }
  // Stars sit on a loose grid; most cells stay empty.
  for (int k = 0; k < 2; k++) {
    float size = k == 0 ? 46.0 : 96.0;
    vec2 g = px / size + float(k) * 7.7, i = floor(g), f = fract(g) - 0.5;
    float h = cell(i + float(k) * 31.0);
    vec2 o = vec2(cell(i + 3.1), cell(i + 5.7)) - 0.5;
    float d = length(f - o * 0.8) * size;
    float r = k == 0 ? 0.55 : 0.95;
    c += vec3(0.80, 0.78, 1.0) * smoothstep(r + 0.7, r - 0.3, d) * step(k == 0 ? 0.55 : 0.72, h) * (0.10 + 0.55 * fract(h * 57.0) * fract(h * 57.0)) * smoothstep(-0.1, 0.5, v_uv.y) * open;
  }
  vec2 to = (px - u_puff.xy) / u_puff.z;
  float d = length(to);
  if (u_smoke > 0.002) {
    float puffs = cloud(to * 1.7 + vec2(u_time * 0.05, u_time * 0.09)) * cloud(to * 3.4 - vec2(u_time * 0.07, 0.0) + 4.0);
    c += vec3(0.62, 0.17, 0.20) * smoothstep(0.12, 0.42, puffs) * exp(-d * d * 1.05) * u_smoke * 0.17;
  }
  c = max(c, 0.0);
  c = pow(c, vec3(1.0 / 2.2));
  c += (cell(px + 0.5) - 0.5) / 255.0 * 1.6;
  o_colour = vec4(c, 1.0);
}`;
const BLUR = `
in vec2 v_uv;
uniform sampler2D u_from;
uniform vec2 u_step;
out vec4 o_colour;
void main() {
  vec3 c = texture(u_from, v_uv).rgb * 0.1964;
  float w[5] = float[](0.1746, 0.1218, 0.0667, 0.0287, 0.0100);
  for (int i = 0; i < 5; i++) {
    vec2 o = u_step * (float(i) + 1.0) * 1.35;
    c += (texture(u_from, v_uv + o).rgb + texture(u_from, v_uv - o).rgb) * w[i];
  }
  o_colour = vec4(c, 1.0);
}`;
const ADD = `
in vec2 v_uv;
uniform sampler2D u_from;
uniform float u_strength;
out vec4 o_colour;
void main() {
  vec3 c = texture(u_from, v_uv).rgb * u_strength;
  o_colour = vec4(c / (1.0 + c * 0.55), 0.0);
}`;

const CONTEXT: WebGLContextAttributes = {
  alpha: false,
  antialias: true,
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
  const floats =
    gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float');
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return (fast = !!floats && !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(name));
}

const unit = (v: number[]) => v.map((x) => x / Math.hypot(...v));
const cross = (a: number[], b: number[]) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];

export function paintWithGL(canvas: HTMLCanvasElement, fine: boolean): Painter | null {
  const gl = hasGPU() && canvas.getContext('webgl2', CONTEXT);
  if (!gl) return null;
  gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float');

  type Program = { id: WebGLProgram; at: Record<string, WebGLUniformLocation | null> };
  const build = (vertex: string, fragment: string): Program => {
    const id = gl.createProgram()!;
    for (const [type, source] of [
      [gl.VERTEX_SHADER, COMMON + vertex],
      [gl.FRAGMENT_SHADER, COMMON + fragment],
    ] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(id, shader);
    }
    gl.linkProgram(id);
    if (!gl.getProgramParameter(id, gl.LINK_STATUS))
      throw new Error(
        'The sky could not be drawn: ' +
          gl
            .getAttachedShaders(id)!
            .map((s) => gl.getShaderInfoLog(s))
            .join(' ') +
          gl.getProgramInfoLog(id),
      );
    const at: Program['at'] = {};
    const total = gl.getProgramParameter(id, gl.ACTIVE_UNIFORMS) as number;
    for (let i = 0; i < total; i++) {
      const name = gl.getActiveUniform(id, i)!.name;
      at[name.replace('[0]', '')] = gl.getUniformLocation(id, name);
    }
    return { id, at };
  };
  const petal = build(PETAL, PETAL_PAINT);
  const spark = build(SPARK, SPARK_PAINT);
  const tip = build(TIP, TIP_PAINT);
  const sky = build(SHEET, SKY);
  const blur = build(SHEET, BLUR);
  const add = build(SHEET, ADD);

  const buffer = (data: Float32Array | number) => {
    const id = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, id);
    if (typeof data === 'number') gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
    else gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    return id;
  };
  const now = new Float32Array(PETALS * 2);
  const nowBuffer = buffer(now.byteLength);
  const wide = fine ? 7 : 5;
  /** A strip of cloth. Rows are even along the move and crowd into the tip, where the outline turns fastest. */
  const weave = (long: number) => {
    const grid: number[] = [],
      order: number[] = [];
    const along = (x: number) => (x < 0.8 ? x * 1.1875 : 1 - 0.05 * ((1 - x) / 0.2) ** 2);
    for (let i = 0; i <= long; i++)
      for (let j = 0; j < wide; j++) grid.push(along(i / long), (j / (wide - 1)) * 2 - 1);
    for (let i = 0; i < long; i++)
      for (let j = 0; j < wide - 1; j++) {
        const a = i * wide + j;
        order.push(a, a + 1, a + wide, a + wide, a + 1, a + wide + 1);
      }
    const cloth = gl.createVertexArray();
    gl.bindVertexArray(cloth);
    buffer(new Float32Array(grid));
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, nowBuffer);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 0, 0);
    gl.vertexAttribDivisor(1, 1);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(order), gl.STATIC_DRAW);
    return { cloth, count: order.length };
  };
  const copies = weave(fine ? 54 : 38);
  const thread = weave(240);
  const square = buffer(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]));
  const quad = gl.createVertexArray();
  gl.bindVertexArray(quad);
  gl.bindBuffer(gl.ARRAY_BUFFER, square);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const tips = gl.createVertexArray();
  gl.bindVertexArray(tips);
  gl.bindBuffer(gl.ARRAY_BUFFER, square);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, nowBuffer);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 0, 0);
  gl.vertexAttribDivisor(1, 1);

  const texture = (filter: number) => {
    const id = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, id);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return id;
  };
  const pathTexture = texture(gl.NEAREST);
  const path = new Float32Array(SAMPLES * 8);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, SAMPLES, 2, 0, gl.RGBA, gl.FLOAT, path);
  const petalTexture = texture(gl.NEAREST);
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.RGBA32F,
    PETALS,
    2,
    0,
    gl.RGBA,
    gl.FLOAT,
    new Float32Array([
      ...petals.flatMap(({ turn, rise, size, curl }) => [turn, rise, size, curl]),
      ...petals.flatMap(({ delay, seed: s, lift }) => [delay, s, lift, 0]),
    ]),
  );
  const MAP = fine ? 1024 : 768;
  const shade = texture(gl.NEAREST);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, MAP, MAP);
  const shadeTarget = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, shadeTarget);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shade, 0);
  gl.drawBuffers([gl.NONE]);

  // The glow is gathered small, twice: once near and once far.
  const targets = [0, 1, 2, 3].map(() => ({
    image: texture(gl.LINEAR),
    target: gl.createFramebuffer(),
    w: 1,
    h: 1,
  }));
  const glowDepth = gl.createRenderbuffer();
  const resize = (w: number, h: number) => {
    targets.forEach((t, i) => {
      const k = i < 2 ? 4 : 16;
      t.w = Math.max(2, Math.round(w / k));
      t.h = Math.max(2, Math.round(h / k));
      gl.bindTexture(gl.TEXTURE_2D, t.image);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, t.w, t.h, 0, gl.RGBA, gl.HALF_FLOAT, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, t.target);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t.image, 0);
      if (i) return;
      gl.bindRenderbuffer(gl.RENDERBUFFER, glowDepth);
      gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, t.w, t.h);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, glowDepth);
    });
  };

  const moonZ = unit([-0.42, 0.62, 0.66]);
  const moonX = unit(cross([0, 1, 0], moonZ));
  const moonY = cross(moonZ, moonX);
  const lights = new Float32Array(7 * 4);
  let lost = false;
  canvas.addEventListener('webglcontextlost', () => (lost = true));

  return {
    name: 'light',
    get lost() {
      return lost || gl.isContextLost();
    },
    paint({ width, height, dpr, time, words }: Sky, blooms: Bloom[]) {
      const w = Math.round(width * dpr),
        h = Math.round(height * dpr);
      if (canvas.width !== w || canvas.height !== h || targets[0].w < 2) {
        canvas.width = w;
        canvas.height = h;
        resize(w, h);
      }
      if (targets[0].w === 1) resize(w, h);

      const use = (program: Program, bloom?: Bloom, flat = false) => {
        const { id, at } = program;
        gl.useProgram(id);
        gl.uniform1i(at.u_path, 0);
        gl.uniform1i(at.u_petals, 1);
        gl.uniform1i(at.u_shade, 2);
        gl.uniform1i(at.u_from, 3);
        gl.uniform2f(at.u_size, width, height);
        gl.uniform1f(at.u_flat, flat ? 1 : 0);
        gl.uniform3fv(at.u_moonX, moonX);
        gl.uniform3fv(at.u_moonY, moonY);
        gl.uniform3fv(at.u_moonZ, moonZ);
        if (bloom) {
          gl.uniform3f(at.u_where, bloom.x, bloom.y, bloom.reach);
          gl.uniform2f(at.u_lean, bloom.leanX, bloom.leanY);
          gl.uniform1f(at.u_angle, bloom.stroke.angle);
          gl.uniform1f(at.u_fall, bloom.fall);
          gl.uniform1f(at.u_age, bloom.live ? bloom.held : bloom.age);
          gl.uniform1f(at.u_live, bloom.live ? 1 : 0);
          gl.uniform1f(at.u_rate, bloom.rate);
          gl.uniform1f(at.u_raise, bloom.raise);
          gl.uniform1f(at.u_point, bloom.stroke.point);
        }
        return at;
      };
      const load = (bloom: Bloom) => {
        const { data } = bloom.stroke;
        path.set(data);
        for (let i = 0; i < SAMPLES; i++) {
          const a = Math.max(0, i - 2) * 4,
            b = Math.min(SAMPLES - 1, i + 2) * 4;
          const dx = data[b] - data[a],
            dy = data[b + 1] - data[a + 1];
          const l = Math.hypot(dx, dy) || 1;
          path[(SAMPLES + i) * 4] = dx / l;
          path[(SAMPLES + i) * 4 + 1] = dy / l;
        }
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, pathTexture);
        gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, SAMPLES, 2, gl.RGBA, gl.FLOAT, path);
        for (let i = 0; i < PETALS; i++) {
          now[i * 2] = bloom.heads[i];
          now[i * 2 + 1] = bloom.live ? bloom.held : (bloom.age - petals[i].delay) * bloom.rate;
        }
        // The first petal has been burning since the hand landed.
        if (!bloom.live) now[1] = bloom.age + bloom.stroke.seconds;
        gl.bindBuffer(gl.ARRAY_BUFFER, nowBuffer);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, now);
        const { angle } = bloom.stroke;
        const [cx, sx, cy, sy] = [
          Math.cos(bloom.leanX),
          Math.sin(bloom.leanX),
          Math.cos(bloom.leanY),
          Math.sin(bloom.leanY),
        ];
        for (let k = 0; k < 7; k++) {
          const s = bloom.heads[0] * (0.1 + (0.9 * k) / 6);
          const o = Math.round(s * (SAMPLES - 1)) * 4;
          const x = data[o] * Math.cos(angle) - data[o + 1] * Math.sin(angle),
            y = data[o] * Math.sin(angle) + data[o + 1] * Math.cos(angle),
            z = 0.09 + bloom.raise * (0.58 - 0.3 * Math.min(1, x * x + y * y));
          const x1 = x * cx + z * sx,
            z1 = -x * sx + z * cx;
          // The bead lights the petals it passes.
          const behind = bloom.run - s;
          const bead =
            bloom.bead * (behind > 0 ? Math.exp(-behind * 7) : Math.exp(-((behind / 0.1) ** 2)));
          lights.set(
            [
              x1,
              y * cy - z1 * sy,
              y * sy + z1 * cy,
              0.034 * bloom.light * (1 - 0.12 * bloom.bead + 1.5 * bead),
            ],
            k * 4,
          );
        }
      };
      const drawPetals = (count: number) => {
        const { cloth, count: corners } = count > 1 ? copies : thread;
        gl.bindVertexArray(cloth);
        gl.drawElementsInstanced(gl.TRIANGLES, corners, gl.UNSIGNED_SHORT, 0, count);
      };
      const drawFlower = (bloom: Bloom, glow: boolean) => {
        const at = use(petal, bloom);
        gl.uniform4fv(at.u_lights, lights);
        gl.uniform1f(at.u_glow, glow ? 1 : 0);
        gl.uniform1f(at.u_moon, 1);
        gl.uniform1f(at.u_flare, 0.6 + 0.4 * bloom.light);
        gl.uniform1f(at.u_ember, bloom.live ? 0 : 0.105 * Math.min(1, bloom.core / 1.5));
        gl.uniform1f(at.u_flicker, bloom.flicker);
        gl.uniform2f(at.u_run, bloom.run, bloom.bead);
        if (!bloom.live) {
          gl.uniform1f(at.u_own, 0);
          drawPetals(PETALS);
        }
        gl.uniform1f(at.u_own, 1);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, glow ? gl.ONE : gl.ONE_MINUS_SRC_COLOR);
        gl.depthMask(false);
        drawPetals(1);
        gl.depthMask(true);
        gl.disable(gl.BLEND);
      };
      const drawSparks = (bloom: Bloom, strength: number, thick: number) => {
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE);
        gl.depthMask(false);
        const burning = bloom.live || bloom.age < bloom.stroke.seconds / bloom.rate + 1.4;
        if (burning && !bloom.fall) {
          let at = use(spark, bloom);
          gl.uniform1f(at.u_seconds, bloom.stroke.seconds);
          gl.uniform1f(at.u_idle, 0);
          gl.uniform1f(at.u_strength, strength);
          gl.uniform1f(at.u_wide, thick);
          gl.uniform1f(at.u_shown, bloom.shown);
          gl.bindVertexArray(quad);
          gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, bloom.live ? 220 : fine ? 2400 : 1200);
          at = use(tip, bloom);
          gl.uniform1f(at.u_strength, strength);
          gl.uniform1f(at.u_wide, Math.max(1, thick * 0.7));
          gl.bindVertexArray(tips);
          gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, bloom.live ? 1 : PETALS);
        }
        if (!bloom.live && !bloom.fall && bloom.drift) {
          const at = use(spark, bloom);
          gl.uniform1f(at.u_age, bloom.age);
          gl.uniform1f(at.u_rate, 1);
          gl.uniform1f(at.u_idle, 1);
          gl.uniform1f(at.u_strength, strength);
          gl.uniform1f(at.u_wide, thick * 0.9);
          gl.uniform1f(at.u_shown, bloom.shown);
          gl.bindVertexArray(quad);
          gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, 34);
        }
        gl.depthMask(true);
        gl.disable(gl.BLEND);
      };
      const cover = () => {
        gl.bindVertexArray(quad);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      };
      const attach = () => {
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, petalTexture);
        gl.activeTexture(gl.TEXTURE2);
        gl.bindTexture(gl.TEXTURE_2D, null);
      };

      // Light for the glow, gathered small.
      attach();
      gl.enable(gl.DEPTH_TEST);
      gl.bindFramebuffer(gl.FRAMEBUFFER, targets[0].target);
      gl.viewport(0, 0, targets[0].w, targets[0].h);
      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      for (const bloom of blooms) {
        load(bloom);
        gl.clear(gl.DEPTH_BUFFER_BIT);
        drawFlower(bloom, true);
        drawSparks(bloom, 1.5, 2.6);
      }
      gl.disable(gl.DEPTH_TEST);
      const pass = (from: number, to: number, x: number, y: number) => {
        const at = use(blur);
        gl.bindFramebuffer(gl.FRAMEBUFFER, targets[to].target);
        gl.viewport(0, 0, targets[to].w, targets[to].h);
        gl.activeTexture(gl.TEXTURE3);
        gl.bindTexture(gl.TEXTURE_2D, targets[from].image);
        gl.uniform2f(at.u_step, x / targets[from].w, y / targets[from].h);
        cover();
      };
      const tight = dpr > 1.5 ? 1.5 : 1;
      pass(0, 1, tight, 0);
      pass(1, 0, 0, tight);
      pass(0, 2, 2.2, 0);
      pass(2, 3, 0, 1.2);
      pass(3, 2, 1.6, 0);
      pass(2, 3, 0, 1.6);

      // The sky, then each flower with its own moonlight.
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, w, h);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const at = use(sky);
      const last = blooms[blooms.length - 1];
      gl.uniform1f(at.u_smoke, last ? last.smoke : 0);
      gl.uniform1f(at.u_time, time);
      gl.uniform4fv(at.u_words, words);
      if (last) gl.uniform3f(at.u_puff, last.x, last.y, last.reach);
      cover();
      for (const bloom of blooms) {
        load(bloom);
        if (!bloom.live) {
          gl.activeTexture(gl.TEXTURE2);
          gl.bindTexture(gl.TEXTURE_2D, null);
          gl.bindFramebuffer(gl.FRAMEBUFFER, shadeTarget);
          gl.viewport(0, 0, MAP, MAP);
          gl.enable(gl.DEPTH_TEST);
          gl.clear(gl.DEPTH_BUFFER_BIT);
          gl.uniform1f(use(petal, bloom, true).u_own, 0);
          drawPetals(PETALS);
        }
        gl.activeTexture(gl.TEXTURE2);
        gl.bindTexture(gl.TEXTURE_2D, shade);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, w, h);
        gl.enable(gl.DEPTH_TEST);
        gl.clear(gl.DEPTH_BUFFER_BIT);
        drawFlower(bloom, false);
        drawSparks(bloom, 1, 1.15);
      }
      gl.disable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR);
      const glow = use(add);
      gl.activeTexture(gl.TEXTURE3);
      for (const [i, strength] of [
        [0, 0.5],
        [3, 0.95],
      ]) {
        gl.bindTexture(gl.TEXTURE_2D, targets[i].image);
        gl.uniform1f(glow.u_strength, strength);
        cover();
      }
      gl.disable(gl.BLEND);
      gl.bindVertexArray(null);
    },
  };
}
