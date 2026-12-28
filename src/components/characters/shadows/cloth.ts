// The sheet with the shadows on it, and the light in the air between the sheet and the lamp.
//
// Nothing here is a picture of a shadow. For every point of the cloth it is worked out how much of the flame a figure hides
// from there. The closer a figure is to the lamp, the bigger its shadow gets, and the softer its edge.
import type { Painter, Picture, Program } from '../stage/paint';
import { GRAIN } from '../stage/wood';
import { DOTS, type Distances, type Dot } from './cut';
import { ALONG, FLAME, LOW, MIDDLE, TO_LAMP, TOP, soft, thrown, type Own } from './place';

/** How many figures and sticks can stand in the light at once, how many paws can touch the sheet, and how many outlines are kept. */
const FIGURES = 3,
  STICKS = 14,
  PAWS = 4;
export const LAYERS = 9;
/** The visitor's line is drawn on this many dots. */
export const INK = { w: 1024, h: 560 };
const SLICES = 24;

/** Somebody made of wood, in the light. */
export interface Shade {
  /** Which outline it is, and what its picture shows. */
  layer: number;
  middle: Dot;
  half: number;
  at: Own;
  tilt: number;
  /** 1 when it faces the sheet, less when it is turned around its stick, and below 0 when it looks the other way. */
  wide: number;
  /** How much of it is still missing all around, while it grows out of the line. */
  short: number;
}
export interface Stick {
  from: Own;
  to: Own;
  r: number;
}
export interface Light {
  /** Half the width of the sheet, and how much of it hangs down. */
  half: number;
  hangs: number;
  fire: Own;
  bright: number;
  figures: Shade[];
  sticks: Stick[];
  /** Where somebody touches the cloth from the seats: a place on it, how wide, and how deep. */
  paws: [u: number, y: number, wide: number, deep: number][];
  /** How much of the visitor's line can be seen. */
  ink: number;
}

const THEATRE = `
uniform vec3 u_middle, u_along, u_tolamp;
uniform vec4 u_fire;    // where the flame is, in the directions of the theatre, and how bright
uniform vec4 u_sheet;   // half its width, its lower and upper edge, how much of it hangs down
uniform highp sampler2DArray u_cuts;
uniform vec4 u_where[${FIGURES}];   // where a figure is, and how far it is tilted
uniform vec4 u_what[${FIGURES}];    // the middle of its picture, half its side, and which picture
uniform vec2 u_how[${FIGURES}];     // how wide it is, and how much of it is missing
uniform int u_figures;
vec3 outside(vec3 p) { return u_middle + u_along * p.x + u_tolamp * p.z + vec3(0.0, p.y, 0.0); }
// How much of the flame a figure hides from a point, for three colours. Red light finds its way a little farther.
vec3 hidden(int i, vec3 p, float dot_) {
  vec4 a = u_where[i], b = u_what[i];
  float near = u_fire.z - a.z, t = near / (u_fire.z - p.z);
  if (a.z <= p.z + 0.004 || near <= 0.01) return vec3(0.0);
  vec2 q = mix(u_fire.xy, p.xy, t) - a.xy;
  float c = cos(a.w), s = sin(a.w);
  q = vec2((q.x * c + q.y * s) / u_how[i].x, q.y * c - q.x * s) - b.xy;
  vec2 v = q / b.z, off = max(abs(v) - 0.99, 0.0);
  float d = texture(u_cuts, vec3(v * 0.5 + 0.5, b.w)).r + length(off) * b.z + u_how[i].y;
  vec3 blur = ${FLAME.toFixed(4)} * (1.0 - t) * vec3(1.18, 1.0, 0.88) + dot_ * t;
  return 1.0 - smoothstep(-blur, blur, vec3(d));
}`;

