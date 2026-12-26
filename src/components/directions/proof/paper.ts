// A sheet of paper folded like a fan, seen from wherever the visitor stands.
//
// Seen from above, the sheet is a zigzag. Every left-facing side (a) carries a strip of one
// picture and every right-facing side (b) a strip of the other. The screen is the wall behind
// the sheet and stays put while the eye moves, so the only thing that changes is which sides
// can be seen. The light comes from the left. Each pair of sides shades and tints its partner
// across the valley between them.

import type { Side } from './art';

export interface Fold {
  side: Side;
  from: number; // where this strip sits in its picture, 0 to 1
  to: number;
  pair: number; // the middle of the strip it faces across the valley
  slope: number; // radians away from flat
  x: [number, number]; // left and right edge, in screen pixels
  z: [number, number]; // distance in front of the wall
}
export interface Eye {
  x: number;
  y: number;
  far: number;
}

/** Lay `count` pleats left to right from `x`. `half` is the true width of one side. */
export function pleat(
  count: number,
  x: number,
  half: number,
  slope: (k: number) => number,
): Fold[] {
  const folds: Fold[] = [];
  for (let k = 0; k < count; k++) {
    const angle = slope(k),
      run = half * Math.cos(angle),
      rise = half * Math.sin(angle);
    const strip = { from: k / count, to: (k + 1) / count, slope: angle };
    folds.push({ ...strip, side: 'a', pair: (k - 0.5) / count, x: [x, x + run], z: [0, rise] });
    folds.push({
      ...strip,
      side: 'b',
      pair: (k + 1.5) / count,
      x: [x + run, x + 2 * run],
      z: [rise, 0],
    });
    x += 2 * run;
  }
  return folds;
}

/** Where a point of the sheet lands on the screen. */
export const project = (eye: Eye, x: number, z: number) =>
  (x * eye.far - eye.x * z) / (eye.far - z);

// Two ways to look at the sheet. Heights grow downward and depths grow toward the visitor.
const depths = (near: number, far: number) => [
  (far + near) / (far - near),
  (-2 * far * near) / (far - near),
];

/** The screen is a window onto the wall, and it stays put while the eye moves. */
export function through(eye: Eye, width: number, height: number, deep: number) {
  const { x, y, far: d } = eye,
    [a, b] = depths(d - 1.5 * deep, d + deep);
  return [
    (2 * d) / width,
    0,
    0,
    0,
    0,
    (-2 * d) / height,
    0,
    0,
    1 - (2 * x) / width,
    (2 * y) / height - 1,
    -a,
    -1,
    -d,
    d,
    a * d + b,
    d,
  ];
}
/** The eye turns to face a point, the way a person looks at something on a wall. Upright edges stay upright. */
export function toward(
  at: [number, number],
  eye: [number, number, number],
  zoom: number,
  width: number,
  height: number,
  deep: number,
) {
  const [ex, ey, ez] = eye,
    away = Math.hypot(at[0] - ex, ez),
    s = (at[0] - ex) / away,
    c = ez / away,
    back = ez * c - ex * s;
  const [a, b] = depths(away - deep, away + deep),
    h = (2 * zoom) / width,
    v = (-2 * zoom) / height,
    drop = (v * (ey - at[1])) / away;
  return [
    h * c,
    drop * s,
    a * s,
    s,
    0,
    v,
    0,
    0,
    h * s,
    -drop * c,
    -a * c,
    -c,
    h * (-ex * c - ez * s),
    drop * back - v * ey,
    a * back + b,
    back,
  ];
}
/** Where a point lands in a view, as a share of its width and height, and how far away it is. */
export function land(view: number[], x: number, y: number, z: number) {
  const [u, v, , w] = [0, 1, 2, 3].map(
    (r) => view[r] * x + view[4 + r] * y + view[8 + r] * z + view[12 + r],
  );
  return { x: (1 + u / w) / 2, y: (1 - v / w) / 2, away: w };
}

/** The sides that can be seen between two screen columns, nearest last. */
export function seen(folds: Fold[], eye: Eye, left: number, right: number) {
  const found: { fold: Fold; at: [number, number] }[] = [];
  for (const fold of folds) {
    const at: [number, number] = [
      project(eye, fold.x[0], fold.z[0]),
      project(eye, fold.x[1], fold.z[1]),
    ];
    if (at[1] - at[0] > 0.2 && at[1] > left && at[0] < right) found.push({ fold, at });
  }
  return found;
}

