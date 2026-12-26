// A sunlit wall with a key on a cord, and a shadow that belongs to a simulation.
//
// Everything is in centimetres from the nail, y down, so the swing on the wall keeps the time a
// real one would. The key was modelled and path traced once: its maps hold which way each point
// faces, and three little spheres hold how brass, worn brass and cotton look in this light. The
// wall relights the key from those as it turns. The shadow is drawn from its own angle and its
// own length, which is why it can be wrong.

export interface Pose {
  angle: number; // radians from hanging straight down
  length: number; // from the nail to the middle of the weight
}
export interface Look {
  time: number;
  key: (Pose & { turn: number }) | null;
  shadow: Pose & { soft: number; dark: number };
  hand?: number; // when somebody holds the string: how much of a real centimetre one centimetre of it takes here
}
export interface Frame {
  width: number; // css pixels
  height: number;
  nail: [number, number]; // css pixels
  cm: number; // css pixels per centimetre
  edges: [number, number, number][]; // the sides of the patch of sun: a direction, and how far along it the light begins
  bars: [number, number, number][]; // the window's bars, given the same way
  sun?: [number, number, number]; // its colour
  leaves?: [number, number, number, number]; // where the branches fall: left, top, width and height, a negative width to mirror them
}

const NOISE = `
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.0), f.x), f.y); }
float fbm(vec2 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { s += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.3; a *= 0.5; } return s; }`;
const VERTEX = `#version 300 es
void main() { gl_Position = vec4(vec2(gl_VertexID % 2, gl_VertexID / 2) * 4.0 - 1.0, 0.0, 1.0); }`;

// Plaster, once per size: how it catches low sun, how its colour varies and how rough it is under a pencil
const PLASTER = `#version 300 es
precision highp float;
uniform vec2 size, nail; uniform float cm; out vec4 color;${NOISE}
float height(vec2 p) {
  vec2 w = vec2(fbm(p * 0.07), fbm(p * 0.07 + 31.0)) * 7.0;
  float swept = fbm((mat2(0.8, -0.6, 0.6, 0.8) * p + w) * vec2(0.1, 0.34));   // the sweep of a trowel
  return swept * 0.9 + fbm(p * 0.8 + 5.0) * 0.1 + fbm(p * 4.0) * 0.022 + noise(p * 14.0) * 0.004;
}
void main() {
  vec2 p = (vec2(gl_FragCoord.x, size.y - gl_FragCoord.y) - nail) / cm; float e = 0.06, h = height(p);
  vec2 slope = vec2(height(p + vec2(e, 0)) - h, height(p + vec2(0, e)) - h) / e;
  vec3 n = normalize(vec3(-slope * 0.75, 1.0)), sun = normalize(vec3(-0.62, -0.50, 0.60));
  color = vec4(clamp(dot(n, sun) / sun.z * 0.5, 0.0, 1.0), fbm(p * 0.22 + 3.0), h, noise(p * 13.0) * 0.6 + noise(p * 31.0) * 0.4);
}`;

