// A clearing at the end of the day, painted with WebGL2. Fur and grass are separate ribbons, lit at their corners.
import type { V3 } from './math';
import { STRIDE, dice, type Creature, type Thing } from './sculpt';
import { BRAND, MADE, MADE_PAINT, type Item, type Solid } from './wood';

/** The most bones a creature can have. */
export const BONES = 24;
const MAP = 1024;
/** The ground that remembers footsteps: its size in units, and in dots. */
export const FIELD = { width: 9, depth: 6, w: 216, h: 144 };

/** How the coat of a creature behaves. */
export interface Coat {
  /** How far hairs stand off the body, how heavy they hang, how wavy they are, how firmly locks hold together. */
  lift: number;
  weight: number;
  wave: number;
  hold: number;
  /** Size of a lock, width of a hair, and how much the coat adds to the body's shadow. */
  lock: number;
  width: number;
  depth: number;
  rows: number;
}
export interface Actor {
  body: number;
  size: number;
  /** Twelve numbers per bone: where it is now, and where the hair still thinks it is. */
  now: Float32Array;
  late: Float32Array;
  /** 0 calm, 1 every hair on end. */
  fright: number;
  /** Up to four round things that press into the coat. */
  touches: Float32Array;
  /** Bends closed eyes into a smile, and how open they are. */
  joy: number;
  open: number;
  /** Round things nearby that block and reflect light. */
  balls: Float32Array;
  glows: Float32Array;
}
export interface Picture {
  width: number;
  height: number;
  dpr: number;
  look: Float32Array;
  eye: V3;
  /** Pixels per unit at a distance of one. */
  focal: number;
  time: number;
  actors: Actor[];
  /** Pressed grass, one byte for each dot. */
  ground: Uint8Array;
  /** Small lights hanging in the air: place and size, brightness in the fourth number of each pair. */
  sparks: Float32Array;
  /** Things somebody made, and the two colours along the edges of a board. */
  items?: Item[];
  bands?: [V3, V3];
  /** Where a box stands on its table (middle and half size), and how far a drawing has come. */
  foot?: [number, number, number, number];
  drawn?: number;
  /** Where the clearing stops: left, right, back and front. */
  ends?: [number, number, number, number];
  /** How high it goes, if something is above it. */
  high?: number;
  /** In this light nobody has any fur: a place, and how far it reaches. */
  lantern?: [number, number, number, number];
  /** A small warm light that falls on everything: a place, and how bright it is. */
  lamp?: [number, number, number, number];
  /** 1 at the end of the day, 0 at night. */
  day?: number;
  /** In a room there is no sky, only this colour behind everything. */
  room?: V3;
  /** Somebody else who paints in the same picture: first the shadows, then the things, then what can be seen through. */
  guest?: (when: 'shade' | 'made' | 'glass', picture: Picture) => void;
}

const HEAD = `#version 300 es
precision highp float;
precision highp int;
precision highp sampler2DShadow;
uniform mat4 u_look, u_sun;
uniform vec3 u_eye;
uniform sampler2DShadow u_shade;
uniform vec4 u_balls[6];
uniform vec3 u_glows[6];
uniform float u_time, u_focal;
uniform vec2 u_lens;
const vec3 SUN = normalize(vec3(0.62, 0.46, -0.52));
const vec3 KEY = normalize(vec3(-0.30, 0.62, 0.72));
uniform float u_day;
uniform vec4 u_ends, u_lantern, u_lamp;
uniform float u_high;
#define SUNLIGHT (vec3(4.9, 3.15, 1.55) * u_day)
#define KEYLIGHT mix(vec3(0.060, 0.085, 0.130), vec3(1.02, 0.98, 0.86), u_day)
const vec3 ABOVE = vec3(0.100, 0.170, 0.150);
const vec3 BELOW = vec3(0.034, 0.056, 0.026);
// The sun finds its way through the leaves: one wide pool of light, and crumbs around it.
float dapple(vec3 p) {
  vec3 q = p - vec3(0.35, 0.72, 0.0);
  vec2 g = vec2(dot(q, vec3(-0.643, 0.0, -0.766)), dot(q, vec3(-0.378, 0.870, 0.317)));
  g += 0.012 * vec2(sin(u_time * 0.31), cos(u_time * 0.23));
  float leaves = sin(g.x * 5.1 + 1.7 * sin(g.y * 3.3)) * sin(g.y * 5.9 + 1.3 * sin(g.x * 4.1));
  float pool = smoothstep(1.32, 0.80, length(g / vec2(1.02, 1.12)) + leaves * 0.10);
  return max(pool, 0.6 * smoothstep(0.62, 0.90, leaves)) * 0.97 + 0.03;
}
float sunlit(vec3 p) {
  vec3 q = (u_sun * vec4(p, 1.0)).xyz * 0.5 + 0.5;
  float way = dapple(p);
  if (any(lessThan(q, vec3(0.0))) || any(greaterThan(q, vec3(1.0)))) return way;
  const float e = 1.5 / ${MAP}.0;
  return way * 0.25 * (texture(u_shade, q + vec3(e, e * 0.4, 0.0)) + texture(u_shade, q + vec3(-e * 0.4, e, 0.0))
    + texture(u_shade, q + vec3(-e, -e * 0.4, 0.0)) + texture(u_shade, q + vec3(e * 0.4, -e, 0.0)));
}
// Light from everywhere else: the sky, the ground, and whatever large round thing stands close.
vec3 around(vec3 p, vec3 n, out float open) {
  vec3 c = mix(BELOW, ABOVE, n.y * 0.5 + 0.5) * mix(0.30, 1.0, u_day);
  open = 1.0;
  for (int i = 0; i < 6; i++) {
    float r = u_balls[i].w;
    if (r <= 0.0) continue;
    vec3 d = u_balls[i].xyz - p;
    float l2 = dot(d, d), s = min(1.0, r * r / l2);
    float face = clamp(dot(n, d) / sqrt(l2) * 0.6 + 0.4, 0.0, 1.0) * s;
    open *= 1.0 - 0.72 * face;
    c += u_glows[i] * face * mix(0.25, 1.0, u_day);
  }
  return c * open;
}
vec3 lamplight(vec3 p, vec3 n) {
  if (u_lamp.w <= 0.0) return vec3(0.0);
  vec3 d = u_lamp.xyz - p;
  float l2 = dot(d, d);
  return vec3(1.0, 0.60, 0.25) * u_lamp.w * max(0.0, dot(n, d) / sqrt(l2) * 0.72 + 0.28) / (0.045 + l2);
}
bool beyond(vec3 p) { return p.x < u_ends.x || p.x > u_ends.y || p.z < u_ends.z || p.z > u_ends.w; }
// How far outside the lantern's light something is, seen from here. Below zero its fur is gone.
float dark(vec3 p) {
  if (u_lantern.w <= 0.0) return 1.0;
  vec3 way = normalize(u_lantern.xyz - u_eye), d = p - u_eye;
  float off = length(d - way * dot(d, way)) * length(u_lantern.xyz - u_eye) / max(dot(d, way), 0.1);
  return off - u_lantern.w + 0.020 * sin(p.x * 23.0 + p.z * 9.0) + 0.016 * sin(p.y * 31.0 + 1.7 * sin(p.x * 17.0));
}
// What lies far behind: dark leaves, a meadow in the haze, and the low sun to the right.
vec3 air(vec3 d) {
  float turn = atan(d.x, -d.z), high = d.y / length(d.xz);
  vec3 c = mix(vec3(0.0110, 0.0370, 0.0280), vec3(0.0026, 0.0110, 0.0094), smoothstep(-0.09, 0.20, high));
  float side = exp(-pow((turn - 0.36) / 0.21, 2.0));
  c += vec3(0.250, 0.180, 0.044) * side * exp(-pow((high - 0.01) / 0.13, 2.0)) * 0.75;
  c += vec3(0.010, 0.027, 0.013) * exp(-pow((high + 0.075) / 0.045, 2.0)) * (0.7 + 2.0 * side);
  return mix(c * vec3(0.10, 0.13, 0.22) + vec3(0.0004, 0.0010, 0.0022), c, u_day);
}
vec3 haze(vec3 c, vec3 p) {
  float far = smoothstep(1.4, 6.5, length(p.xz - vec2(0.2, 0.4)));
  return mix(c, air(normalize(p - u_eye)), far * far * 0.96);
}
vec3 linear(vec3 c) { return c * c * (0.3 * c + 0.7); }
`;
/** From light to a picture: bright colours keep their hue, corners fall off a little. */
const LENS = `
uniform vec2 u_frame;
float grain(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float curve(float x) { return x * (2.51 * x + 0.03) / (x * (2.43 * x + 0.59) + 0.14); }
vec3 film(vec3 c) {
  vec2 o = gl_FragCoord.xy / u_frame - 0.5;
  c = max(c, 0.0) * (1.0 - 0.62 * dot(o, o));
  float m = max(c.r, max(c.g, c.b)) + 1e-5;
  c = mix(vec3(curve(c.r), curve(c.g), curve(c.b)), c / m * curve(m), 0.62);
  return pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2)) + (grain(gl_FragCoord.xy) - 0.5) / 128.0;
}`;
const SKIN = `
uniform vec4 u_now[${BONES * 3}];
uniform vec4 u_late[${BONES * 3}];
struct Bend { vec4 x, y, z; };
Bend bend(vec4 rows[${BONES * 3}], uvec4 b, vec4 w) {
  Bend m = Bend(vec4(0.0), vec4(0.0), vec4(0.0));
  for (int i = 0; i < 4; i++) {
    int k = int(b[i]) * 3;
    m.x += rows[k] * w[i]; m.y += rows[k + 1] * w[i]; m.z += rows[k + 2] * w[i];
  }
  return m;
}
vec3 put(Bend m, vec3 p) { return vec3(dot(m.x, vec4(p, 1.0)), dot(m.y, vec4(p, 1.0)), dot(m.z, vec4(p, 1.0))); }
vec3 steer(Bend m, vec3 d) { return vec3(dot(m.x.xyz, d), dot(m.y.xyz, d), dot(m.z.xyz, d)); }
`;