const VERTEX = `#version 300 es
in vec2 place; in float high; in vec2 paper; in vec4 turn;
uniform mat4 view; uniform float tall;
out vec2 at; out vec4 fold;
void main() {
  gl_Position = view * vec4(place.x, high * tall, place.y, 1.0);
  if (turn.x == 0.0) gl_Position.z = 0.999 * gl_Position.w;
  at = vec2(paper.x, high); fold = vec4(turn.xyz, paper.y);
}`;
const FRAGMENT = `#version 300 es
precision highp float;
in vec2 at; in vec4 fold;                 // fold: side, slope, middle of the facing strip, distance from the valley
uniform sampler2D a, b; uniform vec2 light; uniform vec2 grain; uniform float bleed;
out vec4 color;
vec3 lin(vec3 c) { return pow(c, vec3(2.2)); }
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.0), f.x), f.y); }
void main() {
  if (fold.x == 0.0) { color = vec4(vec3(0.01, 0.01, 0.12), 1.0) * 0.5 * fold.w * fold.w; return; }
  float side = fold.x, s = sin(fold.y), c = cos(fold.y), x = fold.w;
  vec2 uv = vec2(at.x, at.y), facing = vec2(fold.z, at.y);
  vec3 own = side < 0.0 ? texture(a, uv).rgb : texture(b, uv).rgb;
  vec3 other = vec3(0.0);                 // the facing strip, blurred, because paper scatters what it reflects
  for (int i = -3; i <= 3; i++) {
    vec2 q = facing + vec2(0.0, float(i) * 0.017);
    other += lin(side < 0.0 ? textureLod(b, q, bleed).rgb : textureLod(a, q, bleed).rgb) / 7.0;
  }
  float open = -cos(2.0 * fold.y);        // cosine of the angle between the two sides
  float hidden = clamp(0.5 * (1.0 + (open - x) / sqrt(x * x + 1.0 - 2.0 * x * open + 1e-4)), 0.0, 1.0);
  float sun = max(0.0, side * s * light.x + c * light.y), sunOther = max(0.0, -side * s * light.x + c * light.y);
  vec3 lit = vec3(0.42 * sun + 0.67 * (1.0 - hidden)) + hidden * other * (0.42 * sunOther + 0.55);
  vec3 sheet = lin(own);
  float edge = fwidth(x) + 1e-5, crease = 1.0 - smoothstep(0.0, 1.5, (1.0 - x) / edge), dip = 1.0 - smoothstep(0.0, 1.6, x / edge);
  vec2 g = vec2(at.x * grain.x + side * 31.0, at.y * grain.y);
  float fibre = noise(g * vec2(1.0, 0.35)) * 0.6 + noise(g * 2.7) * 0.4 - 0.5;
  sheet = mix(sheet, vec3(1.0, 0.95, 0.88), crease * min(1.0, s * 1.6) * (0.35 + 0.4 * noise(vec2(at.y * grain.y * 0.7, fold.z * 91.0))));
  color = vec4(pow(sheet * lit * (1.0 + fibre * 0.055) * (1.0 - dip * 0.22 * min(1.0, s * 1.6)), vec3(1.0 / 2.2)), 1.0);
}`;

export class Paper {
  private gl: WebGL2RenderingContext;
  private at: Record<string, WebGLUniformLocation | null> = {};
  private buffer: WebGLBuffer;
  private textures: Record<Side, WebGLTexture>;
  private count = 0;