const SHEET = `${THEATRE}
layout(location = 0) in vec2 a_at;    // from -1 to 1 along it, from 0 to 1 up
uniform vec4 u_paws[${PAWS}];
out vec3 v_at, v_normal, v_own;
vec3 cloth(vec2 a) {
  float x = a.x * u_sheet.x, loose = 1.0 - a.y;
  // It is tied to the bar at seven places and sags in between.
  float sag = abs(sin(a.x * 9.4248));
  float y = mix(mix(u_sheet.z, u_sheet.y, u_sheet.w), u_sheet.z, a.y) - 0.022 * sag * smoothstep(0.55, 1.0, a.y);
  float z = 0.013 * sin(x * 8.3 + 1.4 * sin(x * 2.3 + 0.6)) * (0.35 + 0.65 * loose) + 0.006 * sin(x * 19.0 + a.y * 2.0) * (0.4 + sag * a.y);
  z += 0.007 * sin(u_time * 0.83 + x * 2.2) * loose + 0.003 * sin(u_time * 1.9 + x * 5.0) * loose;
  for (int i = 0; i < ${PAWS}; i++) {
    vec4 d = u_paws[i];
    vec2 o = (vec2(x, y) - d.xy) / max(d.z, 0.01);
    z += d.w * exp(-dot(o, o));
  }
  return vec3(x, y, z);
}
void main() {
  v_own = cloth(a_at);
  vec2 e = vec2(0.012, 0.0);
  vec3 n = normalize(cross(cloth(a_at + e) - cloth(a_at - e), cloth(a_at + e.yx) - cloth(a_at - e.yx)));
  v_normal = u_along * n.x + vec3(0.0, n.y, 0.0) + u_tolamp * n.z;
  v_at = outside(v_own);
  gl_Position = u_look * vec4(v_at, 1.0);
}`;
const SHEET_PAINT = `${THEATRE}
${GRAIN}
in vec3 v_at, v_normal, v_own;
uniform sampler2D u_line;
uniform float u_ink;
uniform vec4 u_sticks[${STICKS * 2}];   // both ends on the sheet, how thick a stick is there and how soft
uniform int u_many;
out vec4 o_colour;
void main() {
  vec2 p = v_own.xy;
  float dot_ = max(length(vec2(dFdx(p.x), dFdy(p.x))), length(vec2(dFdx(p.y), dFdy(p.y))));
  vec3 lit = vec3(1.0);
  for (int i = 0; i < u_figures; i++) lit *= 1.0 - hidden(i, v_own, dot_);
  for (int i = 0; i < u_many; i++) {
    vec4 a = u_sticks[i * 2], b = u_sticks[i * 2 + 1];
    vec2 way = b.xy - a.xy;
    float h = clamp(dot(p - a.xy, way) / dot(way, way), 0.0, 1.0), r = mix(a.z, b.z, h), blur = mix(a.w, b.w, h) + dot_;
    lit *= 1.0 - (1.0 - smoothstep(max(0.0, r - blur), r + blur, length(p - a.xy - way * h))) * min(1.0, 1.5 * r / blur);
  }
  vec2 own = vec2(p.x / u_sheet.x, (p.y - u_sheet.y) / (u_sheet.z - u_sheet.y));
  lit *= 1.0 - 0.96 * u_ink * texture(u_line, vec2(own.x * 0.5 + 0.5, own.y)).r;

  // Linen: long threads of uneven thickness, both ways. It was folded in the bag, and it has a hem.
  vec2 thread = p * 760.0;
  float fine = smoothstep(2.6, 0.9, max(fwidth(thread.x), fwidth(thread.y)));
  float web = 0.11 * (noise(vec2(p.x * 260.0, p.y * 7.0)) - 0.5) + 0.13 * (noise(vec2(p.x * 7.0 + 9.0, p.y * 260.0)) - 0.5)
    + 0.10 * (fbm(p * 3.1) - 0.5) + 0.09 * sin(thread.x) * sin(thread.y) * fine;
  float fold = 0.0;
  for (int i = -1; i <= 1; i++) { float d = (p.x - float(i) * u_sheet.x * 0.5) / 0.0065; fold += d * exp(-d * d); }
  { float d = (p.y - mix(u_sheet.y, u_sheet.z, 0.5)) / 0.0065; fold += d * exp(-d * d); }
  float edge = min(u_sheet.x - abs(p.x), min(p.y - mix(u_sheet.z, u_sheet.y, u_sheet.w), u_sheet.z - 0.022 * abs(sin(own.x * 9.4248)) - p.y));
  float hem = smoothstep(0.033 + dot_, 0.033 - dot_, edge);
  float run = abs(p.x) > u_sheet.x - 0.05 ? p.y : p.x;
  float stitch = smoothstep(0.0022 + dot_, 0.0010, abs(edge - 0.028)) * step(0.36, fract(run * 58.0));

  vec3 fire = outside(u_fire.xyz) - v_at, v = normalize(v_at - u_eye), n = normalize(v_normal), c;
  float r2 = dot(fire, fire);
  fire /= sqrt(r2);
  // The lamp throws a pool of light that gets weaker towards the corners.
  vec2 off = p - u_fire.xy;
  float power = u_fire.w * max(0.0, dot(n, fire)) / (0.12 + r2) * mix(0.24, 1.0, exp(-1.5 * dot(off, off)));
  bool seats = dot(v, u_tolamp) > 0.0;
  if (seats) {
    // From the seats, this is what comes through. In the direction of the flame the cloth glows most.
    float ahead = max(0.0, dot(v, fire));
    vec3 spot = vec3(1.0, 0.76, 0.46) * (2.2 * pow(ahead, 260.0) + 1.3 * pow(ahead, 30.0));
    c = power * vec3(1.0, 0.53, 0.175) * (1.8 + 2.4 * spot) * (1.0 + web + 0.09 * fold) * (1.0 - 0.42 * hem) * (1.0 - 0.45 * stitch);
    c *= mix(vec3(0.030, 0.021, 0.020), vec3(1.0), lit);
  } else {
    c = power * vec3(1.0, 0.63, 0.32) * 2.2 * (1.0 + 0.7 * web + 0.16 * fold) * (1.0 - 0.10 * hem) * (1.0 - 0.4 * stitch);
    c *= mix(vec3(0.060, 0.050, 0.055), vec3(1.0), lit);
  }
  c += vec3(0.80, 0.76, 0.66) * (KEYLIGHT * 0.16 * smoothstep(-0.5, 1.0, dot(seats ? -n : n, KEY)) + SUNLIGHT * 0.05) * (1.0 + web);
  o_colour = vec4(film(haze(c, v_at)), 1.0);
}`;