const WALL = `#version 300 es
precision highp float;
uniform vec2 size, nail; uniform float cm, time, held; uniform vec4 key, shadow, box, grove; uniform vec3 edges[3], bars[2], tint;
uniform sampler2D plaster, maps, shape, light, leaves, marks, bunch, hand;
out vec4 color;
const vec4 SPRITE = vec4(-3.7, 7.0, 7.4, 18.3);     // the key's picture in its own frame: left, top, width, height
const float MIDDLE = -2.4;                          // the middle of its weight, in the same frame
const vec2 CAST = vec2(2.25, 1.8);                  // how far the sun throws a shadow from that far off the wall
float dither(vec2 p) { return fract(sin(dot(p, vec2(12.99, 78.23))) * 43758.5); }
vec3 lin(vec3 c) { return pow(c, vec3(2.2)); }
vec2 into(vec2 p, float a) { return vec2(p.x * cos(a) - p.y * sin(a), p.x * sin(a) + p.y * cos(a)); }
vec2 place(vec2 q, float len) { return vec2(q.x - SPRITE.x, SPRITE.y - (len + MIDDLE - q.y)) / SPRITE.zw; }
bool inside(vec2 uv) { return all(greaterThan(uv, vec2(0.0))) && all(lessThan(uv, vec2(1.0))); }
float covered(vec2 uv, float lod) { return inside(uv) ? textureLod(shape, vec2(uv.x * 0.5, uv.y), lod).r : 0.0; }
float rod(vec2 p, vec2 a, vec2 b, float r, float s) { vec2 d = b - a; float t = clamp(dot(p - a, d) / dot(d, d), 0.0, 1.0); return 1.0 - smoothstep(-s, s, length(p - a - d * t) - r); }

float soft(sampler2D picture, vec2 p, vec4 r, float s) {   // a silhouette covering r (left, top, width, height), out of focus by s
  float lod = log2(max(1.0, s * 28.0)), dark = 0.0;
  for (int i = 0; i < 9; i++) { vec2 uv = (p + vec2(i % 3 - 1, i / 3 - 1) * s * 0.55 - r.xy) / r.zw; dark += inside(uv) ? textureLod(picture, uv, lod).r / 9.0 : 0.0; }
  return dark;
}
float handheld(vec2 p) {                            // somebody's hand, holding their keys by a string
  float s = shadow.z, big = max(0.8, held), keys = big * 1.2, end = shadow.y * held;
  vec2 q = into(p, shadow.x);
  float d = soft(bunch, (q - vec2(0.0, end)) / keys, vec4(-5.0, -5.2, 10.0, 10.4), s * 0.7 / keys);
  d = max(d, soft(hand, into(p, shadow.x * -0.05) / big, vec4(-34.0, -21.0, 38.0, 23.0), s / big));
  return max(d, rod(q, vec2(0), vec2(0, end - 4.2 * keys), 0.15, s * 0.6 + 0.02) * min(1.0, 0.3 / (s + 0.1)));
}
float blocked(vec2 p) {                             // what stands between the sun and this point
  if (held > 0.0) return handheld(p) * shadow.w;
  float s = shadow.z, lod = log2(max(1.0, s * 60.0)), dark = 0.0;
  vec2 q = into(p - CAST, shadow.x), uv = place(q, shadow.y);
  for (int i = 0; i < 9; i++) { vec2 o = vec2(i % 3 - 1, i / 3 - 1) * s * 0.5 / SPRITE.zw; dark += covered(uv + o, lod) / 9.0; }
  float cord = rod(q, vec2(0), vec2(0, shadow.y + MIDDLE - SPRITE.y + 0.1), 0.17, s + 0.02) * min(1.0, 0.24 / (s + 0.1));
  float pin = max(rod(p, vec2(0), CAST * 0.8, 0.16, 0.06), rod(p, CAST * 0.8, CAST * 0.8, 0.46, 0.09));
  return max(max(dark, cord) * shadow.w, pin);
}
float sunlight(vec2 p) {                            // a window, some way off, with leaves outside it
  float s = 1.0;
  for (int i = 0; i < 3; i++) s *= smoothstep(-1.5, 1.5, dot(p, edges[i].xy) - edges[i].z);
  for (int i = 0; i < 2; i++) { float d = dot(p, bars[i].xy) - bars[i].z; s *= 1.0 - 0.72 * exp(-d * d / 1.7); }
  vec2 g = vec2(sin(time * 0.61 + p.y * 0.07), sin(time * 0.47 + p.x * 0.05)) * 0.7 + vec2(sin(time * 1.7 + p.x * 0.2), 0.0) * 0.16;
  vec2 uv = (p + g - grove.xy) / grove.zw;
  return s * (1.0 - (inside(uv) ? 0.8 * textureLod(leaves, uv, 1.6).r : 0.0));
}
vec4 hung(vec2 p) {                                 // the cord and the key in front of the wall
  vec2 q = into(p, key.x), uv; float len = key.y, squeeze = cos(key.z), px = 1.0 / cm;
  vec4 c = vec4(0.0); vec3 n = vec3(0, 0, 1); float cord = 1.0, wear = 0.0, open = 1.0, top = len + MIDDLE - SPRITE.y;
  float lod = max(0.0, log2(60.0 / cm));            // the pictures have 60 dots to the centimetre
  uv = place(vec2(q.x / squeeze, q.y), len);
  if (q.y < top + 0.02 && q.y > -0.2) {             // three strands twisted together
    float u = q.x / 0.2, s = fract(q.y * 2.6 + u * 0.42) - 0.5;
    c.a = 1.0 - smoothstep(-px, px, abs(q.x) - 0.2 + 0.03 * smoothstep(0.3, 0.5, abs(s)));
    n.xy = vec2(u * 0.75, s * 1.5); open = 1.0 - 0.55 * smoothstep(0.25, 0.5, abs(s));
  } else if (inside(uv)) {
    vec2 k = vec2(uv.x * 0.25, uv.y);
    c.a = textureLod(shape, vec2(uv.x * 0.5, uv.y), lod).r; cord = textureLod(shape, vec2(uv.x * 0.5 + 0.5, uv.y), lod).r;
    n.xy = vec2(textureLod(maps, k, lod).r, textureLod(maps, k + vec2(0.25, 0), lod).r) * 2.0 - 1.0;
    wear = textureLod(maps, k + vec2(0.5, 0), lod).r; open = textureLod(maps, k + vec2(0.75, 0), lod).r;
  }
  if (c.a < 0.004) return vec4(0.0);
  n.z = sqrt(max(0.0, 1.0 - dot(n.xy, n.xy)));
  n = vec3(n.x * cos(key.z) + n.z * sin(key.z), n.y, n.z * cos(key.z) - n.x * sin(key.z));
  n.xy = vec2(n.x * cos(key.x) - n.y * sin(key.x), n.x * sin(key.x) + n.y * cos(key.x));
  vec2 m = vec2(0.5 + 0.475 * n.x, 0.5 - 0.475 * n.y) * vec2(1.0 / 3.0, 1.0);
  vec3 brass = mix(lin(textureLod(light, m + vec2(1.0 / 3.0, 0), 0.0).rgb), lin(textureLod(light, m, 0.0).rgb), 0.3 + 0.7 * wear) * 1.18;
  vec3 cotton = lin(textureLod(light, m + vec2(2.0 / 3.0, 0), 0.0).rgb) * 0.92;
  c.rgb = mix(brass, cotton, cord) * mix(0.22, 1.0, open * open);
  return c;
}
void main() {
  vec2 px = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y), p = (px - nail) / cm;
  vec4 rough = texelFetch(plaster, ivec2(gl_FragCoord.xy), 0);
  float sun = sunlight(p), lit = sun * (1.0 - blocked(p));
  vec3 paint = vec3(0.27, 0.385, 0.205) * (0.88 + 0.24 * rough.g) * mix(vec3(0.94, 1.0, 1.06), vec3(1.05, 1.0, 0.92), rough.g);
  vec2 at = (p - box.xy) / box.zw;
  float lead = inside(at) ? texture(marks, at).r : 0.0;
  paint = mix(paint, vec3(0.035, 0.045, 0.05), smoothstep(0.16, 0.7, lead * (0.55 + 0.85 * rough.a)) * 0.88);
  vec3 c = paint * (tint * lit * (rough.r * 2.0) + vec3(0.12, 0.19, 0.26) * (0.8 + 0.4 * rough.b) + vec3(0.07, 0.06, 0.035) * sun);
  float head = held > 0.0 ? 0.0 : 1.0 - smoothstep(-0.6 / cm, 0.6 / cm, length(p) - 0.46);
  vec4 k = key.w > 0.0 ? hung(p) : vec4(0.0);           // no key when there is only its shadow
  c = mix(c, k.rgb * mix(0.3, 1.0, sun), k.a);
  if (head > 0.0) {                                 // the nail
    vec2 n = p / 0.46; float r = length(n);
    c = mix(c, lin(textureLod(light, vec2((0.5 + 0.475 * n.x * r) / 3.0, 0.5 + 0.475 * n.y * r), 1.0).ggg) * vec3(0.62, 0.66, 0.7) * mix(0.35, 1.0, sun), head);
  }
  c = pow(c, vec3(1.0 / 2.2));
  color = vec4(c + (dither(px) - 0.5) / 255.0, 1.0);
}`;

