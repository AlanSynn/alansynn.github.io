// Stacks film frames along time and looks at them in one-point perspective.
//
// The current frame stays parallel to the screen, so the maker's hand is never
// distorted and a pointer can hold on to it. Every earlier frame sits behind it,
// one step further away. Nothing between frames is invented: slow movement gives
// a smooth solid, and a fast one breaks into separate blades.

import type { Shot } from './film';

const vertex = `#version 300 es
in vec2 corner;
in vec3 slice;              // depth, film frame, how far into the thickness of that frame
uniform vec2 view, origin, film, vanish;
uniform float scale, cut;
out vec2 at;
flat out float frame, side;
out float depth;
void main() {
  at = corner * vec2(film.x, slice.x > 0. ? cut : film.y);
  depth = slice.x; frame = slice.y; side = slice.z;
  vec2 p = vanish + (origin + at * scale - vanish) / (1. + depth);
  gl_Position = vec4(p / view * 2. - 1., 0, 1);
  gl_Position.y *= -1.;
}`;

const fragment = `#version 300 es
precision highp float;
in vec2 at;
flat in float frame, side;
in float depth;
uniform sampler2D sheet;
uniform vec2 film, cell, size;
uniform float columns, fog, hand, height, reach;
uniform vec2 ground;        // how thick the mist is near the floor, and where it starts
uniform vec4 words;         // left, top, right, bottom of the text, in device pixels
uniform vec3 page;
out vec4 color;

vec4 texel(vec2 corner, vec2 p) {
  vec4 k = texture(sheet, (corner + clamp(p, vec2(1), cell - 1.)) / size);
  return vec4(k.rgb * k.a, k.a);
}
// Bicubic, so film enlarged to the height of a window has no bilinear lattice.
vec4 enlarge(vec2 corner, vec2 p) {
  vec2 i = floor(p - .5) + .5, f = p - i;
  vec2 w0 = f * (-.5 + f * (1. - .5 * f)), w1 = 1. + f * f * (-2.5 + 1.5 * f);
  vec2 w2 = f * (.5 + f * (2. - 1.5 * f)), w3 = f * f * (-.5 + .5 * f), w12 = w1 + w2;
  vec2 a = i - 1., b = i + w2 / w12, c = i + 2.;
  vec4 k = texel(corner, vec2(b.x, a.y)) * w12.x * w0.y + texel(corner, vec2(a.x, b.y)) * w0.x * w12.y
         + texel(corner, b) * w12.x * w12.y + texel(corner, vec2(c.x, b.y)) * w3.x * w12.y
         + texel(corner, vec2(b.x, c.y)) * w12.x * w3.y;
  float total = w12.x * w0.y + w0.x * w12.y + w12.x * w12.y + w3.x * w12.y + w12.x * w3.y;
  return clamp(k / total, 0., 1.);
}

void main() {
  vec2 corner = vec2(mod(frame, columns), floor(frame / columns)) * cell;
  vec2 p = at / film * cell;
  if (depth <= 0.) { color = enlarge(corner, p); return; }
  vec4 k = texel(corner, p);
  vec3 rgb = k.rgb / max(k.a, .01);
  float a = smoothstep(.42, .82, k.a);                                       // shadows stay on the board
  if (at.y > hand) a *= 1. - smoothstep(.08, .2, (rgb.r - rgb.b) / max(rgb.r, .01)); // so does skin
  float low = smoothstep(ground.y, ground.y + .22, 1. - gl_FragCoord.y / height);
  rgb *= 1. - .17 * side;
  rgb = mix(page, rgb, exp(-depth * (fog + ground.x * low)));
  a *= smoothstep(reach, reach * .84, depth);                                // the oldest frames dissolve
  vec2 here = vec2(gl_FragCoord.x, height - gl_FragCoord.y);
  float away = length(max(max(words.xy - here, here - words.zw), 0.));
  rgb = mix(page, rgb, smoothstep(0., height * .1, away));                   // and nothing passes behind type
  color = vec4(rgb * a, a);
}`;