const HAIR = `${SKIN}
layout(location = 0) in vec4 a_root;     // place, length
layout(location = 1) in vec4 a_normal;   // direction off the body, openness
layout(location = 2) in vec4 a_lie;      // direction it lies in, chance
layout(location = 3) in vec4 a_lock;     // towards the middle of its lock, the lock's own number
layout(location = 4) in vec4 a_dark;     // colour at the root, width
layout(location = 5) in vec4 a_light;    // colour at the tip, chance
layout(location = 6) in uvec4 a_bones;
layout(location = 7) in vec4 a_weights;
uniform float u_rows, u_fright, u_thick, u_depth, u_grown;
uniform vec4 u_coat;    // lift, weight, wave, hold
uniform vec2 u_size;    // of a lock, of a hair
uniform vec4 u_touch[4];
out vec3 v_colour;
out float v_cover;
void main() {
  float t = float(gl_VertexID >> 1) / (u_rows - 1.0), side = float(gl_VertexID & 1) * 2.0 - 1.0;
  Bend now = bend(u_now, a_bones, a_weights), late = bend(u_late, a_bones, a_weights);
  vec3 root = put(now, a_root.xyz);
  vec3 n = normalize(steer(now, a_normal.xyz));
  vec3 v = normalize(u_eye - root);
  float out_ = dark(root);
  if (dot(n, v) < -0.42 || out_ < 0.0 || root.x < u_ends.x || root.x > u_ends.y || root.z < u_ends.z || root.y > u_high) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  vec3 lie = normalize(steer(now, a_lie.xyz) + 1e-5);
  vec3 lock = steer(now, a_lock.xyz) * u_size.x;
  float long_ = a_root.w * u_grown * smoothstep(-0.02, 0.05, out_), stiff = 1.0 - u_fright;
  vec3 lag = put(late, a_root.xyz) - root;
  float name = a_lock.w * 9.0;
  // Hair stands up when its owner is startled.
  vec3 dir = normalize(n * (u_coat.x + 1.5 * u_fright) + lie * mix(1.0, 0.25, u_fright));
  float air = sin(u_time * 1.3 + root.x * 2.1 + root.y * 1.3) + 0.6 * sin(u_time * 2.7 + root.z * 3.0 + name);
  vec3 pull = vec3(0.0, -u_coat.y * stiff, 0.0) * min(1.0, long_ * 6.0) + vec3(0.055, 0.0, 0.02) * air * min(1.0, long_ * 5.0);
  pull += lag / max(long_, 0.03) * 1.15;
  vec3 d = (dir * t + pull * t * t * 0.6) * long_;
  float wave = u_coat.z * long_ * t;
  d += (lie.yzx * sin(t * 5.0 + name) + n * cos(t * 5.0 + name * 1.7)) * wave * stiff;
  float held = u_coat.w * min(1.0, long_ * 1.3 / u_size.x);
  d += lock * pow(t, 1.4) * held;
  float reach = long_ * t;
  d *= min(1.0, reach * 1.04 / max(length(d), 1e-5));
  vec3 p = root + d;
  float press = 1.0;
  for (int i = 0; i < 4; i++) {
    vec3 o = p - u_touch[i].xyz;
    float l = length(o), r = u_touch[i].w;
    if (l < r) { p = u_touch[i].xyz + o / max(l, 1e-4) * r; press = min(press, 0.62 + 0.38 * l / r); }
  }
  p.y = max(p.y, 0.012);
  vec3 way = normalize(dir + pull * t * 1.2 + lock * held / max(long_, 0.01) * 0.6);
  vec4 clip = u_look * vec4(p, 1.0);
  float width = a_dark.w * u_size.y * u_grown * u_thick * (1.0 - 0.82 * t * t);
  float pixels = width * u_focal / clip.w;
  float wide = max(pixels, 0.85);
  v_cover = min(1.0, pixels / wide);
  p += normalize(cross(way, p - u_eye)) * side * wide * clip.w / u_focal * 0.5;
  gl_Position = u_look * vec4(p, 1.0);

  // Light.
  vec3 view = normalize(u_eye - p);
  vec3 soft = normalize(mix(n, way, 0.28));
  float open, sun = sunlit(p + n * 0.02 + SUN * (0.02 + u_depth * 1.4));
  vec3 sky = around(p, soft, open);
  float deep = mix(0.40, 1.0, smoothstep(0.0, 0.8, t)) * mix(0.40, 1.0, a_normal.w) * press;
  vec3 cloth = linear(mix(a_dark.rgb, a_light.rgb, smoothstep(0.05, 0.75, t)));
  float across = sqrt(max(0.0, 1.0 - pow(dot(way, SUN), 2.0)));
  float facing = smoothstep(-0.30, 0.95, dot(soft, SUN));
  vec3 c = cloth * SUNLIGHT * sun * facing * mix(0.55, 1.0, across);
  c += cloth * KEYLIGHT * smoothstep(-0.45, 1.0, dot(soft, KEY)) * open;
  c += cloth * sky * 1.7 + cloth * lamplight(p, soft);
  // Hairs at the edge of the lantern's light glow like embers.
  c += vec3(1.0, 0.36, 0.08) * 0.9 * exp(-out_ * out_ * 900.0) * step(0.001, u_lantern.w);
  // The low sun shines through the outermost hairs.
  float edge = pow(1.0 - max(0.0, dot(n, view)), 2.2), against = pow(max(0.0, dot(-view, SUN) * 0.5 + 0.5), 3.0);
  c += (cloth * 1.5 + 0.10) * SUNLIGHT * sun * edge * against * 1.5 * t;
  vec3 h = normalize(SUN + view), k = normalize(KEY + view);
  float gloss = pow(max(0.0, 1.0 - pow(dot(way, h), 2.0)), 40.0) * sun * facing + 0.24 * pow(max(0.0, 1.0 - pow(dot(way, k), 2.0)), 26.0);
  c += (cloth + 0.07) * gloss * 0.26 * SUNLIGHT * t;
  v_colour = haze(c * deep, p);
}`;
const HAIR_PAINT = `
in vec3 v_colour;
in float v_cover;
out vec4 o_colour;
void main() { o_colour = vec4(film(v_colour), v_cover); }`;