/** Slices of the air between the sheet and the lamp. Where a figure hides the flame, the air stays dark all the way. */
const AIR = `${THEATRE}
layout(location = 0) in vec2 a_at;
out vec3 v_own;
flat out float v_off;
void main() {
  // One slice is a little too close and the next one a little too far, so that both together are right.
  v_off = float(gl_InstanceID & 1) * 2.0 - 1.0;
  float w = u_fire.z * 1.25 * (float(gl_InstanceID) + 0.5) / ${SLICES}.0, k = clamp(w / u_fire.z, 0.0, 1.0);
  vec2 low = mix(vec2(-u_sheet.x, u_sheet.y), u_fire.xy - 0.5, k), high = mix(u_sheet.xz, u_fire.xy + 0.5, k);
  v_own = vec3(mix(low, high, vec2(a_at.x * 0.5 + 0.5, a_at.y)), w);
  gl_Position = u_look * vec4(outside(v_own), 1.0);
}`;
const AIR_PAINT = `${THEATRE}
in vec3 v_own;
flat in float v_off;
uniform float u_haze;
out vec4 o_colour;
void main() {
  // Every dot looks at its own depth, so that nobody sees the slices.
  vec3 d = u_eye - u_middle, eye = vec3(dot(d, u_along), u_eye.y, dot(d, u_tolamp)), ray = v_own - eye;
  vec3 p = v_own + ray * (abs(ray.z) > 0.3 ? (fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(0.0671, 0.00584)))) - 0.5) * v_off * u_fire.z * 1.25 / ${SLICES}.0 / ray.z : 0.0);
  vec3 to = p - u_fire.xyz;
  float r2 = dot(to, to);
  vec3 lit = vec3(1.0);
  for (int i = 0; i < u_figures; i++) lit *= 1.0 - hidden(i, p, 0.002);
  // Only the light that ends up on the sheet has any smoke to shine through.
  vec2 on = u_fire.xy + to.xy * u_fire.z / max(0.05, u_fire.z - p.z);
  float cone = smoothstep(1.05, 0.45, abs(on.x) / u_sheet.x) * smoothstep(0.0, 0.40, on.y - u_sheet.y) * smoothstep(0.0, 0.40, u_sheet.z - on.y) * smoothstep(0.0, 0.3, u_fire.z - p.z);
  float smoke = 0.75 + 0.25 * sin(p.x * 5.0 + u_time * 0.31 + 2.0 * sin(p.y * 3.0 - u_time * 0.23)) * sin(p.y * 6.0 + p.z * 4.0 - u_time * 0.4);
  o_colour = vec4(vec3(1.0, 0.60, 0.25) * lit * cone * smoke * u_haze * u_fire.w / (0.16 + r2), 0.0);
}`;

export class Cloth {
  private readonly sheet: Program;
  private readonly air: Program;
  private readonly mesh: { shape: WebGLVertexArrayObject; count: number };
  private readonly square: { shape: WebGLVertexArrayObject; count: number };
  private readonly cuts: WebGLTexture;
  private readonly line: WebGLTexture;