export const image = (src: string) =>
  new Promise<HTMLImageElement>((done, fail) => {
    const i = new Image();
    i.onload = () => done(i);
    i.onerror = fail;
    i.src = src;
  });

/** Branches outside the window, drawn once and blurred by how far away they are. */
export function branches() {
  const c = document.createElement('canvas'),
    g = c.getContext('2d')!;
  c.width = c.height = 512;
  g.fillStyle = g.strokeStyle = '#fff';
  let seed = 11;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const leaf = (x: number, y: number, a: number, l: number) => {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.beginPath();
    g.moveTo(0, 0);
    g.quadraticCurveTo(l * 0.45, -l * 0.34, l, 0);
    g.quadraticCurveTo(l * 0.45, l * 0.34, 0, 0);
    g.fill();
    g.restore();
  };
  for (const [x, y, a, n] of [
    [512, 20, 2.75, 15],
    [512, 120, 2.95, 12],
    [430, 0, 2.2, 9],
    [512, 235, 3.3, 8],
  ]) {
    let px = x,
      py = y,
      turn = a;
    for (let i = 0; i < n; i++) {
      const nx = px + Math.cos(turn) * 19,
        ny = py + Math.sin(turn) * 19;
      g.lineWidth = 4 - (3 * i) / n;
      g.beginPath();
      g.moveTo(px, py);
      g.lineTo(nx, ny);
      g.stroke();
      if (i > 1)
        for (const side of [-1, 1])
          leaf(nx, ny, turn + side * (0.7 + random() * 0.5), 30 + random() * 20);
      px = nx;
      py = ny;
      turn += (random() - 0.5) * 0.36;
    }
    leaf(px, py, turn, 44);
  }
  return c;
}

export class Wall {
  private gl: WebGL2RenderingContext;
  private programs: Record<
    'plaster' | 'wall',
    { program: WebGLProgram; at: (name: string) => WebGLUniformLocation | null }
  >;
  private textures: WebGLTexture[] = [];
  private res = 1;