const BODY = `${SKIN}
layout(location = 0) in vec3 a_at;
layout(location = 1) in vec3 a_normal;
layout(location = 2) in vec4 a_tint;
layout(location = 3) in uvec4 a_bones;
layout(location = 4) in vec4 a_weights;
uniform float u_swell, u_joy, u_flat;
uniform vec4 u_lid;    // the middle of an eye, and its width
out vec3 v_at, v_normal, v_rest;
out vec4 v_tint;
void main() {
  Bend now = bend(u_now, a_bones, a_weights);
  vec3 at = a_at;
  if (u_lid.w > 0.0) { float x = (at.x - u_lid.x) / u_lid.w; at.y += u_joy * u_lid.w * (0.55 - 0.9 * x * x) / max(0.12, 1.0); }
  v_rest = a_at;
  v_normal = normalize(steer(now, a_normal));
  v_at = put(now, at) + v_normal * u_swell;
  v_tint = a_tint;
  gl_Position = (u_flat > 0.5 ? u_sun : u_look) * vec4(v_at, 1.0);
}`;
const BODY_PAINT = `
in vec3 v_at, v_normal, v_rest;
in vec4 v_tint;
uniform float u_flat, u_open;
uniform int u_finish;   // 0 under the hair, 1 eye, 2 thread, 3 cloth, 4 gold, 5 bare skin
uniform vec4 u_bag;     // the middle of the bag's flap
out vec4 o_colour;
void main() {
  if (v_at.x < u_ends.x || v_at.x > u_ends.y || v_at.z < u_ends.z || v_at.y > u_high) discard;
  if (u_flat > 0.5) { o_colour = vec4(1.0); return; }
  if (u_finish == 0 && dark(v_at) < 0.0) discard;
  vec3 n = normalize(v_normal), v = normalize(u_eye - v_at);
  vec3 cloth = linear(v_tint.rgb);
  float open, sun = sunlit(v_at + n * 0.03);
  if (u_finish == 3) {
    // Woven canvas with a line of stitches just inside the edge of the flap.
    vec2 q = v_rest.xy - u_bag.xy;
    float weave = sin(v_rest.x * 900.0) * sin(v_rest.y * 900.0);
    cloth *= 1.0 + 0.16 * weave;
    vec2 e = abs(q) - vec2(0.118, 0.060);
    float line = max(e.x, e.y) + min(length(max(e + 0.022, 0.0)), 1.0) * 0.0;
    float seam = smoothstep(0.0045, 0.0025, abs(line)) * step(q.y, 0.052) * step(0.0, v_rest.z - u_bag.z);
    float run = abs(e.x) < abs(e.y) ? q.y : q.x;
    cloth = mix(cloth, vec3(0.80, 0.72, 0.52), seam * step(0.34, fract(run * 46.0)));
  }
  vec3 sky = around(v_at, n, open);
  float facing = max(0.0, dot(n, SUN)), ao = mix(0.25, 1.0, v_tint.a);
  vec3 c = cloth * (SUNLIGHT * sun * facing + KEYLIGHT * smoothstep(-0.4, 1.0, dot(n, KEY)) * open + sky * 1.7 + lamplight(v_at, n)) * ao;
  vec3 r = reflect(-v, n);
  float fresnel = pow(1.0 - max(0.0, dot(n, v)), 4.0);
  // What a shiny thing sees: the bright sky between the trees, and the sun.
  float gap = smoothstep(0.35, 0.95, dot(r, normalize(vec3(-0.35, 0.72, 0.60))));
  if (u_finish == 0) c = c * 0.5 + vec3(1.0, 0.34, 0.07) * exp(-pow(dark(v_at) * 34.0, 2.0)) * step(0.001, u_lantern.w);
  if (u_finish == 1) {
    // One round window of light, and a warm glow at the other side.
    float window = smoothstep(0.80, 0.86, dot(r, normalize(vec3(-0.34, 0.58, 0.74))));
    c = cloth * (0.5 + 2.2 * smoothstep(0.1, 0.9, -r.y)) + vec3(0.05, 0.08, 0.06) * smoothstep(0.0, 1.0, r.y) + vec3(1.5, 1.45, 1.3) * window * smoothstep(0.35, 0.75, u_open) + vec3(0.06, 0.09, 0.07) * fresnel;
  }
  if (u_finish == 3) c += vec3(0.30, 0.34, 0.60) * fresnel * 0.35 * open + SUNLIGHT * sun * pow(max(0.0, dot(r, SUN)), 14.0) * 0.05;
  if (u_finish == 4) {
    vec3 room = mix(vec3(0.22, 0.20, 0.10), vec3(0.95, 0.88, 0.62), smoothstep(-0.4, 0.8, r.y)) + vec3(1.0) * gap * 1.6 + SUNLIGHT * smoothstep(0.7, 1.0, dot(r, SUN)) * sun;
    c = cloth * room * 1.2;
  }
  // Velvet: brighter where it turns away, with one broad soft highlight.
  if (u_finish == 5) c += vec3(0.70, 0.74, 0.66) * gap * gap * 0.07 + (SUNLIGHT * sun * 0.10 + sky * 0.9) * pow(1.0 - max(0.0, dot(n, v)), 2.0);
  o_colour = vec4(film(haze(c, v_at)), 1.0);
}`;

