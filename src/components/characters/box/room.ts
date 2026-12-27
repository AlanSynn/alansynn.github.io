// A bright room with one window, and what stands in it. The room stays with the viewer while the box turns on the table,
// so its light and its shadows come from the viewer's side of things and not from the clearing inside.
import type { V3 } from '../stage/math';
import type { Painter, Picture, Program } from '../stage/paint';
import { GRAIN, type Solid } from '../stage/wood';
import { cross, unit } from '../stage/math';

export interface Thing {
  solid: Solid;
  /** From its own measure to the clearing, stored by columns. */
  at: Float32Array;
  made: number;
  tint: V3;
  /** 0 polished, 1 rough. */
  gloss?: number;
  /** Which way through the board is short: x, y or z. Its cut edges show the layers. */
  thin?: 0 | 1 | 2;
  /** Whether it throws a shadow. */
  shade?: boolean;
  /** Cloth that can be seen through, and how dense it is. */
  veil?: number;
}

/** What things are made of. */
export const PAINTED = 0,
  CUT = 1, // a painted face with a raw edge
  BIRCH = 2,
  METAL = 3,
  TABLE = 4,
  WALL = 5,
  FOREST = 6,
  CLOTH = 7;

/** The box turns around this line of the clearing. */
export const AXLE: [number, number] = [-0.165, -0.55];
/** Half its width and depth, its lower and its upper end, for everything it throws a shadow or a reflection on. */
const HALF: [number, number] = [1.93, 1.29];
const MAP = 2048,
  WIDE = 5.4,
  DEEP = 9;
/** Towards the window, in the room. The viewer looks along -z. */
const WINDOW: V3 = unit([0.52, 0.66, 0.5]);

const VERTEX = `
layout(location = 0) in vec3 a_at;
layout(location = 1) in vec3 a_normal;
uniform mat4 u_at;
out vec3 v_at, v_normal, v_own, v_side;
void main() {
  vec4 w = u_at * vec4(a_at, 1.0);
  v_at = w.xyz; v_own = a_at; v_side = a_normal;
  v_normal = mat3(u_at) * a_normal;
  gl_Position = u_look * w;
}`;