export interface View {
  width: number;
  height: number;
  /** Top left corner and size of a film pixel, in CSS pixels. */
  x: number;
  y: number;
  scale: number;
  vanish: [number, number];
  /** The words on the same screen: left, top, right, bottom. Film keeps clear of them. */
  words: [number, number, number, number];
}

export class Wake {
  private gl: WebGL2RenderingContext;
  private at: (name: string) => WebGLUniformLocation | null;
  private slices: WebGLBuffer;
  private texture: WebGLTexture | null = null;
  private data: Float32Array;
  private shot?: Shot;
  /** Most device pixels per CSS pixel. Lowered on machines that can't keep up with the film. */
  detail = 2;

  constructor(
    private canvas: HTMLCanvasElement,
    private limit: number,
    private layers: number,
  ) {
    const gl = canvas.getContext('webgl2', {
      alpha: true,
      antialias: false,
      powerPreference: 'high-performance',
    });
    if (!gl) throw new Error('WebGL 2 is not available');
    this.gl = gl;
    const program = gl.createProgram()!;
    for (const [kind, code] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ] as const) {
      const shader = gl.createShader(kind)!;
      gl.shaderSource(shader, code);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS))
      throw new Error(gl.getProgramInfoLog(program) ?? 'link');
    gl.useProgram(program);
    this.at = (name) => gl.getUniformLocation(program, name);

    const quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    const corner = gl.getAttribLocation(program, 'corner');
    gl.enableVertexAttribArray(corner);
    gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);

    this.data = new Float32Array((limit * layers + 1) * 3);
    this.slices = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.slices);
    gl.bufferData(gl.ARRAY_BUFFER, this.data.byteLength, gl.DYNAMIC_DRAW);
    const slice = gl.getAttribLocation(program, 'slice');
    gl.enableVertexAttribArray(slice);
    gl.vertexAttribPointer(slice, 3, gl.FLOAT, false, 0, 0);
    gl.vertexAttribDivisor(slice, 1);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }

  use(shot: Shot, image: HTMLImageElement) {
    const gl = this.gl;
    if (this.texture) gl.deleteTexture(this.texture);
    this.texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, this.texture);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    for (const [k, v] of [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ])
      gl.texParameteri(gl.TEXTURE_2D, k, v);
    this.shot = shot;
    const page = [1, 3, 5].map((i) => parseInt(shot.page.slice(i, i + 2), 16) / 255);
    gl.uniform2f(this.at('film'), ...shot.film);
    gl.uniform2f(this.at('cell'), ...shot.cell);
    gl.uniform2f(this.at('size'), image.naturalWidth, image.naturalHeight);
    gl.uniform1f(this.at('columns'), shot.columns);
    gl.uniform1f(this.at('cut'), shot.wake);
    gl.uniform1f(this.at('hand'), shot.hand);
    gl.uniform2f(this.at('ground'), ...shot.ground);
    gl.uniform3f(this.at('page'), page[0], page[1], page[2]);
  }

  /** `past` lists the frames already shown, newest first. `drift` is the time since the newest, in frames. */
  draw(
    view: View,
    now: number,
    past: ArrayLike<number>,
    count: number,
    drift: number,
    step: number,
    fog: number,
  ) {
    const { gl, canvas, shot, data, layers } = this;
    if (!shot) return;
    const dpr = Math.min(devicePixelRatio || 1, this.detail);
    const w = Math.round(view.width * dpr),
      h = Math.round(view.height * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(this.at('view'), view.width, view.height);
    gl.uniform2f(this.at('origin'), view.x, view.y);
    gl.uniform2f(this.at('vanish'), ...view.vanish);
    gl.uniform1f(this.at('scale'), view.scale);
    gl.uniform1f(this.at('fog'), fog);
    gl.uniform1f(this.at('height'), h);
    gl.uniform4f(this.at('words'), ...(view.words.map((v) => v * dpr) as View['words']));
    gl.uniform1f(this.at('reach'), this.limit * step);
    let n = 0;
    for (let k = Math.min(count, this.limit) - 1; k >= 0; k--) {
      for (let l = layers - 1; l >= 0; l--) {
        const z = k + drift + l / layers;
        if (z <= 0) continue;
        data[n * 3] = z * step;
        data[n * 3 + 1] = past[k];
        data[n * 3 + 2] = l;
        n++;
      }
    }
    data[n * 3] = 0;
    data[n * 3 + 1] = now;
    data[n * 3 + 2] = 0;
    n++;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.slices);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, n * 3);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
  }
}