/** The far side of a body that the lantern has opened, seen from inside: the back of the cloth the fur is woven into. */
const LINING = `
in vec3 v_at, v_normal, v_rest;
in vec4 v_tint;
out vec4 o_colour;
void main() {
  if (gl_FrontFacing || dark(v_at) > 0.0) discard;
  vec3 n = -normalize(v_normal), v = normalize(u_eye - v_at);
  // It lies behind everything that is in there, even behind what belongs to another limb.
  vec4 far = u_look * vec4(v_at - v * 0.4, 1.0);
  gl_FragDepth = far.z / far.w * 0.5 + 0.5;
  vec2 threads = vec2(v_rest.x + v_rest.z, v_rest.y) * 330.0;
  float weave = sin(threads.x) * sin(threads.y) * smoothstep(1.7, 0.7, max(fwidth(threads.x), fwidth(threads.y)));
  vec3 cloth = mix(linear(v_tint.rgb), vec3(0.24, 0.125, 0.06), 0.62) * (1.0 + 0.18 * weave);
  vec3 c = cloth * (KEYLIGHT * 0.25 + lamplight(v_at, n)) * mix(0.4, 1.0, v_tint.a) * 0.34;
  o_colour = vec4(film(haze(c, v_at)), 1.0);
}`;

const FIELD_AT = `
uniform sampler2D u_ground;
float pressed(vec2 p) { return textureLod(u_ground, p / vec2(${FIELD.width}.0, ${FIELD.depth}.0) + 0.5, 0.0).r; }
float lumps(vec2 p) { return sin(p.x * 1.7 + sin(p.y * 1.3) * 1.4) * sin(p.y * 1.9 + 1.0) * 0.5 + 0.5; }
`;
const GRASS = `${FIELD_AT}
layout(location = 0) in vec4 a_root;    // place on the ground, height, chance
uniform float u_rows, u_thick;
out vec3 v_colour;
out float v_cover;
float dieFrom(float n) { return fract(sin(n * 91.7 + 47.3) * 43758.5453); }
void main() {
  float t = float(gl_VertexID >> 1) / (u_rows - 1.0), side = float(gl_VertexID & 1) * 2.0 - 1.0;
  float a = a_root.w * 6.2832, b = dieFrom(a_root.w * 77.0 + a_root.x);
  if (beyond(vec3(a_root.x, 0.0, a_root.y))) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  float flat_ = pressed(a_root.xy);
  float high = a_root.z * (1.0 - 0.80 * flat_) * (0.75 + 0.5 * lumps(a_root.xy * 1.4));
  vec3 root = vec3(a_root.x, 0.0, a_root.y);
  float air = sin(u_time * 1.1 + root.x * 1.7 + root.z) * 0.10 + sin(u_time * 2.3 + root.x * 3.1) * 0.04;
  vec3 tilt = vec3(cos(a) * (0.42 + 1.1 * flat_) + air, 0.0, sin(a) * (0.42 + 1.1 * flat_));
  vec3 p = root + (vec3(0.0, 1.0, 0.0) * t + tilt * t * t * 0.8) * high;
  vec3 way = normalize(vec3(0.0, 1.0, 0.0) + tilt * t * 1.6);
  vec4 clip = u_look * vec4(p, 1.0);
  float width = 0.0062 * u_thick * (0.7 + 0.6 * b) * (1.0 - 0.8 * t * t), pixels = width * u_focal / clip.w, wide = max(pixels, 0.85);
  v_cover = min(1.0, pixels / wide);
  p += normalize(cross(way, p - u_eye)) * side * wide * clip.w / u_focal * 0.5;
  gl_Position = u_look * vec4(p, 1.0);
  vec3 up = normalize(vec3(way.x * 0.7, 1.0, way.z * 0.7)), view = normalize(u_eye - p);
  float open, sun = sunlit(p + vec3(0.0, 0.02, 0.0));
  vec3 sky = around(p, up, open);
  vec3 leaf = mix(vec3(0.007, 0.026, 0.012), mix(vec3(0.022, 0.088, 0.036), vec3(0.082, 0.120, 0.024), b * lumps(root.xz * 0.9 + 3.0)), t);
  float across = sqrt(max(0.0, 1.0 - pow(dot(way, SUN), 2.0))), against = pow(max(0.0, dot(-view, SUN) * 0.5 + 0.5), 3.0);
  vec3 c = leaf * (SUNLIGHT * sun * (0.26 + 0.35 * across) + KEYLIGHT * 0.75 * open + sky * 1.9 + lamplight(p, up) * 1.5);
  c += sqrt(leaf) * SUNLIGHT * sun * against * t * t * 0.20;
  v_colour = haze(c * mix(0.35, 1.0, t) * mix(1.0, 0.72, flat_), p);
}`;
const FLOOR = `${FIELD_AT}
layout(location = 0) in vec2 a_corner;
out vec3 v_at;
void main() {
  // Only as far as the haze lets anyone see.
  v_at = vec3(a_corner.x * 6.8 + 0.2, 0.0, a_corner.y * 6.8 + 0.4);
  gl_Position = u_look * vec4(v_at, 1.0);
}`;
const FLOOR_PAINT = `${FIELD_AT}
in vec3 v_at;
out vec4 o_colour;
void main() {
  if (beyond(v_at)) discard;
  float open, sun = sunlit(v_at + vec3(0.0, 0.03, 0.0));
  vec3 sky = around(v_at, vec3(0.0, 1.0, 0.0), open);
  float far = smoothstep(1.0, 3.6, length(v_at.xz - vec2(0.2, 0.4)));
  vec3 leaf = mix(vec3(0.006, 0.022, 0.010), vec3(0.026, 0.074, 0.026) * (0.6 + 0.7 * lumps(v_at.xz * 1.3)), 0.25 + 0.75 * far);
  vec3 c = leaf * (SUNLIGHT * sun * 0.42 + KEYLIGHT * 0.6 * open + sky * 1.6 + lamplight(v_at, vec3(0.0, 1.0, 0.0)) * 1.4);
  o_colour = vec4(film(haze(c, v_at)), 1.0);
}`;