  constructor(private readonly brush: Painter) {
    const { gl } = brush;
    this.sheet = brush.build(SHEET, SHEET_PAINT);
    this.air = brush.build(AIR, AIR_PAINT);
    this.mesh = this.net(96, 44);
    this.square = this.net(1, 1);
    gl.activeTexture(gl.TEXTURE3);
    this.cuts = this.image(gl.TEXTURE_2D_ARRAY);
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 1, gl.R16F, DOTS, DOTS, LAYERS);
    this.line = this.image(gl.TEXTURE_2D);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.R8, INK.w, INK.h);
    gl.activeTexture(gl.TEXTURE0);
  }
  private net(across: number, up: number) {
    const { gl } = this.brush;
    const at: number[] = [],
      order: number[] = [];
    for (let j = 0; j <= up; j++)
      for (let i = 0; i <= across; i++) {
        at.push((i / across) * 2 - 1, j / up);
        if (i === across || j === up) continue;
        const k = j * (across + 1) + i;
        order.push(k, k + 1, k + across + 1, k + 1, k + across + 2, k + across + 1);
      }
    const shape = gl.createVertexArray()!;
    gl.bindVertexArray(shape);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(at), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(order), gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    return { shape, count: order.length };
  }
  private image(kind: number) {
    const { gl } = this.brush;
    const image = gl.createTexture()!;
    gl.bindTexture(kind, image);
    for (const name of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
      gl.texParameteri(kind, name, gl.LINEAR);
    for (const name of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
      gl.texParameteri(kind, name, gl.CLAMP_TO_EDGE);
    return image;
  }

  /** Keeps an outline, so that it can throw a shadow. */
  keep(layer: number, { data }: Distances) {
    const { gl } = this.brush;
    gl.activeTexture(gl.TEXTURE3);
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.cuts);
    gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, layer, DOTS, DOTS, 1, gl.RED, gl.FLOAT, data);
    gl.activeTexture(gl.TEXTURE0);
  }
  /** Takes over what the visitor has drawn, white on black. */
  write(picture: HTMLCanvasElement) {
    const { gl } = this.brush;
    gl.activeTexture(gl.TEXTURE3);
    gl.bindTexture(gl.TEXTURE_2D, this.line);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RED, gl.UNSIGNED_BYTE, picture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.activeTexture(gl.TEXTURE0);
  }

  private begin(program: Program, picture: Picture, { fire, bright, half, hangs, figures }: Light) {
    const { gl } = this.brush;
    const at = this.brush.use(program, picture);
    gl.uniform3fv(at.u_middle, MIDDLE);
    gl.uniform3fv(at.u_along, ALONG);
    gl.uniform3fv(at.u_tolamp, TO_LAMP);
    gl.uniform4f(at.u_fire, ...fire, bright);
    gl.uniform4f(at.u_sheet, half, LOW, TOP, hangs);
    gl.uniform1i(at.u_figures, figures.length);
    if (figures.length) {
      gl.uniform4fv(
        at.u_where,
        figures.flatMap(({ at, tilt }) => [...at, tilt]),
      );
      gl.uniform4fv(
        at.u_what,
        figures.flatMap(({ middle, half, layer }) => [...middle, half, layer]),
      );
      gl.uniform2fv(
        at.u_how,
        figures.flatMap(({ wide, short }) => [wide, short]),
      );
    }
    gl.activeTexture(gl.TEXTURE3);
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.cuts);
    gl.uniform1i(at.u_cuts, 3);
    gl.activeTexture(gl.TEXTURE4);
    gl.bindTexture(gl.TEXTURE_2D, this.line);
    gl.uniform1i(at.u_line, 4);
    gl.activeTexture(gl.TEXTURE0);
    return at;
  }

  draw(picture: Picture, light: Light) {
    if (light.hangs < 0.01) return;
    const { gl } = this.brush;
    const at = this.begin(this.sheet, picture, light);
    const paws = new Float32Array(PAWS * 4);
    light.paws.slice(0, PAWS).forEach((paw, i) => paws.set(paw, i * 4));
    gl.uniform4fv(at.u_paws, paws);
    const sticks = light.sticks.slice(0, STICKS);
    gl.uniform1i(at.u_many, sticks.length);
    if (sticks.length)
      gl.uniform4fv(
        at.u_sticks,
        sticks.flatMap(({ from, to, r }) =>
          [from, to].flatMap((end) => {
            const [u, y, more] = thrown(end);
            return [u, y, r * more, soft(more)];
          }),
        ),
      );
    gl.uniform1f(at.u_ink, light.ink);
    gl.bindVertexArray(this.mesh.shape);
    gl.drawElements(gl.TRIANGLES, this.mesh.count, gl.UNSIGNED_SHORT, 0);
    gl.bindVertexArray(null);
  }

  /** The light in the air, `haze` times as strong as usual. */
  shine(picture: Picture, light: Light, haze: number) {
    if (haze * light.bright < 0.005) return;
    const { gl } = this.brush;
    const at = this.begin(this.air, picture, light);
    gl.uniform1f(at.u_haze, (2.1 * haze) / SLICES);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.depthMask(false);
    gl.bindVertexArray(this.square.shape);
    gl.drawElementsInstanced(gl.TRIANGLES, this.square.count, gl.UNSIGNED_SHORT, 0, SLICES);
    gl.bindVertexArray(null);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
  }
}