  constructor(readonly canvas: HTMLCanvasElement) {
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: true });
    if (!gl) throw new Error('WebGL2 is not available');
    this.gl = gl;
    const program = gl.createProgram()!;
    for (const [type, source] of [
      [gl.VERTEX_SHADER, VERTEX],
      [gl.FRAGMENT_SHADER, FRAGMENT],
    ] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
        throw new Error(gl.getShaderInfoLog(shader) ?? 'shader');
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    gl.useProgram(program);
    for (const name of ['view', 'tall', 'a', 'b', 'light', 'grain', 'bleed'])
      this.at[name] = gl.getUniformLocation(program, name);
    this.buffer = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
    let offset = 0;
    for (const [name, size] of [
      ['place', 2],
      ['high', 1],
      ['paper', 2],
      ['turn', 4],
    ] as const) {
      const at = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(at);
      gl.vertexAttribPointer(at, size, gl.FLOAT, false, 36, offset);
      offset += size * 4;
    }
    const more = gl.getExtension('EXT_texture_filter_anisotropic');
    const make = (unit: number) => {
      const texture = gl.createTexture()!;
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      if (more) gl.texParameterf(gl.TEXTURE_2D, more.TEXTURE_MAX_ANISOTROPY_EXT, 8);
      return texture;
    };
    this.textures = { a: make(0), b: make(1) };
    gl.uniform1i(this.at.a, 0);
    gl.uniform1i(this.at.b, 1);
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);
  }

  /** Put a picture on every side that faces one way. */
  print(side: Side, picture: HTMLCanvasElement) {
    const { gl } = this;
    gl.activeTexture(side === 'a' ? gl.TEXTURE0 : gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.textures[side]);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.uniform1f(this.at.bleed, Math.max(0, Math.log2(picture.height / 190)));
  }

  fold(folds: Fold[], shadow = true) {
    const { gl } = this,
      data: number[] = [];
    for (const { x, z } of shadow ? folds : []) {
      // the shadow under the edge
      const corner = (end: 0 | 1, down: number) =>
        data.push(x[end] + down * 9, z[end], 1 + down * 0.045, 0, 1 - down, 0, 0, 0, 0);
      corner(0, 0);
      corner(1, 0);
      corner(0, 1);
      corner(1, 0);
      corner(1, 1);
      corner(0, 1);
    }
    for (const { side, from, to, pair, slope, x, z } of folds) {
      const corner = (end: 0 | 1, high: number) =>
        data.push(
          x[end],
          z[end],
          high,
          end ? to : from,
          (side === 'a') === (end === 1) ? 1 : 0,
          side === 'a' ? -1 : 1,
          slope,
          pair,
          0,
        );
      corner(0, 0);
      corner(1, 0);
      corner(0, 1);
      corner(1, 0);
      corner(1, 1);
      corner(0, 1);
    }
    this.count = data.length / 9;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.DYNAMIC_DRAW);
  }

  draw(view: number[], tall: number, grain: [number, number]) {
    const { gl, at } = this;
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix4fv(at.view, false, view);
    gl.uniform1f(at.tall, tall);
    gl.uniform2f(at.light, -0.31, 0.951);
    gl.uniform2f(at.grain, ...grain);
    gl.drawArrays(gl.TRIANGLES, 0, this.count);
  }
}

/** The same sheet on a 2D canvas, for browsers without WebGL. Flatter light, same geometry. */
export class PlainPaper {
  private pictures: Partial<Record<Side, HTMLCanvasElement>> = {};
  private folds: Fold[] = [];
  constructor(readonly canvas: HTMLCanvasElement) {}
  print(side: Side, picture: HTMLCanvasElement) {
    this.pictures[side] = picture;
  }
  fold(folds: Fold[]) {
    this.folds = folds;
  }
  draw(view: number[], tall: number) {
    const { width, height } = this.canvas,
      g = this.canvas.getContext('2d')!;
    g.clearRect(0, 0, width, height);
    const facing = this.folds
      .map((fold) => ({
        fold,
        l: land(view, fold.x[0], 0, fold.z[0]),
        r: land(view, fold.x[1], tall, fold.z[1]),
      }))
      .filter(({ l, r }) => r.x > l.x)
      .sort((p, q) => q.l.away + q.r.away - p.l.away - p.r.away); // the nearest ridge covers what is behind it
    for (const {
      fold: { side, from, to, slope },
      l,
      r,
    } of facing) {
      const p = this.pictures[side]!,
        x = l.x * width,
        y = l.y * height,
        w = r.x * width - x + 0.5,
        h = r.y * height - y;
      g.drawImage(p, from * p.width, 0, Math.max(1, (to - from) * p.width), p.height, x, y, w, h);
      const dark = side === 'a' ? 0 : 0.06 * Math.sin(slope),
        deep = dark + 0.2 * Math.sin(slope),
        shade = g.createLinearGradient(x, 0, x + w, 0);
      shade.addColorStop(0, `rgb(120 10 20 / ${side === 'a' ? deep : dark})`);
      shade.addColorStop(1, `rgb(120 10 20 / ${side === 'a' ? dark : deep})`);
      g.fillStyle = shade;
      g.fillRect(x, y, w, h);
    }
  }
}

/** WebGL when the browser has it, and a plain canvas when it does not or takes it away. */
export function sheetOn(
  canvas: HTMLCanvasElement,
  swapped: (paper: PlainPaper) => void,
): Paper | PlainPaper {
  const plain = () => {
    const next = canvas.cloneNode() as HTMLCanvasElement;
    canvas.replaceWith(next);
    return new PlainPaper(next);
  };
  try {
    const paper = new Paper(canvas);
    canvas.addEventListener('webglcontextlost', () => swapped(plain()), { once: true });
    return paper;
  } catch {
    return plain();
  }
}