const SHEET = `
layout(location = 0) in vec2 a_corner;
out vec2 v_uv;
void main() { v_uv = a_corner * 0.5 + 0.5; gl_Position = vec4(a_corner, 0.9999, 1.0); }`;
const SKY = `
in vec2 v_uv;
uniform mat4 u_back;    // from the picture to the world
out vec4 o_colour;
float cell(float n) { return fract(sin(n * 91.7 + 47.3) * 43758.5453); }
void main() {
  vec4 end = u_back * vec4(v_uv * 2.0 - 1.0, 1.0, 1.0);
  vec3 d = normalize(end.xyz / end.w - u_eye);
  // Trees far out of focus, and the light that finds its way between them.
  float turn = atan(d.x, -d.z), high = d.y / length(d.xz);
  vec3 c = air(d);
  float feet = smoothstep(-0.085, -0.045, high);
  for (int i = 0; i < 11; i++) {
    float k = float(i), x = -0.52 + 0.105 * k + 0.07 * cell(k), w = 0.008 + 0.016 * cell(k + 7.0);
    float trunk = smoothstep(w * 1.7, w * 0.2, abs(turn - x - (0.10 * cell(k + 3.0) - 0.05) * high)) * feet;
    c *= 1.0 - (0.28 + 0.34 * cell(k + 5.0)) * trunk;
  }
  // Light falls in broad slanted shafts from the upper right.
  float slant = turn * 0.80 - high * 0.60;
  float shaft = pow(0.5 + 0.5 * sin(slant * 31.0 + 1.1 + 0.7 * sin(slant * 13.0)), 3.0) * smoothstep(-0.10, 0.22, high) * smoothstep(-0.25, 0.30, turn);
  c += vec3(0.060, 0.052, 0.018) * shaft * u_day;
  for (int i = 0; i < 44; i++) {
    float k = float(i), size = cell(k + 53.0);
    vec2 at = vec2(-0.46 + 0.92 * cell(k + 11.0), -0.05 + 0.32 * pow(cell(k + 31.0), 1.25));
    at += vec2(sin(u_time * 0.11 + k), cos(u_time * 0.13 + k * 2.0)) * 0.002;
    float r = 0.0035 + 0.0165 * size * size, l = length(vec2(turn, high) - at);
    float ring = smoothstep(r, r * 0.88, l) * (0.60 + 0.40 * smoothstep(r * 0.4, r, l));
    float near = exp(-pow((at.x - 0.34) / 0.22, 2.0));
    c += mix(vec3(0.014, 0.052, 0.030), vec3(0.46, 0.300, 0.075), near) * ring * (0.10 + 0.55 * cell(k + 71.0)) * (0.30 + near) * mix(0.16, 1.0, u_day);
  }
  o_colour = vec4(film(c), 1.0);
}`;

const SPARK = `
layout(location = 0) in vec2 a_corner;
layout(location = 1) in vec4 a_at;     // place, size
layout(location = 2) in vec4 a_look;   // colour, brightness
out vec2 v_corner;
out vec4 v_look;
void main() {
  vec4 clip = u_look * vec4(a_at.xyz, 1.0);
  v_corner = a_corner; v_look = a_look;
  clip.xy += a_corner * a_at.w * u_lens;
  gl_Position = clip;
}`;
const SPARK_PAINT = `
in vec2 v_corner;
in vec4 v_look;
out vec4 o_colour;
void main() {
  float d = length(v_corner);
  float k = exp(-d * d * 9.0) + 0.5 * exp(-d * 4.2) * (1.0 - d);
  o_colour = vec4(v_look.rgb * max(0.0, k) * v_look.a * step(d, 1.0), 0.0);
}`;

