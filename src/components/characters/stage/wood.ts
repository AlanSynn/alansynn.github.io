// Things somebody made: wood, brass, leather, paper, and the ground they stand in. They share the
// light of the clearing, or stand under the ground, or in a room by day.
//
// A made thing is measured in millimetres, like everything on the workbench of the other design.
import type { V3 } from './math';

export interface Solid {
  shape: WebGLVertexArrayObject;
  buffer: WebGLBuffer;
  count: number;
  wide: boolean;
}
export interface Item {
  solid: Solid;
  /** From its own millimetres to the world, stored by columns. */
  at: Float32Array;
  made: number;
  tint: V3;
  /** 0 polished, 1 rough. */
  gloss?: number;
  /** Which light it stands in: 0 the clearing, 1 under the ground, 2 a room by day. */
  where?: number;
  /** Sits inside a body, and can only be seen where the lantern shines. */
  inside?: boolean;
  /** Light goes through it, so it casts no shadow. */
  thin?: boolean;
}

/** What things can be made of. */
export const STAINED = 0,
  BARE = 1,
  METAL = 2,
  LEATHER = 3,
  INK = 4,
  BOARD = 5,
  SOIL = 6,
  BRAND = 7,
  PAPER = 8,
  GLOW = 9,
  TABLE = 10,
  WALL = 11,
  VIEW = 12,
  SHEET = 13;

/** Colours in linear light. */
export const linear = (hex: string): V3 =>
  [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  }) as V3;
export const BIRCH: V3 = [0.74, 0.5, 0.28],
  CREAM: V3 = [0.88, 0.7, 0.46],
  BRASS: V3 = [0.95, 0.69, 0.32],
  STEEL: V3 = [0.6, 0.62, 0.64],
  COBALT: V3 = [0.022, 0.075, 0.5],
  PERSIMMON: V3 = linear('#ff5a1f'),
  MOSS: V3 = linear('#3f8f63'),
  BLACK: V3 = [0.012, 0.009, 0.008];

export const MADE = `
layout(location = 0) in vec3 a_at;
layout(location = 1) in vec3 a_normal;
layout(location = 2) in vec4 a_more;
uniform mat4 u_at;
uniform float u_flat;
out vec3 v_at, v_normal, v_own, v_side;
out vec4 v_more;
void main() {
  vec4 w = u_at * vec4(a_at, 1.0);
  v_at = w.xyz; v_own = a_at; v_side = a_normal; v_more = a_more;
  v_normal = mat3(u_at) * a_normal;
  gl_Position = (u_flat > 0.5 ? u_sun : u_look) * w;
}`;

/** What wood looks like, in millimetres. */
export const GRAIN = `float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.0), f.x), f.y);
}
float fbm(vec2 p) { return noise(p) * 0.5 + noise(p * 2.03 + 7.1) * 0.27 + noise(p * 4.1 + 3.7) * 0.15 + noise(p * 8.3) * 0.08; }
// Wood: rings through a log, seen where the part was cut from it. x runs across the grain and y along it.
float fibre(vec3 p) { return noise(vec2(p.x * 2.6 + p.z * 1.7, p.y * 0.11)) * 0.6 + noise(vec2(p.x * 7.0 + p.z * 5.0, p.y * 0.35 + 9.0)) * 0.4; }
float rings(vec3 p, float size) {
  vec2 c = p.xz + vec2(fbm(p.yx * vec2(0.018, 0.03)) * 22.0, fbm(p.yz * 0.02 + 5.0) * 16.0) + vec2(31.0, 46.0);
  float r = length(c) / size, f = fract(r);
  return smoothstep(0.0, 0.72, f) * smoothstep(1.0, 0.86, f);
}
vec3 raw(vec3 p) { return vec3(0.70, 0.47, 0.265) * (0.80 + 0.26 * fibre(p)) * (0.90 + 0.14 * rings(p * vec3(0.6, 0.4, 1.0), 6.0)); }`;