const FRAGMENT = `
in vec3 v_at, v_normal, v_own, v_side;
uniform float u_gloss, u_veil, u_low;
uniform int u_made, u_thin;
uniform vec3 u_tint;
uniform vec4 u_axle;      // the line the box turns on, and how far the viewer has gone around it
uniform vec2 u_half;
uniform mat4 u_window;    // the picture that the window has of the room
uniform highp sampler2DShadow u_cast;
uniform highp sampler2D u_deep;
out vec4 o_colour;
const vec3 WINDOW = vec3(${WINDOW.map((v) => v.toFixed(5)).join(', ')});
${GRAIN}

// From the clearing to the room.
vec3 home(vec3 d) { return vec3(d.x * u_axle.z - d.z * u_axle.w, d.y, d.x * u_axle.w + d.z * u_axle.z); }
vec3 away(vec3 d) { return vec3(d.x * u_axle.z + d.z * u_axle.w, d.y, d.z * u_axle.z - d.x * u_axle.w); }

vec2 around(int i, float turn) { float a = float(i) * 2.39996 + turn; return vec2(cos(a), sin(a)); }
// How much of the window can be seen from here: shadows are sharp where something touches, and soft far away from it.
float sees(vec3 p, vec3 n) {
  vec3 q = (u_window * vec4(p + n * 0.012, 1.0)).xyz * 0.5 + 0.5;
  if (any(lessThan(q, vec3(0.01))) || any(greaterThan(q, vec3(0.99)))) return 1.0;
  float turn = 6.2832 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))), sum = 0.0, many = 0.0;
  // Closer together in the middle, so that a thin wire is not missed.
  for (int i = 0; i < 14; i++) {
    float d = textureLod(u_deep, q.xy + around(i, turn) * (float(i) + 0.5) / 14.0 * 0.030, 0.0).r;
    if (d < q.z - 0.0010) { sum += d; many += 1.0; }
  }
  if (many < 0.5) return 1.0;
  float r = clamp((q.z - sum / many) * 0.26, 0.0007, 0.030), lit = 0.0;
  for (int i = 0; i < 26; i++) lit += textureLod(u_cast, vec3(q.xy + around(i, turn) * sqrt((float(i) + 0.5) / 26.0) * r, q.z - 0.0007 - r * 0.022), 0.0);
  return lit / 26.0;
}
// The window has four panes, and leaves move in front of it.
float panes(vec3 p) {
  vec3 across = normalize(cross(vec3(0.0, 1.0, 0.0), WINDOW)), up = cross(WINDOW, across);
  vec2 g = vec2(dot(p, across), dot(p, up)) - vec2(-1.15, 1.35);
  float soft = 0.10, bars = 1.0;
  vec2 e = vec2(4.35, 3.55) - abs(g);
  bars *= smoothstep(-soft, soft, e.x) * smoothstep(-soft, soft, e.y);
  bars *= smoothstep(0.02, 0.02 + soft * 1.6, abs(g.x - 2.0)) * smoothstep(0.02, 0.02 + soft * 1.6, abs(g.y - 1.75));
  vec2 l = g * 1.15 + 0.07 * vec2(sin(u_time * 0.5 + g.y * 2.0), cos(u_time * 0.4 + g.x * 1.6));
  float leaves = smoothstep(0.52, 0.66, noise(l * 2.1 + 3.0) * 0.62 + noise(l * 5.3) * 0.38) * smoothstep(0.6, 3.6, g.x * 0.7 + g.y);
  return bars * (1.0 - 0.72 * leaves);
}
vec3 bounce(vec3 h) {
  vec3 c = mix(vec3(0.38, 0.315, 0.235), vec3(0.62, 0.635, 0.645), smoothstep(-0.9, 0.8, h.y));
  return c + vec3(0.13, 0.14, 0.15) * smoothstep(-0.2, 1.0, dot(h, normalize(vec3(WINDOW.x, 0.15, WINDOW.z))));
}
// What a polished thing sees of the room.
vec3 seen(vec3 d, float rough) {
  float soft = 0.04 + rough * 0.6;
  vec3 c = mix(vec3(0.42, 0.29, 0.17), vec3(0.74, 0.73, 0.70), smoothstep(-0.10 - rough * 0.6, 0.06 + rough * 0.6, d.y));
  c *= mix(1.0, 0.26, smoothstep(-0.15, 0.75, d.z) * smoothstep(0.85, 0.25, d.y));
  vec2 w = vec2(atan(d.x, d.z) - ${Math.atan2(WINDOW[0], WINDOW[2]).toFixed(4)}, d.y - 0.56);
  float pane = smoothstep(soft, -soft, abs(w.x) - 0.36) * smoothstep(soft, -soft, abs(w.y) - 0.27);
  pane *= 1.0 - 0.85 * (1.0 - smoothstep(0.0, 0.35, rough)) * smoothstep(0.035 + soft * 0.5, 0.0, min(abs(w.x), abs(w.y)));
  return c + vec3(1.0, 0.97, 0.90) * pane * mix(3.6, 1.0, rough);
}
float spread(float a, float nh) { float a2 = a * a, d = nh * nh * (a2 - 1.0) + 1.0; return a2 / (3.1416 * d * d); }
vec3 pale(vec3 p) { return vec3(0.83, 0.645, 0.43) * (0.86 + 0.20 * fibre(p * vec3(0.8, 0.7, 1.0))) * (0.90 + 0.13 * rings(p * vec3(0.5, 0.36, 1.0), 7.0)); }
// The cut edge of a board: thin layers, turned a quarter each time.
vec3 layers(float through, float along) {
  float k = through / 1.3, odd = step(0.5, fract(k * 0.5)), seam = smoothstep(0.14, 0.0, min(fract(k), 1.0 - fract(k)));
  vec3 c = mix(vec3(0.84, 0.63, 0.39), vec3(0.50, 0.31, 0.16), odd) * (1.0 - seam * 0.3);
  c = mix(vec3(0.69, 0.49, 0.285), c, clamp(1.7 - fwidth(k) * 2.6, 0.0, 1.0));
  return c * (0.86 + 0.24 * noise(vec2(along * mix(0.7, 4.0, odd), through * 5.0)));
}
// The forest that is painted on the inside: dark leaves out of focus, trunks, and the low sun between them.
vec3 forest(vec3 p) {
  // The side walls and the ceiling go on where the backdrop ends.
  float front = p.z + 0.857;
  if (abs(v_side.x) > 0.5) p = vec3(p.x + sign(p.x) * front, p.y, -0.857);
  else if (abs(v_side.y) > 0.5) p = vec3(p.x, p.y + front, -0.857);
  vec3 d = normalize(p - vec3(0.2, 0.72, 7.4));
  float turn = atan(d.x, -d.z), high = d.y / length(d.xz);
  vec3 c = air(d) * 1.12;
  float feet = smoothstep(-0.085, -0.045, high);
  for (int i = 0; i < 13; i++) {
    float k = float(i), x = -0.62 + 0.103 * k + 0.07 * hash(vec2(k, 1.0)), w = 0.007 + 0.017 * hash(vec2(k, 7.0));
    float trunk = smoothstep(w * 1.7, w * 0.2, abs(turn - x - (0.10 * hash(vec2(k, 3.0)) - 0.05) * high)) * feet;
    c *= 1.0 - (0.28 + 0.36 * hash(vec2(k, 5.0))) * trunk;
  }
  float slant = turn * 0.80 - high * 0.60;
  c += vec3(0.066, 0.056, 0.020) * pow(0.5 + 0.5 * sin(slant * 31.0 + 1.1 + 0.7 * sin(slant * 13.0)), 3.0) * smoothstep(-0.10, 0.22, high) * smoothstep(-0.25, 0.30, turn);
  for (int i = 0; i < 40; i++) {
    float k = float(i), size = hash(vec2(k, 53.0));
    vec2 at = vec2(-0.40 + 0.80 * hash(vec2(k, 11.0)), -0.05 + 0.30 * pow(hash(vec2(k, 31.0)), 1.25));
    float r = 0.0035 + 0.0165 * size * size, l = length(vec2(turn, high) - at);
    float disc = smoothstep(r, r * 0.86, l) * (0.60 + 0.40 * smoothstep(r * 0.4, r, l)), near = exp(-pow((at.x - 0.30) / 0.20, 2.0));
    c += mix(vec3(0.014, 0.052, 0.030), vec3(0.46, 0.300, 0.075), near) * disc * (0.10 + 0.55 * hash(vec2(k, 71.0))) * (0.30 + near);
  }
  return c;
}
// Inside the box the room can only be seen through the open back.
float hollow(vec3 p) {
  vec3 q = (p - vec3(u_axle.x, 0.0, 0.0)) * 70.0;
  if (abs(q.x) > 125.2 || q.y < -80.2 || q.y > 140.2 || q.z > -59.0 || q.z < -128.5) return 1.0;
  float side = min(min(125.0 - abs(q.x), q.y + 80.0), 140.0 - q.y);
  return mix(1.0, 0.56, (q.z + 128.0) / 66.0) * mix(0.60, 1.0, smoothstep(-2.0, 24.0, side));
}

void main() {
  vec3 n = normalize(v_normal), v = normalize(u_eye - v_at), base = u_tint, o = v_own;
  if (dot(n, v) < 0.0) n = -n;
  float rough = u_gloss, open = 1.0, near = 1.0;
  // x across the grain, y along it, z through the board
  vec3 w = u_thin == 0 ? o.yzx : u_thin == 1 ? o.zxy : o.yxz;
  bool edge = abs(u_thin == 0 ? v_side.x : u_thin == 1 ? v_side.y : v_side.z) < 0.6;

  if (u_made == ${FOREST}) {
    vec3 q = (v_at - vec3(u_axle.x, 0.0, 0.0)) * 70.0;
    float corner = min(125.0 - abs(q.x), 140.0 - q.y);
    if (abs(v_side.x) > 0.5) corner = min(q.z + 60.0, 140.0 - q.y); else if (abs(v_side.y) > 0.5) corner = min(125.0 - abs(q.x), q.z + 60.0);
    vec3 c = forest(v_at) * mix(0.45, 1.0, smoothstep(-6.0, 34.0, corner)) * (0.92 + 0.16 * fbm(v_at.xy * vec2(9.0, 5.0) + v_at.z * 4.0));
    o_colour = vec4(film(c), 1.0); return;
  }
  if (u_made == ${CLOTH}) {
    // The same backdrop from behind: gauze, painted on the other side.
    vec2 t = v_at.xy * 70.0 * 1.35;
    float weave = 0.5 + 0.25 * (sin(t.x * 6.2832) + sin(t.y * 6.2832));
    o_colour = vec4(film(forest(v_at) * 0.7 + vec3(0.012, 0.020, 0.016)), u_veil * mix(1.0, 0.62 + 0.76 * weave, clamp(1.4 - fwidth(t.x) * 2.4, 0.0, 1.0))); return;
  }

  if (u_made == ${TABLE}) {
    // Planks that run along the table.
    vec3 q = o * 70.0;
    float row = floor(q.z / 92.0 + 0.32), across = fract(q.z / 92.0 + 0.32) * 92.0;
    vec3 p = vec3(across + row * 37.0, q.x + row * 310.0, row * 13.0);
    float g = fibre(p * vec3(0.8, 0.6, 1.0)), ring = rings(p * vec3(0.62, 0.42, 1.0), 9.0), pore = smoothstep(0.80, 0.95, noise(vec2(p.x * 2.6, p.y * 0.30)));
    base *= (0.86 + 0.20 * g) * mix(0.86, 1.05, ring) * (1.0 - 0.12 * pore) * (0.94 + 0.12 * hash(vec2(row, 4.0)));
    base *= mix(0.45, 1.0, smoothstep(0.1, 1.3, min(across, 92.0 - across)));
    n = normalize(n + away(vec3(0.0, 0.0, (g - 0.5) * 0.03)));
    rough += (g - 0.5) * 0.12;
    vec2 e = abs(v_at.xz - u_axle.xy) - u_half;
    float off = length(max(e, 0.0)) + min(max(e.x, e.y), 0.0);
    near = off > 0.0 ? 1.0 - 0.62 * exp(-off * 1.9) : 0.38 * exp(off * 7.0);
    near *= mix(0.72, 1.0, smoothstep(0.0, 1.4, o.z + 5.2));
  } else if (u_made == ${WALL}) {
    base *= 0.975 + 0.05 * fbm(o.xy * 1.1) + 0.012 * noise(o.xy * 46.0);
    near = mix(0.74, 1.0, smoothstep(0.0, 1.1, o.y - u_low));
  } else if (u_made == ${METAL}) {
    rough += 0.05 * noise(o.xy * 1.3) + 0.03 * noise(o.zy * 2.0);
  } else if (edge && u_made != ${PAINTED}) {
    base = layers(w.z, w.x + w.y); rough = 0.8;
  } else if (u_made == ${BIRCH}) {
    float g = fibre(w);
    base = pale(w) * u_tint; n = normalize(n + vec3(0.0, (g - 0.5) * 0.05, 0.0)); rough = u_gloss + (g - 0.5) * 0.14;
  } else {
    // Paint from a small roller, over wood that still shows a little.
    float roll = noise(w.xy * 1.5) * 0.5 + noise(w.xy * 4.2) * 0.5;
    base *= (0.94 + 0.09 * roll) * (0.95 + 0.07 * fibre(w));
    vec2 slope = vec2(noise(w.xy * 1.9 + vec2(0.35, 0.0)), noise(w.xy * 1.9 + vec2(0.0, 0.35))) - noise(w.xy * 1.9);
    n = normalize(n + vec3(slope, slope.x) * 0.045);
    // Hands have been here: the paint is thin along the edges.
    float worn = smoothstep(0.985, 0.80, max(abs(v_side.x), max(abs(v_side.y), abs(v_side.z)))) * step(0.5, float(u_made == ${PAINTED}));
    base = mix(base, base * 1.5 + vec3(0.05, 0.035, 0.02), worn * (0.35 + 0.65 * noise(o.xy * 0.3 + o.z * 0.4)) * 0.6);
  }
  if (u_made != ${TABLE} && u_made != ${WALL}) open = hollow(v_at);

  vec3 h = home(n), sun = away(WINDOW), r = home(v_at - vec3(u_axle.x, 0.0, u_axle.y));
  float nl = max(0.0, dot(n, sun)), lit = nl > 0.0 ? nl * panes(r) * sees(v_at, n) : 0.0;
  vec3 light = vec3(1.06, 0.985, 0.86) * lit + bounce(h) * open * near;
  bool metal = u_made == ${METAL};
  float nv = max(dot(n, v), 0.02), a = max(rough * rough, 0.03);
  vec3 f0 = metal ? base : vec3(0.04), fe = f0 + (max(vec3(1.0 - rough), f0) - f0) * pow(1.0 - nv, 5.0);
  vec3 c = metal ? base * light * 0.16 : base * light;
  c += fe * spread(min(1.0, a + 0.05), max(0.0, dot(n, normalize(sun + v)))) * lit * 0.6;
  vec3 back = reflect(-v, n), glint = seen(home(back), rough) * mix(open, 1.0, 0.25) * near;
  if (u_made == ${TABLE}) {
    // The polished table holds a faint picture of the box.
    vec3 low = vec3(u_axle.x - u_half.x, u_low + 0.09, u_axle.y - u_half.y), high = vec3(u_axle.x + u_half.x, u_low + 3.5, u_axle.y + u_half.y);
    vec3 s = (low - v_at) / back, t = (high - v_at) / back, m = min(s, t), k = max(s, t);
    float into = max(max(m.x, m.y), m.z), out_ = min(min(k.x, k.y), k.z), deep = max(into, 0.0);
    float hit = smoothstep(-0.05 - deep * 0.10, 0.25 + deep * 0.22, out_ - deep) * step(0.0, out_);
    glint = mix(glint, vec3(0.055, 0.085, 0.07), hit * 0.9);
  }
  c += fe * glint * (metal ? 1.0 : 0.6);
  o_colour = vec4(film(c), 1.0);
}`;