const CONTEXT: WebGLContextAttributes = {
  alpha: false,
  antialias: true,
  powerPreference: 'high-performance',
  failIfMajorPerformanceCaveat: true,
};
/** A canvas can only ever have one kind of context, so ask on a spare one. */
export function hasGPU() {
  const gl = document.createElement('canvas').getContext('webgl2', CONTEXT);
  if (!gl) return false;
  const about = gl.getExtension('WEBGL_debug_renderer_info');
  const name = String(gl.getParameter(about ? about.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(name);
}

const FINISH: Record<Thing['finish'], number> = { eye: 1, thread: 2, cloth: 3, gold: 4, skin: 5 };
export type Program = { id: WebGLProgram; at: Record<string, WebGLUniformLocation | null> };

export class Painter {
  private readonly programs: Record<
    'hair' | 'body' | 'grass' | 'floor' | 'sky' | 'spark' | 'made',
    Program
  >;
  private lining: Program | null = null;
  private readonly bodies: {
    /** Its buffers, to give back when somebody else takes its place. */
    own: WebGLBuffer[];
    coat: Coat;
    hairs: number;
    fur: WebGLVertexArrayObject;
    skin: {
      shape: WebGLVertexArrayObject;
      count: number;
      finish: number;
      lid: number[];
      bag: number[];
    }[];
  }[] = [];
  private readonly quad: WebGLVertexArrayObject;
  private readonly sparks: { shape: WebGLVertexArrayObject; buffer: WebGLBuffer };
  private readonly grass: { shape: WebGLVertexArrayObject; count: number };
  private readonly shade: { image: WebGLTexture; target: WebGLFramebuffer };
  private readonly ground: WebGLTexture;
  private readonly words: WebGLTexture;
  private readonly sun: Float32Array;
  /** How much of the hair and grass to draw, from 0 to 1. The rest gets a little thicker instead. */
  amount = 1;
  lost = false;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    readonly gl: WebGL2RenderingContext,
    blades: number,
  ) {
    canvas.addEventListener('webglcontextlost', () => (this.lost = true));
    this.programs = {
      hair: this.build(HAIR, HAIR_PAINT),
      body: this.build(BODY, BODY_PAINT),
      grass: this.build(GRASS, HAIR_PAINT),
      floor: this.build(FLOOR, FLOOR_PAINT),
      sky: this.build(SHEET, SKY),
      spark: this.build(SPARK, SPARK_PAINT),
      made: this.build(MADE, MADE_PAINT),
    };
    const square = this.buffer(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]));
    this.quad = gl.createVertexArray()!;
    gl.bindVertexArray(this.quad);
    gl.bindBuffer(gl.ARRAY_BUFFER, square);
    this.input(0, 2, gl.FLOAT, false, 0, 0);

    const spark = gl.createVertexArray()!;
    gl.bindVertexArray(spark);
    gl.bindBuffer(gl.ARRAY_BUFFER, square);
    this.input(0, 2, gl.FLOAT, false, 0, 0);
    const buffer = this.buffer(new Float32Array(8), gl.DYNAMIC_DRAW);
    this.input(1, 4, gl.FLOAT, false, 32, 0, 1);
    this.input(2, 4, gl.FLOAT, false, 32, 16, 1);
    this.sparks = { shape: spark, buffer };

    // Grass grows thickest around the two of them, and thins out into the haze.
    const roll = dice(3);
    const roots = new Float32Array(blades * 4);
    for (let i = 0; i < blades; i++) {
      const [turn, far] = [roll() * Math.PI * 2, 4.6 * Math.pow(roll(), 0.72)];
      roots.set(
        [
          0.2 + Math.cos(turn) * far * 1.25,
          0.3 + Math.sin(turn) * far,
          0.05 + 0.055 * roll(),
          roll(),
        ],
        i * 4,
      );
    }
    const field = gl.createVertexArray()!;
    gl.bindVertexArray(field);
    this.buffer(roots);
    this.input(0, 4, gl.FLOAT, false, 0, 0, 1);
    this.grass = { shape: field, count: blades };

    const image = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, image);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, MAP, MAP);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
    const target = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, target);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, image, 0);
    gl.drawBuffers([gl.NONE]);
    this.shade = { image, target };

    this.ground = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, this.ground);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.R8, FIELD.w, FIELD.h);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    this.words = gl.createTexture()!;
    this.label(Object.assign(document.createElement('canvas'), { width: 1, height: 1 }));
    gl.bindVertexArray(null);

    // The sun looks at everything that casts a shadow into the picture.
    const [x, y, z] = [0.62, 0.46, -0.52].map((v) => v / Math.hypot(0.62, 0.46, 0.52));
    const flat = Math.hypot(x, z);
    const side = [z / flat, 0, -x / flat],
      up = [(-x * y) / flat, flat, (-z * y) / flat];
    const middle = [-0.4, 0.8, 0];
    const [w, h, d] = [3.3, 2.5, 5];
    const line = (v: number[], k: number) => [
      ...v.map((q) => q * k),
      -(v[0] * middle[0] + v[1] * middle[1] + v[2] * middle[2]) * k,
    ];
    const [a, b, c] = [line(side, 1 / w), line(up, 1 / h), line([-x, -y, -z], 1 / d)];
    this.sun = new Float32Array([
      a[0],
      b[0],
      c[0],
      0,
      a[1],
      b[1],
      c[1],
      0,
      a[2],
      b[2],
      c[2],
      0,
      a[3],
      b[3],
      c[3],
      1,
    ]);
  }

  static on(canvas: HTMLCanvasElement, blades: number) {
    const gl = hasGPU() && canvas.getContext('webgl2', CONTEXT);
    return gl ? new Painter(canvas, gl, blades) : null;
  }

  build(vertex: string, fragment: string): Program {
    const { gl } = this;
    const id = gl.createProgram()!;
    for (const [type, source] of [
      [gl.VERTEX_SHADER, HEAD + vertex],
      [gl.FRAGMENT_SHADER, HEAD + LENS + fragment],
    ] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(id, shader);
    }
    gl.linkProgram(id);
    if (!gl.getProgramParameter(id, gl.LINK_STATUS))
      throw new Error(
        'The clearing could not be painted: ' +
          gl
            .getAttachedShaders(id)!
            .map((s) => gl.getShaderInfoLog(s))
            .join(' ') +
          gl.getProgramInfoLog(id),
      );
    const at: Program['at'] = {};
    const total = gl.getProgramParameter(id, gl.ACTIVE_UNIFORMS) as number;
    for (let i = 0; i < total; i++) {
      const { name } = gl.getActiveUniform(id, i)!;
      at[name.replace('[0]', '')] = gl.getUniformLocation(id, name);
    }
    return { id, at };
  }
  private buffer(data: ArrayBufferView | ArrayBuffer, use: number = this.gl.STATIC_DRAW) {
    const id = this.gl.createBuffer()!;
    this.gl.bindBuffer(this.gl.ARRAY_BUFFER, id);
    this.gl.bufferData(this.gl.ARRAY_BUFFER, data as ArrayBuffer, use);
    return id;
  }
  private input(
    index: number,
    size: number,
    type: number,
    normal: boolean,
    stride: number,
    offset: number,
    each = 0,
  ) {
    const { gl } = this;
    gl.enableVertexAttribArray(index);
    if (type === gl.UNSIGNED_BYTE && !normal)
      gl.vertexAttribIPointer(index, size, type, stride, offset);
    else gl.vertexAttribPointer(index, size, type, normal, stride, offset);
    gl.vertexAttribDivisor(index, each);
  }

  /** Uploads a creature. Returns the number an Actor uses to wear it. `instead` takes the place of an earlier one. */
  add(
    { mesh, hair, things }: Creature,
    coat: Coat,
    bag?: V3,
    instead: number = this.bodies.length,
  ) {
    const { gl } = this;
    const was = this.bodies[instead];
    if (was) {
      was.own.forEach((id) => gl.deleteBuffer(id));
      [was.fur, ...was.skin.map(({ shape }) => shape)].forEach((id) => gl.deleteVertexArray(id));
    }
    const own: WebGLBuffer[] = [];
    const buffer = (data: ArrayBufferView | ArrayBuffer) => own.push(this.buffer(data));
    const fur = gl.createVertexArray()!;
    gl.bindVertexArray(fur);
    buffer(hair.data);
    const { FLOAT, BYTE, UNSIGNED_BYTE } = gl;
    this.input(0, 4, FLOAT, false, STRIDE, 0, 1);
    for (const [i, o] of [16, 20, 24].entries()) this.input(i + 1, 4, BYTE, true, STRIDE, o, 1);
    this.input(4, 4, UNSIGNED_BYTE, true, STRIDE, 28, 1);
    this.input(5, 4, UNSIGNED_BYTE, true, STRIDE, 32, 1);
    this.input(6, 4, UNSIGNED_BYTE, false, STRIDE, 36, 1);
    this.input(7, 4, UNSIGNED_BYTE, true, STRIDE, 40, 1);
    const skin = [
      { mesh, finish: 0 },
      ...things.map(({ mesh, finish }) => ({ mesh, finish: FINISH[finish] })),
    ].map(({ mesh, finish }) => {
      const shape = gl.createVertexArray()!;
      gl.bindVertexArray(shape);
      buffer(mesh.at);
      this.input(0, 3, FLOAT, false, 0, 0);
      buffer(mesh.normal);
      this.input(1, 3, FLOAT, false, 0, 0);
      buffer(mesh.tint);
      this.input(2, 4, UNSIGNED_BYTE, true, 0, 0);
      buffer(mesh.bones);
      this.input(3, 4, UNSIGNED_BYTE, false, 0, 0);
      buffer(mesh.weights);
      this.input(4, 4, UNSIGNED_BYTE, true, 0, 0);
      const order = gl.createBuffer()!;
      own.push(order);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, order);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.order, gl.STATIC_DRAW);
      const lid = [0, 0, 0, 0];
      if (finish === FINISH.eye) {
        let [low, high] = [1e3, -1e3];
        for (let i = 0; i < mesh.at.length; i += 3)
          [low, high] = [Math.min(low, mesh.at[i]), Math.max(high, mesh.at[i])];
        lid.splice(0, 4, (low + high) / 2, 0, 0, (high - low) / 2);
      }
      return {
        shape,
        count: mesh.order.length,
        finish,
        lid,
        bag: bag ? [...bag, 1] : [0, 0, 0, 0],
      };
    });
    gl.bindVertexArray(null);
    this.bodies[instead] = { own, coat, hairs: hair.count, fur, skin };
    return instead;
  }

  /** Uploads something made of wood, brass or paper: six numbers for each corner, a place and the way it faces. */
  solid({ data, index }: { data: ArrayLike<number>; index: ArrayLike<number> }): Solid {
    return this.plate(new Float32Array(data), index, 24);
  }
  /** The same with four more numbers for each corner, which say what is painted there. It can be laid again every frame. */
  strip(data: Float32Array, index: ArrayLike<number>): Solid {
    return this.plate(data, index, 40);
  }
  private plate(data: Float32Array, index: ArrayLike<number>, stride: 24 | 40): Solid {
    const { gl } = this;
    const { FLOAT } = gl;
    const wide = (data.length * 4) / stride > 65535;
    const shape = gl.createVertexArray()!;
    gl.bindVertexArray(shape);
    const buffer = this.buffer(data, gl.DYNAMIC_DRAW);
    this.input(0, 3, FLOAT, false, stride, 0);
    this.input(1, 3, FLOAT, false, stride, 12);
    if (stride === 40) this.input(2, 4, FLOAT, false, stride, 24);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(
      gl.ELEMENT_ARRAY_BUFFER,
      wide ? new Uint32Array(index) : new Uint16Array(index),
      gl.STATIC_DRAW,
    );
    gl.bindVertexArray(null);
    return { shape, buffer, count: index.length, wide };
  }
  /** Changes something that is already there. It keeps its corners and its order. */
  recut({ buffer }: Solid, data: ArrayLike<number>) {
    const { gl } = this;
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      data instanceof Float32Array ? data : new Float32Array(data),
      gl.DYNAMIC_DRAW,
    );
  }
  /** White on black: what is pressed into the wood or drawn on the paper. */
  label(picture: HTMLCanvasElement) {
    const { gl } = this;
    gl.bindTexture(gl.TEXTURE_2D, this.words);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, picture);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }

  use(program: Program, picture: Picture, actor?: Actor, flat = false) {
    const { gl } = this;
    const { id, at } = program;
    gl.useProgram(id);
    gl.uniformMatrix4fv(at.u_look, false, picture.look);
    gl.uniformMatrix4fv(at.u_sun, false, this.sun);
    gl.uniform3fv(at.u_eye, picture.eye);
    gl.uniform1i(at.u_shade, 0);
    gl.uniform1i(at.u_ground, 1);
    gl.uniform1f(at.u_time, picture.time);
    gl.uniform1f(at.u_focal, picture.focal * picture.dpr);
    gl.uniform2f(
      at.u_lens,
      (2 * picture.focal) / picture.width,
      (2 * picture.focal) / picture.height,
    );
    gl.uniform2f(at.u_frame, picture.width * picture.dpr, picture.height * picture.dpr);
    gl.uniform1f(at.u_flat, flat ? 1 : 0);
    gl.uniform1f(at.u_day, picture.day ?? 1);
    gl.uniform4fv(at.u_ends, picture.ends ?? [-99, 99, -99, 99]);
    gl.uniform1f(at.u_high, picture.high ?? 99);
    gl.uniform4fv(at.u_lantern, picture.lantern ?? [0, 0, 0, 0]);
    gl.uniform4fv(at.u_lamp, picture.lamp ?? [0, 0, 0, 0]);
    if (actor) {
      gl.uniform4fv(at.u_now, actor.now);
      if (at.u_late) gl.uniform4fv(at.u_late, actor.late);
      gl.uniform4fv(at.u_balls, actor.balls);
      gl.uniform3fv(at.u_glows, actor.glows);
    }
    return at;
  }

  private drawBodies(picture: Picture, flat: boolean) {
    const { gl } = this;
    for (const actor of picture.actors) {
      const { skin, coat } = this.bodies[actor.body];
      const at = this.use(this.programs.body, picture, actor, flat);
      gl.uniform1f(at.u_joy, actor.joy);
      gl.uniform1f(at.u_open, actor.open);
      for (const { shape, count, finish, lid, bag } of skin) {
        gl.uniform1i(at.u_finish, finish);
        gl.uniform1f(at.u_swell, flat && !finish ? coat.depth : 0);
        gl.uniform4fv(at.u_lid, lid);
        gl.uniform4fv(at.u_bag, bag);
        gl.bindVertexArray(shape);
        gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0);
      }
    }
  }

  private drawItems(picture: Picture, flat: boolean, balls?: Float32Array, glows?: Float32Array) {
    const { items } = picture;
    if (!items?.length) return;
    const { gl } = this;
    const at = this.use(this.programs.made, picture, undefined, flat);
    gl.uniform4fv(at.u_balls, balls ?? new Float32Array(24));
    gl.uniform3fv(at.u_glows, glows ?? new Float32Array(18));
    gl.uniform3fv(
      at.u_bands,
      (
        picture.bands ?? [
          [0, 0, 0],
          [0, 0, 0],
        ]
      ).flat(),
    );
    gl.uniform4fv(at.u_foot, picture.foot ?? [0, 0, 0, 0]);
    gl.uniform1i(at.u_label, 2);
    // Words go on top of the wood they are pressed into.
    for (const words of flat ? [false] : [false, true]) {
      if (words) {
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        gl.enable(gl.POLYGON_OFFSET_FILL);
        gl.polygonOffset(-1, -2);
      }
      for (const { solid, at: place, made, tint, gloss = 0.5, where = 0, inside, thin } of items) {
        if ((made === BRAND) !== words || (flat && (where || inside || thin))) continue;
        gl.uniform2f(at.u_reveal, picture.drawn ?? 1e3, inside ? 1 : 0);
        gl.uniformMatrix4fv(at.u_at, false, place);
        gl.uniform1i(at.u_made, made);
        gl.uniform1i(at.u_where, where);
        gl.uniform3fv(at.u_tint, tint);
        gl.uniform1f(at.u_gloss, gloss);
        gl.bindVertexArray(solid.shape);
        gl.drawElements(
          gl.TRIANGLES,
          solid.count,
          solid.wide ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT,
          0,
        );
      }
    }
    gl.disable(gl.BLEND);
    gl.disable(gl.POLYGON_OFFSET_FILL);
  }

  paint(picture: Picture) {
    const { gl, programs } = this;
    const [w, h] = [
      Math.round(picture.width * picture.dpr),
      Math.round(picture.height * picture.dpr),
    ];
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.ground);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texSubImage2D(
      gl.TEXTURE_2D,
      0,
      0,
      0,
      FIELD.w,
      FIELD.h,
      gl.RED,
      gl.UNSIGNED_BYTE,
      picture.ground,
    );

    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, this.words);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.shade.target);
    gl.viewport(0, 0, MAP, MAP);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.POLYGON_OFFSET_FILL);
    gl.polygonOffset(2, 3);
    this.drawBodies(picture, true);
    this.drawItems(picture, true);
    gl.disable(gl.POLYGON_OFFSET_FILL);
    picture.guest?.('shade', picture);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.bindTexture(gl.TEXTURE_2D, this.shade.image);
    gl.viewport(0, 0, w, h);
    const [r, g, b] = picture.room ?? [0.03, 0.1, 0.07];
    gl.clearColor(r, g, b, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    this.drawBodies(picture, false);
    if (picture.lantern?.[3]) {
      this.lining ??= this.build(BODY, LINING);
      for (const actor of picture.actors) {
        const { shape, count } = this.bodies[actor.body].skin[0];
        this.use(this.lining, picture, actor);
        gl.bindVertexArray(shape);
        gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0);
      }
    }

    // Everyone's light falls on the grass.
    const balls = new Float32Array(24),
      glows = new Float32Array(18);
    let used = 0;
    for (const actor of picture.actors)
      for (let i = 0; i < 3 && used < 6; i++, used++) {
        const other = picture.actors.find((a) => a !== actor) ?? actor;
        balls.set(other.balls.subarray(i * 4, i * 4 + 4), used * 4);
        glows.set(
          other.glows.subarray(i * 3, i * 3 + 3).map((v) => v * 0.6),
          used * 3,
        );
      }
    this.drawItems(picture, false, balls, glows);
    picture.guest?.('made', picture);

    gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);
    const thick = 1 / Math.sqrt(this.amount);
    for (const actor of picture.actors) {
      const { coat, fur, hairs } = this.bodies[actor.body];
      const at = this.use(programs.hair, picture, actor);
      gl.uniform1f(at.u_rows, coat.rows);
      gl.uniform1f(at.u_fright, actor.fright);
      gl.uniform1f(at.u_thick, thick);
      gl.uniform1f(at.u_depth, coat.depth);
      gl.uniform1f(at.u_grown, actor.size);
      gl.uniform4f(at.u_coat, coat.lift, coat.weight, coat.wave, coat.hold);
      gl.uniform2f(at.u_size, coat.lock, coat.width);
      gl.uniform4fv(at.u_touch, actor.touches);
      gl.bindVertexArray(fur);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, coat.rows * 2, Math.floor(hairs * this.amount));
    }
    let at = this.use(programs.grass, picture);
    gl.uniform1f(at.u_rows, 3);
    gl.uniform1f(at.u_thick, thick);
    gl.uniform4fv(at.u_balls, balls);
    gl.uniform3fv(at.u_glows, glows);
    gl.bindVertexArray(this.grass.shape);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 6, Math.floor(this.grass.count * this.amount));
    gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);

    at = this.use(programs.floor, picture);
    gl.uniform4fv(at.u_balls, balls);
    gl.uniform3fv(at.u_glows, glows);
    gl.bindVertexArray(this.quad);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (!picture.room) {
      at = this.use(programs.sky, picture);
      gl.uniformMatrix4fv(at.u_back, false, invert(picture.look));
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    picture.guest?.('glass', picture);

    if (picture.sparks.length) {
      this.use(programs.spark, picture);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.depthMask(false);
      gl.bindVertexArray(this.sparks.shape);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.sparks.buffer);
      gl.bufferData(gl.ARRAY_BUFFER, picture.sparks, gl.DYNAMIC_DRAW);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, picture.sparks.length / 8);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
    }
    gl.bindVertexArray(null);
  }
}

/** The inverse of a 4 by 4 matrix stored by columns. */
function invert(m: Float32Array) {
  const a = Array.from({ length: 4 }, (_, r) => [
    ...Array.from({ length: 4 }, (_, c) => m[c * 4 + r]),
    ...Array.from({ length: 4 }, (_, c) => (c === r ? 1 : 0)),
  ]);
  for (let c = 0; c < 4; c++) {
    let best = c;
    for (let r = c + 1; r < 4; r++) if (Math.abs(a[r][c]) > Math.abs(a[best][c])) best = r;
    [a[c], a[best]] = [a[best], a[c]];
    const pivot = a[c][c];
    a[c] = a[c].map((v) => v / pivot);
    for (let r = 0; r < 4; r++)
      if (r !== c) {
        const k = a[r][c];
        a[r] = a[r].map((v, i) => v - k * a[c][i]);
      }
  }
  return new Float32Array(Array.from({ length: 16 }, (_, i) => a[i % 4][4 + (i >> 2)]));
}