export const MADE_PAINT = `
in vec3 v_at, v_normal, v_own, v_side;
in vec4 v_more;
uniform float u_flat, u_gloss;
uniform int u_made, u_where;
uniform vec3 u_tint;
uniform vec3 u_bands[2];    // the colour along each edge of a board
uniform sampler2D u_label;
uniform vec4 u_foot;        // where something stands on the table: middle and half size
uniform vec2 u_reveal;      // how far a drawing has come, and whether this thing hides inside a body
out vec4 o_colour;

${GRAIN}

// What a shiny thing sees around it.
vec3 seen(vec3 d, float rough) {
  float soft = 0.05 + rough * 0.7;
  if (u_where == 0) {
    vec3 c = mix(vec3(0.05, 0.06, 0.03), vec3(0.30, 0.34, 0.24), smoothstep(-0.4 - rough, 0.8 + rough, d.y)) * mix(0.25, 1.0, u_day);
    c += vec3(1.0, 0.95, 0.8) * smoothstep(0.90 - soft, 0.95 + soft * 0.3, dot(d, normalize(vec3(-0.35, 0.72, 0.60)))) * mix(1.7, 0.6, rough) * u_day;
    return c + SUNLIGHT * 0.5 * smoothstep(0.80 - soft, 1.0, dot(d, SUN)) * (1.0 - 0.6 * rough);
  }
  vec3 c = mix(vec3(0.26, 0.19, 0.13), vec3(0.52, 0.55, 0.58), smoothstep(-0.35 - rough, 0.4 + rough, d.y));
  vec2 w = vec2(atan(d.x, d.z) + 0.72, d.y - 0.46);
  float pane = smoothstep(soft, -soft, abs(w.x) - 0.32) * smoothstep(soft, -soft, abs(w.y) - 0.36);
  c += vec3(1.0, 0.96, 0.9) * pane * mix(3.4, 1.1, rough);
  return c * (u_where == 1 ? 0.62 : 1.0);
}
float spread(float a, float nh) { float a2 = a * a, d = nh * nh * (a2 - 1.0) + 1.0; return a2 / (3.1416 * d * d); }

void main() {
  if (u_flat > 0.5) { o_colour = vec4(1.0); return; }
  if (u_reveal.y > 0.5 && dark(v_at) > 0.0) discard;
  vec3 n = normalize(v_normal), v = normalize(u_eye - v_at), base = u_tint;
  if (dot(n, v) < 0.0) n = -n;
  float rough = u_gloss, cavity = 1.0, alpha = 1.0, shine = 0.0;
  bool metal = u_made == ${METAL};
  vec3 o = v_own;

  if (u_made == ${STAINED} || u_made == ${BARE}) {
    float g = fibre(o), ring = rings(o, 5.2), deep = u_made == ${STAINED} ? 1.0 : 0.5;
    float pore = smoothstep(0.80, 0.95, noise(vec2(o.x * 3.4 + o.z * 2.0, o.y * 0.42 + 3.0)));
    base *= mix(1.0, 0.70 + 0.30 * g, 0.6 * deep) * mix(1.0, 0.78 + 0.26 * ring, 0.66 * deep) * (1.0 - pore * 0.24 * deep);
    base = mix(base, base * vec3(0.88, 0.66, 0.54), (1.0 - ring) * 0.38 * deep);
    n = normalize(n + vec3(g - 0.5, 0.0, 0.0) * 0.08); rough += (g - 0.5) * 0.12 + pore * 0.1;
  } else if (u_made == ${LEATHER}) {
    vec2 p = o.xy * 2.2; float a = noise(p), e = 0.12, dx = noise(p + vec2(e, 0)) - a, dy = noise(p + vec2(0, e)) - a;
    n = normalize(n - vec3(dx, dy, 0.0) * 0.8); base *= 0.86 + 0.2 * a;
  } else if (u_made == ${BOARD}) {
    // more: millimetres along the board, millimetres from its cut edge, how much of it is painted, which edge
    if (abs(v_side.z) > 0.5) {
      vec2 p = vec2(v_more.x, o.y);
      vec3 wood = raw(vec3(p.y * 0.8, p.x, 3.0));
      float roll = noise(p * vec2(0.9, 2.4)) * 0.5 + noise(p * 5.0) * 0.5, grain = fibre(vec3(p.y, p.x, 0.0));
      vec3 paint = u_tint * (0.92 + 0.10 * roll) * (0.95 + 0.08 * grain);
      float w = max(fwidth(v_more.y), 0.05);
      vec3 band = u_bands[int(v_more.w + 0.5)] * (0.92 + 0.10 * roll);
      paint = mix(band, paint, smoothstep(8.4 - w, 8.4 + w, v_more.y));
      // One long mark for every second, and nine short ones in between.
      float tenth = abs(fract(p.x / 15.0 + 0.5) - 0.5) * 15.0, second = abs(fract(p.x / 150.0 + 0.5) - 0.5) * 150.0;
      float e = max(fwidth(p.x), 0.05), low = o.y - v_more.z * 0.0;
      float mark = max(smoothstep(0.45 + e, 0.45, tenth) * step(low, 6.0), smoothstep(0.75 + e, 0.75, second) * step(low, 13.0)) * step(0.5, 1.0 - v_more.w) * step(0.0, low);
      paint = mix(paint, vec3(0.80, 0.78, 0.70), mark * 0.85);
      wood = mix(wood, wood * 0.35, mark * 0.8);
      base = mix(wood, paint, v_more.z);
      rough = mix(0.72, u_gloss, v_more.z);
    } else {
      // The cut edge: thin layers, turned a quarter each time.
      float layer = (o.z / 18.0 + 0.5) * 11.0, odd = step(0.5, fract(layer * 0.5)), seam = smoothstep(0.12, 0.0, min(fract(layer), 1.0 - fract(layer)));
      vec3 ply = mix(vec3(0.80, 0.58, 0.33), vec3(0.50, 0.30, 0.15), odd) * (1.0 - seam * 0.35);
      base = mix(vec3(0.62, 0.42, 0.23), ply, clamp(1.6 - fwidth(layer) * 2.4, 0.0, 1.0)) * (0.84 + 0.26 * noise(vec2(v_more.x * mix(0.7, 5.0, odd), o.z * 6.0)));
      rough = 0.78;
    }
  } else if (u_made == ${SOIL}) {
    vec2 p = (abs(v_side.y) > 0.5 ? v_at.xz : v_at.xy) * 1000.0 / 6.0;
    float deep = clamp(-v_at.y / 1.9, 0.0, 1.0), lumps = fbm(p * 0.055), fine = fbm(p * 0.34 + 9.0);
    base = mix(vec3(0.074, 0.042, 0.022), vec3(0.030, 0.019, 0.014), smoothstep(0.0, 0.75, deep + (lumps - 0.5) * 0.34));
    base = mix(vec3(0.028, 0.030, 0.012), base, smoothstep(0.02, 0.10, -v_at.y + (fine - 0.5) * 0.09));
    base *= 0.62 + 0.75 * fine;
    // Pebbles: the nearest point of a shaken grid.
    vec2 cell = floor(p / 21.0); float best = 9.0, name = 0.0; vec2 to = vec2(0.0);
    for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
      vec2 c = cell + vec2(float(i), float(j)); float h = hash(c + 3.7);
      vec2 q = (c + 0.2 + 0.6 * vec2(hash(c), hash(c.yx + 5.0))) * 21.0 - p; q.y *= 1.35;
      float r = length(q) / (2.0 + 6.5 * h * h * h); if (r < best) { best = r; name = h; to = q / (2.0 + 6.5 * h * h * h); }
    }
    float stone = smoothstep(1.0, 0.86, best) * step(0.52, name);
    base = mix(base, mix(vec3(0.16, 0.135, 0.105), vec3(0.085, 0.082, 0.080), fract(name * 17.0)) * (0.8 + 0.4 * fine), stone);
    n = normalize(n + stone * vec3(-to, 0.0) * 0.85 + vec3(fine - 0.5, lumps - 0.5, 0.0) * 0.5 * (1.0 - stone));
    // Roots of the grass reach down.
    float reach = hash(vec2(floor(p.x / 5.0), 4.0)), wander = p.x + sin(p.y * 0.09 + reach * 9.0) * 3.0 + (noise(vec2(p.y * 0.12, reach * 40.0)) - 0.5) * 5.0;
    float root = smoothstep(0.55, 0.2, abs(fract(wander / 5.0) - 0.5) * 5.0) * smoothstep(-90.0 * reach * reach, 0.0, p.y);
    base = mix(base, vec3(0.20, 0.155, 0.085), root * 0.6);
    rough = 0.95; cavity = (0.75 + 0.35 * fine) * (v_at.z < u_ends.w - 0.1 ? 0.34 : 1.0);
  } else if (u_made == ${PAPER}) {
    base *= 0.96 + 0.05 * fbm(o.xy * 0.6) + 0.02 * noise(o.xy * 3.1);
    float ink = texture(u_label, v_more.xy).r * v_more.z * smoothstep(0.0, 0.03, u_reveal.x - v_more.x);
    base = mix(base, vec3(0.018, 0.065, 0.42), ink);
    rough = 0.92;
  } else if (u_made == ${SHEET}) {
    // Drawing paper with the sun behind it. more: a place on the sheet; for a line, along and across it; then what lies there
    // (0 nothing, 1 a line, 2 wax), and for wax how early the crayon came by.
    vec2 p = v_more.xy;
    vec3 leaf = vec3(0.90, 0.92, 0.94) * (0.965 + 0.05 * fbm(v_at.xy * 7.0) + 0.03 * noise(v_at.xy * 210.0));
    float grit = noise(v_at.xy * 260.0) * 0.6 + noise(v_at.xy * 120.0) * 0.4;
    if (v_more.z > 1.5) {
      if (v_more.w > u_gloss) discard;
      float row = p.y * 30.0 + p.x * 9.0 + noise(p * 9.0) * 0.7, stroke = 0.5 + 0.5 * cos(row * 6.2832);
      base = mix(leaf, base, smoothstep(0.10, 0.62, grit + stroke * 0.34) * 0.94);
    } else if (v_more.z > 0.5) {
      base = mix(leaf, base, smoothstep(0.16, 0.44, grit + 0.26 * (1.0 - p.y * p.y)) * u_gloss);
    } else base = leaf;
    rough = 0.95;
  } else if (u_made == ${TABLE}) {
    float plank = floor(v_at.z / 0.62 + 0.36), across = fract(v_at.z / 0.62 + 0.36) * 104.0;
    vec3 p = vec3(across + plank * 37.0, v_at.x * 118.0 + plank * 310.0, plank * 13.0);
    float g = fibre(p * vec3(0.8, 0.6, 1.0)), ring = rings(p * vec3(0.7, 0.55, 1.0), 8.5);
    base *= (0.84 + 0.22 * g) * mix(0.92, 1.04, ring) * (0.95 + 0.10 * hash(vec2(plank, 4.0)));
    base *= mix(0.42, 1.0, smoothstep(0.1, 1.1, min(across, 104.0 - across)));
    vec2 q = abs(v_at.xz - u_foot.xy) - u_foot.zw;
    float off = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0), lean = length(max(abs(v_at.xz - u_foot.xy - vec2(0.55, -0.1)) - u_foot.zw, 0.0));
    cavity = mix(0.20, 1.0, smoothstep(-0.05, 0.75, off)) * mix(0.52, 1.0, smoothstep(0.0, 1.5, lean));
  } else if (u_made == ${WALL}) {
    base *= 0.985 + 0.03 * fbm(v_at.xy * 0.9) + 0.015 * noise(v_at.xy * 40.0);
    base *= 0.74 + 0.40 * smoothstep(3.6, -4.4, v_at.x + v_at.y * 0.35);
    vec2 q = abs(v_at.xy - vec2(u_foot.x + 0.75, 0.55)) - vec2(u_foot.z, 1.6);
    cavity = mix(0.70, 1.0, smoothstep(-0.7, 1.7, length(max(q, 0.0)) + min(max(q.x, q.y), 0.0)));
  } else if (u_made == ${VIEW}) {
    // A painted backdrop: the same far trees, seen from the first row.
    vec3 d = normalize(v_at - vec3(0.25, 0.75, 7.6));
    float turn = atan(d.x, -d.z), high = d.y / length(d.xz), feet = smoothstep(-0.085, -0.045, high);
    vec3 c = air(d);
    for (int i = 0; i < 11; i++) {
      float k = float(i), x = -0.40 + 0.082 * k + 0.05 * hash(vec2(k, 1.0)), w = 0.008 + 0.014 * hash(vec2(k, 7.0));
      c *= 1.0 - (0.30 + 0.34 * hash(vec2(k, 5.0))) * smoothstep(w * 1.7, w * 0.2, abs(turn - x)) * feet;
    }
    o_colour = vec4(film(c * (0.9 + 0.2 * fbm(v_at.xy * 6.0))), 1.0); return;
  } else if (u_made == ${GLOW}) {
    o_colour = vec4(film(base * u_gloss), 1.0); return;
  } else if (u_made == ${BRAND}) alpha = texture(u_label, v_more.xy).r * u_gloss;

  float nv = max(dot(n, v), 0.02), a = max(rough * rough, 0.03);
  vec3 f0 = metal ? base : vec3(0.04), fe = f0 + (max(vec3(1.0 - rough), f0) - f0) * pow(1.0 - nv, 5.0), c;
  float open = 1.0;
  if (u_where == 0) {
    float sun = sunlit(v_at + n * 0.03);
    vec3 sky = around(v_at, n, open);
    vec3 light = SUNLIGHT * sun * max(0.0, dot(n, SUN)) + KEYLIGHT * smoothstep(-0.35, 1.0, dot(n, KEY)) * open + sky * 1.7 + lamplight(v_at, n);
    c = metal ? base * light * 0.10 : base * light;
    if (u_made == ${SHEET}) c = c * 0.62 + base * SUNLIGHT * sun * max(0.0, -dot(n, SUN)) * 0.13;
    c += fe * spread(min(1.0, a + 0.05), max(0.0, dot(n, normalize(SUN + v)))) * SUNLIGHT * sun * 0.10 * max(0.0, dot(n, SUN));
    if (u_lantern.w > 0.0) {
      // The lantern glints in brass and steel.
      vec3 l = u_lamp.xyz - v_at;
      float l2 = dot(l, l);
      l /= sqrt(l2);
      c += fe * spread(min(1.0, a + 0.08), max(0.0, dot(n, normalize(l + v)))) * max(0.0, dot(n, l)) * vec3(1.0, 0.66, 0.32) * u_lamp.w * 0.3 / (0.045 + l2);
      if (metal) c += base * lamplight(v_at, n) * 0.42;
    }
  } else {
    vec3 key = normalize(vec3(-0.48, 0.62, 0.62));
    float up = n.y * 0.5 + 0.5, nl = max(0.0, dot(n, key));
    vec3 light = u_where == 1
      ? vec3(1.0, 0.95, 0.86) * 0.82 * nl + mix(vec3(0.10, 0.08, 0.06), vec3(0.26, 0.27, 0.28), up) + lamplight(v_at, n)
      : vec3(1.0, 0.955, 0.88) * 1.18 * nl + mix(vec3(0.24, 0.19, 0.14), vec3(0.50, 0.52, 0.56), up);
    c = metal ? base * light * 0.14 : base * light;
    c += fe * spread(min(1.0, a + 0.05), max(0.0, dot(n, normalize(key + v)))) * nl * (u_where == 1 ? 0.34 : 0.55);
  }
  c += fe * seen(reflect(-v, n), rough) * open * (metal ? 1.0 : 0.55);
  c *= cavity;
  if (u_where == 0) c = haze(c, v_at);
  o_colour = vec4(film(c), alpha);
}`;

/** A column matrix from a place, a size and three directions. */
export const frame = (
  [x, y, z]: V3,
  size: number,
  right: V3 = [1, 0, 0],
  up: V3 = [0, 1, 0],
  front: V3 = [0, 0, 1],
) =>
  new Float32Array([
    ...right.map((v) => v * size),
    0,
    ...up.map((v) => v * size),
    0,
    ...front.map((v) => v * size),
    0,
    x,
    y,
    z,
    1,
  ]);