export class Room {
  private readonly program: Program;
  private readonly shadow: Program;
  private readonly map: { image: WebGLTexture; target: WebGLFramebuffer };
  private readonly readers: [WebGLSampler, WebGLSampler];
  things: Thing[] = [];
  /** How far the viewer has gone around the box, and how high the table is. */
  yaw = 0;

  constructor(
    private readonly painter: Painter,
    private readonly low: number,
  ) {
    const { gl } = painter;
    this.program = painter.build(VERTEX, FRAGMENT);
    this.shadow = painter.build(VERTEX, 'out vec4 o_colour; void main() { o_colour = vec4(1.0); }');
    const image = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, image);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, MAP, MAP);
    const target = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, target);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, image, 0);
    gl.drawBuffers([gl.NONE]);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    this.map = { image, target };
    // The same picture is read in two ways: how deep it is there, and whether something is in front.
    const reader = (compare: boolean) => {
      const id = gl.createSampler()!;
      const filter = compare ? gl.LINEAR : gl.NEAREST;
      gl.samplerParameteri(id, gl.TEXTURE_MIN_FILTER, filter);
      gl.samplerParameteri(id, gl.TEXTURE_MAG_FILTER, filter);
      gl.samplerParameteri(id, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.samplerParameteri(id, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      if (compare) {
        gl.samplerParameteri(id, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
        gl.samplerParameteri(id, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
      }
      return id;
    };
    this.readers = [reader(true), reader(false)];
  }

  /** From the room to the clearing. */
  out([x, y, z]: V3): V3 {
    const [c, s] = [Math.cos(this.yaw), Math.sin(this.yaw)];
    return [x * c + z * s, y, z * c - x * s];
  }
  /** A place in the room as a matrix for something that stays there. */
  get stays() {
    const [right, up, front] = (
      [
        [1, 0, 0],
        [0, 1, 0],
        [0, 0, 1],
      ] as V3[]
    ).map((v) => this.out(v));
    return new Float32Array([...right, 0, ...up, 0, ...front, 0, AXLE[0], 0, AXLE[1], 1]);
  }
  private get window() {
    const z = this.out(WINDOW),
      x = unit(cross([0, 1, 0], z)),
      y = cross(z, x);
    // The shadow falls away from the window, so its picture looks a little farther that way.
    const [mx, my, mz] = this.out([-0.9, 0.35, -0.9]).map((v, i) => v + [AXLE[0], 0, AXLE[1]][i]);
    const row = (v: V3, k: number) => [
      ...v.map((q) => q * k),
      -(v[0] * mx + v[1] * my + v[2] * mz) * k,
    ];
    const rows = [
      row(x, 1 / WIDE),
      row(y, 1 / WIDE),
      row([-z[0], -z[1], -z[2]], 1 / DEEP),
      [0, 0, 0, 1],
    ];
    return new Float32Array(Array.from({ length: 16 }, (_, i) => rows[i % 4][i >> 2]));
  }

  paint = (when: 'shade' | 'made' | 'glass', picture: Picture) => {
    const { gl } = this.painter;
    const window = this.window;
    if (when === 'shade') {
      const at = this.painter.use(this.shadow, picture);
      gl.uniformMatrix4fv(at.u_look, false, window);
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.map.target);
      gl.viewport(0, 0, MAP, MAP);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.POLYGON_OFFSET_FILL);
      gl.polygonOffset(1.5, 2);
      this.draw(at, ({ shade = true, veil }) => shade && !veil);
      gl.disable(gl.POLYGON_OFFSET_FILL);
      return;
    }
    const at = this.painter.use(this.program, picture);
    gl.uniform4f(at.u_axle, ...AXLE, Math.cos(this.yaw), Math.sin(this.yaw));
    gl.uniform2f(at.u_half, ...HALF);
    gl.uniform1f(at.u_low, this.low);
    gl.uniformMatrix4fv(at.u_window, false, window);
    [at.u_cast, at.u_deep].forEach((place, i) => {
      gl.activeTexture(gl.TEXTURE3 + i);
      gl.bindTexture(gl.TEXTURE_2D, this.map.image);
      gl.bindSampler(3 + i, this.readers[i]);
      gl.uniform1i(place, 3 + i);
    });
    if (when === 'glass') {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
    }
    this.draw(at, ({ veil }) => !!veil === (when === 'glass'));
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    // Nobody draws into a picture that is still being looked at.
    for (const i of [4, 3]) {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, null);
    }
    gl.activeTexture(gl.TEXTURE0);
  };
  private draw(at: Program['at'], which: (thing: Thing) => boolean) {
    const { gl } = this.painter;
    for (const thing of this.things) {
      if (!which(thing)) continue;
      const { solid, made, tint, gloss = 0.5, thin = 2, veil = 0 } = thing;
      gl.uniformMatrix4fv(at.u_at, false, thing.at);
      gl.uniform1i(at.u_made, made);
      gl.uniform1i(at.u_thin, thin);
      gl.uniform3fv(at.u_tint, tint);
      gl.uniform1f(at.u_gloss, gloss);
      gl.uniform1f(at.u_veil, veil);
      gl.bindVertexArray(solid.shape);
      gl.drawElements(
        gl.TRIANGLES,
        solid.count,
        solid.wide ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT,
        0,
      );
    }
  }
}