/**
 * The same stack on a plain 2D canvas, for browsers without WebGL 2 and for ones
 * that lose it. Every fifth frame gets a slice. Mist is laid over what is already
 * drawn before the next slice goes in front of it, so far ones end up palest.
 */
export class Flat {
  private g: CanvasRenderingContext2D;
  private shot?: Shot;
  private image?: HTMLImageElement;
  detail = 1.5;

  constructor(
    private canvas: HTMLCanvasElement,
    private limit: number,
  ) {
    this.g = canvas.getContext('2d')!;
  }

  use(shot: Shot, image: HTMLImageElement) {
    this.shot = shot;
    this.image = image;
  }

  draw(
    view: View,
    now: number,
    past: ArrayLike<number>,
    count: number,
    drift: number,
    step: number,
    fog: number,
  ) {
    const { g, canvas, shot, image } = this;
    if (!shot || !image) return;
    const dpr = Math.min(devicePixelRatio || 1, this.detail),
      every = 5;
    const w = Math.round(view.width * dpr),
      h = Math.round(view.height * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, view.width, view.height);
    const [cw, ch] = shot.cell,
      sx = cw / shot.film[0],
      sy = ch / shot.film[1],
      [vx, vy] = view.vanish;
    const slice = (
      frame: number,
      depth: number,
      x: number,
      y: number,
      wide: number,
      tall: number,
    ) => {
      const k = view.scale / (1 + depth),
        left = vx + (view.x - vx) / (1 + depth),
        top = vy + (view.y - vy) / (1 + depth);
      g.drawImage(
        image,
        (frame % shot.columns) * cw + x * sx,
        Math.floor(frame / shot.columns) * ch + y * sy,
        wide * sx,
        tall * sy,
        left + x * k,
        top + y * k,
        wide * k,
        tall * k,
      );
    };
    const reach = this.limit * step;
    for (let i = Math.min(count, this.limit) - 1; i >= 0; i--) {
      if ((i + Math.floor(drift)) % every) continue;
      const depth = (i + drift) * step;
      if (depth <= 0) continue;
      g.globalAlpha = Math.min(1, Math.max(0, (reach - depth) / (reach * 0.16)));
      slice(past[i], depth, 2, 2, shot.film[0] - 4, shot.hand - 4);
      if (shot.wake > shot.hand)
        slice(past[i], depth, 64, shot.hand - 2, shot.film[0] - 66, shot.wake - shot.hand); // the maker's hand is at the left here
      g.globalAlpha = 1 - Math.exp(-every * step * (fog + 1.2));
      g.globalCompositeOperation = 'source-atop';
      g.fillStyle = shot.page;
      g.fillRect(0, 0, view.width, view.height);
      g.globalCompositeOperation = 'source-over';
    }
    g.globalAlpha = 1;
    const [l, t, r, b] = view.words,
      soft = view.height * 0.1; // keep clear of the words
    g.save();
    g.filter = `blur(${soft / 3}px)`;
    g.globalCompositeOperation = 'destination-out';
    g.fillRect(l - soft / 2, t - soft / 2, r - l + soft * 2, b - t + soft);
    g.restore();
    slice(now, 0, 0, 0, shot.film[0] - 2, shot.film[1] - 2);
  }
}