  constructor(readonly canvas: HTMLCanvasElement) {
    const gl = canvas.getContext('webgl2', { antialias: false, alpha: false });
    if (!gl) throw new Error('WebGL2 is not available');
    this.gl = gl;
    const build = (fragment: string) => {
      const program = gl.createProgram()!;
      for (const [type, source] of [
        [gl.VERTEX_SHADER, VERTEX],
        [gl.FRAGMENT_SHADER, fragment],
      ] as const) {
        const shader = gl.createShader(type)!;
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
          throw new Error(gl.getShaderInfoLog(shader) ?? 'shader');
        gl.attachShader(program, shader);
      }
      gl.linkProgram(program);
      const found = new Map<string, WebGLUniformLocation | null>();
      return {
        program,
        at: (name: string) => {
          if (!found.has(name)) found.set(name, gl.getUniformLocation(program, name));
          return found.get(name)!;
        },
      };
    };
    this.programs = { plaster: build(PLASTER), wall: build(WALL) };
  }

  /** The key's maps, the leaves, the silhouettes, and an empty sheet for pencil marks. */
  async load(base: string) {
    const { gl } = this,
      [maps, shape, light, bunch, hand] = await Promise.all(
        ['key-maps', 'key-shape', 'key-light', 'bunch', 'hand'].map((n) =>
          image(`${base}${n}.webp`),
        ),
      );
    const blank = document.createElement('canvas');
    blank.width = blank.height = 1;
    gl.useProgram(this.programs.wall.program);
    [null, maps, shape, light, branches(), blank, bunch, hand].forEach((source, unit) => {
      const texture = gl.createTexture()!;
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      if (source) {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
        gl.generateMipmap(gl.TEXTURE_2D);
      }
      const mips = source && source !== blank;
      gl.texParameteri(
        gl.TEXTURE_2D,
        gl.TEXTURE_MIN_FILTER,
        mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR,
      );
      this.textures.push(texture);
      gl.uniform1i(
        this.programs.wall.at(
          ['plaster', 'maps', 'shape', 'light', 'leaves', 'marks', 'bunch', 'hand'][unit],
        ),
        unit,
      );
    });
  }

  /** Lay the plaster again for a new size. */
  set(frame: Frame) {
    const { gl, canvas, programs } = this;
    this.res = Math.min(devicePixelRatio, 2, Math.sqrt(3.6e6 / (frame.width * frame.height)));
    canvas.width = Math.round(frame.width * this.res);
    canvas.height = Math.round(frame.height * this.res);
    gl.viewport(0, 0, canvas.width, canvas.height);
    for (const { program, at } of [programs.plaster, programs.wall]) {
      gl.useProgram(program);
      gl.uniform2f(at('size'), canvas.width, canvas.height);
      gl.uniform2f(at('nail'), frame.nail[0] * this.res, frame.nail[1] * this.res);
      gl.uniform1f(at('cm'), frame.cm * this.res);
    }
    gl.uniform3fv(programs.wall.at('edges'), frame.edges.flat());
    gl.uniform3fv(programs.wall.at('bars'), frame.bars.flat());
    gl.uniform3fv(programs.wall.at('tint'), frame.sun ?? [1.62, 1.31, 0.84]);
    gl.uniform4fv(programs.wall.at('grove'), frame.leaves ?? [-16.6, -8.3, 46, 46]);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.textures[0]);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      canvas.width,
      canvas.height,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      null,
    );
    const target = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, target);
    gl.framebufferTexture2D(
      gl.FRAMEBUFFER,
      gl.COLOR_ATTACHMENT0,
      gl.TEXTURE_2D,
      this.textures[0],
      0,
    );
    gl.activeTexture(gl.TEXTURE5);
    gl.useProgram(programs.plaster.program);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.deleteFramebuffer(target);
  }

  /** Whatever is pencilled on the wall, as a picture covering `box` (left, top, width and height in cm). */
  pencil(picture: HTMLCanvasElement, box: [number, number, number, number]) {
    const { gl } = this;
    gl.activeTexture(gl.TEXTURE5);
    gl.bindTexture(gl.TEXTURE_2D, this.textures[5]);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture);
    gl.useProgram(this.programs.wall.program);
    gl.uniform4f(this.programs.wall.at('box'), ...box);
  }

  draw({ time, key, shadow, hand = 0 }: Look) {
    const { gl } = this,
      { program, at } = this.programs.wall;
    gl.useProgram(program);
    gl.uniform1f(at('time'), time);
    gl.uniform4f(at('key'), key?.angle ?? 0, key?.length ?? 0, key?.turn ?? 0, key ? 1 : 0);
    gl.uniform1f(at('held'), hand);
    gl.uniform4f(at('shadow'), shadow.angle, shadow.length, shadow.soft, shadow.dark);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}
