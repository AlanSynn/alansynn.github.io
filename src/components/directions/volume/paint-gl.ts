// The room, drawn with plain WebGL2: three flat walls, the exact shadow of the
// solid on each of them, the lit solid with its own cast shadow, and the
// strings that tie every instant to its place on the paper.

import { bandIndices, vertexCount, STRIDE } from './band';
import { HALF_WIDTH, LIFT } from './gesture';
import type { Camera } from './view';

export type RGB = [number, number, number];

export interface Palette {
  paper: RGB;
  ink: RGB;
  ghost: RGB;
  side: RGB;
  floor: RGB;
  front: RGB;
  back: RGB;
  edge: RGB;
  rest: RGB;
}

export interface Room {
  side: number;
  floor: number;
}

export interface Picture {
  camera: Camera;
  /** Seconds the whole gesture takes. */
  length: number;
  palette: Palette;
  room: Room;
  /** Depth of one second. */
  second: number;
  /** Seconds of the gesture drawn so far. */
  drawn: number;
  /** 0 solid, 1 taken apart into instants. */
  apart: number;
  /** Strength of the strings to the paper, and of the line through a crossing. */
  strings: number;
  sight: number;
  /** Where the colour changes: the rest starts, the rest ends, how visible it is. */
  rest: [number, number, number];
  /** The instant under the pointer, its reach in seconds, how strongly it lights up. */
  focus: [number, number, number];
  /** Show the drawing as it was before the edit. */
  before: number;
  dark: boolean;
}

const LIGHT = ((x: number, y: number, z: number) => {
  const l = Math.hypot(x, y, z);
  return [x / l, y / l, z / l];
})(0.42, 0.86, 0.52);
const SHADOW = 1280;
const DISC = 40;

const COLOR = `
vec3 lin(vec3 c){ return c*(c*(c*0.305306011+0.682171111)+0.012522878); }
vec3 srgb(vec3 c){ c=max(c,0.0); return max(1.055*pow(c,vec3(0.416666667))-0.055,0.0); }
// Less than one step of noise, so wide flat walls do not show bands.
float grain(){ return (fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.; }
`;

const WALL_V = `#version 300 es
in vec3 p; uniform mat4 m; out vec3 q;
void main(){ q=p; gl_Position=m*vec4(p,1.); }`;

// Shared by the walls and the shadows on them, so a shadow is the same wall
// with the light taken away.
const WALL_COLOR = `
uniform vec3 paper,side,floorc; uniform vec2 room; uniform float flatness; uniform int which; uniform float first,second,dark;
vec3 wall(vec3 q){
  vec3 c=which==0?paper:which==1?side:floorc;
  c=mix(c,paper,flatness*flatness);
  // The planes darken a little where they meet.
  float a=which==0?min(abs(q.x-room.x),q.y-room.y):which==1?min(q.z,q.y-room.y):min(q.z,abs(q.x-room.x));
  float s=1.-(1.-flatness)*mix(.085,.2,dark)*exp(-max(a,0.)*1.7);
  return c*s;
}`;

const WALL_F = `#version 300 es
precision highp float; precision highp int; in vec3 q; out vec4 o; ${COLOR} ${WALL_COLOR}
void main(){
  vec3 c=wall(q);
  if(which>0){
    // One rule for every second that passes.
    float z=(q.z-first)/second; float w=fwidth(z);
    float d=abs(fract(z+.5)-.5);
    float on=1.-smoothstep(w*.55,w*1.25,d);
    on*=step(-.5,z)*step(z,7.5)*(1.-flatness);
    c=mix(c,c*(dark>.5?1.45:.8),on*.8);
  }
  o=vec4(srgb(c)+grain(),1.);
}`;

const CAST_V = `#version 300 es
in vec3 p; in float t; uniform mat4 m; uniform int which; uniform vec2 room; out vec3 q; out float vt;
void main(){
  q=p; vt=t;
  if(which==0) q.z=0.; else if(which==1) q.x=room.x; else q.y=room.y;
  gl_Position=m*vec4(q,1.);
}`;

const CAST_F = `#version 300 es
precision highp float; precision highp int; in vec3 q; in float vt; out vec4 o; ${COLOR} ${WALL_COLOR}
uniform float drawn,tone; uniform vec3 ink;
void main(){
  if(vt>drawn) discard;
  o=vec4(srgb(mix(wall(q),ink,tone)),1.);
}`;

// The pen is round, so the drawing is every place it touched: a disc for each
// instant, on top of the shadow of the band between them.
const NIB_V = `#version 300 es
in vec2 c; in vec3 at; uniform mat4 m; uniform float radius; out vec3 q; out float vt;
void main(){ q=vec3(at.xy+c*radius,0.); vt=at.z; gl_Position=m*vec4(q,1.); }`;

const DEPTH_V = `#version 300 es
in vec3 p; in float t; uniform mat4 l; out float vt;
void main(){ vt=t; gl_Position=l*vec4(p,1.); }`;
const DEPTH_F = `#version 300 es
precision highp float; in float vt; uniform float drawn,apart,beat;
void main(){
  if(vt>drawn) discard;
  float d=abs(fract(vt/beat)-.5)*2.;
  if(d>mix(1.01,.3,apart)) discard;
}`;

const BAND_V = `#version 300 es
in vec3 p,n; in float t,u,f; uniform mat4 m,l;
out vec3 vp,vn; out float vt,vu; flat out float vf; out vec3 vl;
void main(){
  vp=p; vn=n; vt=t; vu=u; vf=f;
  vec4 s=l*vec4(p+n*.012,1.); vl=s.xyz*.5+.5;
  gl_Position=m*vec4(p,1.);
}`;

const BAND_F = `#version 300 es
precision highp float; precision highp sampler2DShadow;
in vec3 vp,vn; in float vt,vu; flat in float vf; in vec3 vl; out vec4 o; ${COLOR}
uniform vec3 eye,light,front,back,edge,ink,paper,side,floorc,restc;
uniform float drawn,apart,beat,wipe,dark; uniform vec3 rest,focus; uniform sampler2DShadow map;
float lit(){
  if(vl.z>1.) return 1.;
  float s=0.; vec2 e=vec2(1.)/vec2(textureSize(map,0));
  for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++)
    s+=texture(map,vec3(vl.xy+vec2(x,y)*e*1.4,vl.z-.0016));
  return s/9.;
}
void main(){
  if(vt>drawn) discard;
  // Take the solid apart into instants, evenly spaced in time.
  float k=abs(fract(vt/beat)-.5)*2.; float w=fwidth(vt/beat)*1.6;
  float duty=mix(1.2,.3,apart);
  float cover=1.-smoothstep(duty-w,duty+w,k);
  if(apart>.004 && cover<.02) discard;
  vec3 n=normalize(vn); vec3 v=normalize(eye-vp);
  // Colour says when: before, during and after the change of phase.
  float w1=max(fwidth(vt),1e-5);
  float after=smoothstep(rest.x-w1,rest.x+w1,vt);
  float done=smoothstep(rest.y-w1,rest.y+w1,vt);
  vec3 c=vf>1.5?edge:mix(front,back,done);
  float r=after*(1.-done)*rest.z;
  // The rest is grooved, like a grip: one groove for every tenth of a second.
  float g=abs(fract((vt-rest.x)/.1)-.5)*2.; float gw=fwidth(vt/.1)*1.2;
  float groove=smoothstep(.66-gw,.66+gw,g)*(1.-smoothstep(.3,.7,gw));
  c=mix(c,vf>1.5?edge:restc,r);
  c*=1.-r*groove*.42;
  float near=focus.z*exp(-pow((vt-focus.x)/max(focus.y,.01),2.)*2.2);
  c=mix(c,vec3(1.),near*.34);
  // Light bounced from the coloured walls, a high key light, a soft gloss.
  vec3 a=n*n;
  vec3 amb=a.x*(n.x<0.?mix(side,vec3(1.),.25):vec3(.92))
    +a.y*(n.y<0.?mix(floorc,vec3(1.),.12)*.86:vec3(1.12))
    +a.z*(n.z<0.?paper*.82:vec3(1.));
  float nl=max(dot(n,light),0.);
  float s=nl>0.?lit():0.;
  vec3 h=normalize(light+v);
  float gloss=pow(max(dot(n,h),0.),42.)*s*.3;
  float rim=pow(1.-max(dot(n,v),0.),4.)*.12;
  vec3 col=c*(amb*mix(.5,.46,dark)+vec3(1.,.985,.95)*nl*s*.62)+gloss*.55+rim*mix(vec3(1.),floorc,.4);
  // Turning lets colour run along the gesture in the order it was made.
  col=mix(col,ink,smoothstep(wipe-w1*1.5,wipe+w1*1.5,vt));
  o=vec4(srgb(col)+grain(),apart>.004?cover:1.);
}`;

const LINE_V = `#version 300 es
in vec2 c; in vec4 a,b; uniform mat4 m; uniform vec2 size; uniform float width; out float vt; out float len; out float vs;
void main(){
  vec4 A=m*vec4(a.xyz,1.),B=m*vec4(b.xyz,1.);
  vec2 d=(B.xy/B.w-A.xy/A.w)*size; len=length(d); d=len>1e-4?d/len:vec2(1.,0.);
  vec4 P=mix(A,B,c.x); P.xy+=vec2(-d.y,d.x)*c.y*width/size*P.w; vt=a.w; vs=c.x*len*.5;
  gl_Position=P;
}`;
const LINE_F = `#version 300 es
precision highp float; in float vt,vs; uniform vec4 color; uniform float drawn,dash; out vec4 o;
void main(){ if(vt>drawn) discard; if(dash>0. && fract(vs/dash)>.55) discard; o=color; }`;

const toLinear = (c: RGB): RGB =>
  c.map((v) => v * (v * (v * 0.305306011 + 0.682171111) + 0.012522878)) as RGB;

const mixed = (a: RGB, b: RGB, k: number) => a.map((v, i) => v + (b[i] - v) * k) as RGB;

/**
 * Is this WebGL2 without a graphics card? Then the SVG picture is faster, and
 * Chromium leaves out part of a canvas that has something on top of it.
 */
function emulated(gl: WebGL2RenderingContext) {
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  const name = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(name);
}

type Program = { program: WebGLProgram; at: (name: string) => WebGLUniformLocation | null };

export class Painter {
  private gl: WebGL2RenderingContext;
  private wall: Program;
  private cast: Program;
  private nib: Program;
  private depth: Program;
  private band: Program;
  private line: Program;
  private vertices: WebGLBuffer;
  private beforeVertices: WebGLBuffer;
  private bandArrays: WebGLVertexArrayObject[] = [];
  private beforeArray: WebGLVertexArrayObject;
  private wallArray: WebGLVertexArrayObject;
  private wallBuffer: WebGLBuffer;
  private nibArrays: WebGLVertexArrayObject[] = [];
  private nibBuffers: WebGLBuffer[] = [];
  private lineArray: WebGLVertexArrayObject;
  private lineBuffer: WebGLBuffer;
  private shadowTexture: WebGLTexture;
  private shadowTarget: WebGLFramebuffer;
  private count: number;
  private lines = 0;
  private sight = 0;
  private touches = 0;
  private lightMatrix = new Float32Array(16);

  constructor(
    private canvas: HTMLCanvasElement,
    samples: number,
  ) {
    const gl = canvas.getContext('webgl2', {
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
      failIfMajorPerformanceCaveat: true,
    });
    if (!gl || emulated(gl)) throw new Error('No fast WebGL2 here');
    this.gl = gl;
    this.wall = this.link(WALL_V, WALL_F);
    this.cast = this.link(CAST_V, CAST_F);
    this.nib = this.link(NIB_V, CAST_F);
    this.depth = this.link(DEPTH_V, DEPTH_F);
    this.band = this.link(BAND_V, BAND_F);
    this.line = this.link(LINE_V, LINE_F);

    const index = gl.createBuffer()!;
    const indices = bandIndices(samples);
    this.count = indices.length;
    this.vertices = gl.createBuffer()!;
    this.beforeVertices = gl.createBuffer()!;
    const bytes = vertexCount(samples) * STRIDE * 4;
    for (const b of [this.vertices, this.beforeVertices]) {
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, bytes, gl.DYNAMIC_DRAW);
    }
    const layout: Record<string, [number, number]> = {
      p: [3, 0],
      n: [3, 12],
      t: [1, 24],
      u: [1, 28],
      f: [1, 32],
    };
    const attach = (program: Program, buffer: WebGLBuffer) => {
      const array = gl.createVertexArray()!;
      gl.bindVertexArray(array);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      for (const [name, [size, offset]] of Object.entries(layout)) {
        const at = gl.getAttribLocation(program.program, name);
        if (at < 0) continue;
        gl.enableVertexAttribArray(at);
        gl.vertexAttribPointer(at, size, gl.FLOAT, false, STRIDE * 4, offset);
      }
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, index);
      return array;
    };
    this.bandArrays = [this.cast, this.depth, this.band].map((p) => attach(p, this.vertices));
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
    this.beforeArray = attach(this.cast, this.beforeVertices);

    this.wallArray = gl.createVertexArray()!;
    this.wallBuffer = gl.createBuffer()!;
    gl.bindVertexArray(this.wallArray);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.wallBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, 48, gl.DYNAMIC_DRAW);
    const wp = gl.getAttribLocation(this.wall.program, 'p');
    gl.enableVertexAttribArray(wp);
    gl.vertexAttribPointer(wp, 3, gl.FLOAT, false, 0, 0);

    const disc = [0, 0];
    for (let k = 0; k <= DISC; k++) {
      const a = (k / DISC) * Math.PI * 2;
      disc.push(Math.cos(a), Math.sin(a));
    }
    const discBuffer = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, discBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(disc), gl.STATIC_DRAW);
    for (let k = 0; k < 2; k++) {
      const array = gl.createVertexArray()!;
      const buffer = gl.createBuffer()!;
      gl.bindVertexArray(array);
      gl.bindBuffer(gl.ARRAY_BUFFER, discBuffer);
      const c = gl.getAttribLocation(this.nib.program, 'c');
      gl.enableVertexAttribArray(c);
      gl.vertexAttribPointer(c, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, samples * 12, gl.DYNAMIC_DRAW);
      const at = gl.getAttribLocation(this.nib.program, 'at');
      gl.enableVertexAttribArray(at);
      gl.vertexAttribPointer(at, 3, gl.FLOAT, false, 0, 0);
      gl.vertexAttribDivisor(at, 1);
      this.nibArrays.push(array);
      this.nibBuffers.push(buffer);
    }

    this.lineArray = gl.createVertexArray()!;
    this.lineBuffer = gl.createBuffer()!;
    gl.bindVertexArray(this.lineArray);
    const quad = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, -1, 0, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
    const lc = gl.getAttribLocation(this.line.program, 'c');
    gl.enableVertexAttribArray(lc);
    gl.vertexAttribPointer(lc, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.lineBuffer);
    for (const [k, name] of ['a', 'b'].entries()) {
      const at = gl.getAttribLocation(this.line.program, name);
      gl.enableVertexAttribArray(at);
      gl.vertexAttribPointer(at, 4, gl.FLOAT, false, 32, k * 16);
      gl.vertexAttribDivisor(at, 1);
    }
    gl.bindVertexArray(null);

    this.shadowTexture = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, this.shadowTexture);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SHADOW, SHADOW);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    this.shadowTarget = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.shadowTarget);
    gl.framebufferTexture2D(
      gl.FRAMEBUFFER,
      gl.DEPTH_ATTACHMENT,
      gl.TEXTURE_2D,
      this.shadowTexture,
      0,
    );
    gl.drawBuffers([gl.NONE]);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  private link(vertex: string, fragment: string): Program {
    const gl = this.gl;
    const program = gl.createProgram()!;
    for (const [type, source] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS) && !gl.isContextLost()) {
        throw new Error(gl.getShaderInfoLog(shader) ?? 'shader');
      }
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS) && !gl.isContextLost()) {
      throw new Error(gl.getProgramInfoLog(program) ?? 'program');
    }
    const cache = new Map<string, WebGLUniformLocation | null>();
    return {
      program,
      at: (name) => {
        if (!cache.has(name)) cache.set(name, gl.getUniformLocation(program, name));
        return cache.get(name)!;
      },
    };
  }

  /** The solid, and three numbers (x, y, seconds) for every touch of the pen. */
  setBand(vertices: Float32Array, touches: Float32Array, before = false) {
    const gl = this.gl;
    gl.bindBuffer(gl.ARRAY_BUFFER, before ? this.beforeVertices : this.vertices);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, vertices);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.nibBuffers[before ? 1 : 0]);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, touches);
    this.touches = touches.length / 3;
  }

  /**
   * Eight numbers for each line: (x, y, z, seconds) twice. The strings to the
   * paper come first, then the sight lines through a crossing.
   */
  setLines(data: Float32Array, strings: number, sight: number) {
    const gl = this.gl;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.lineBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, data.subarray(0, (strings + sight) * 8), gl.DYNAMIC_DRAW);
    this.lines = strings;
    this.sight = sight;
  }

  /** Fit the key light around the solid. */
  setBounds(center: number[], radius: number) {
    const [lx, ly, lz] = LIGHT;
    const l = Math.hypot(lz, lx);
    const r = [lz / l, 0, -lx / l];
    const u = [ly * r[2] - lz * r[1], lz * r[0] - lx * r[2], lx * r[1] - ly * r[0]];
    const m = this.lightMatrix;
    const dot = (a: number[]) => a[0] * center[0] + a[1] * center[1] + a[2] * center[2];
    for (let k = 0; k < 3; k++) {
      m[k * 4] = r[k] / radius;
      m[k * 4 + 1] = u[k] / radius;
      m[k * 4 + 2] = -LIGHT[k] / radius;
      m[k * 4 + 3] = 0;
    }
    m[12] = -dot(r) / radius;
    m[13] = -dot(u) / radius;
    m[14] = dot(LIGHT) / radius;
    m[15] = 1;
  }

  draw(s: Picture) {
    const gl = this.gl;
    if (gl.isContextLost()) return;
    const { width, height } = this.canvas;
    const c = Object.fromEntries(
      Object.entries(s.palette).map(([k, v]) => [k, toLinear(v)]),
    ) as unknown as Palette;
    const room = [s.camera.back[0] >= 0 ? s.room.side : -s.room.side, s.room.floor];
    const beat = 1 / 24;

    // The key light's view of the solid.
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.shadowTarget);
    gl.viewport(0, 0, SHADOW, SHADOW);
    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(true);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.POLYGON_OFFSET_FILL);
    gl.polygonOffset(1.5, 2);
    gl.useProgram(this.depth.program);
    gl.uniformMatrix4fv(this.depth.at('l'), false, this.lightMatrix);
    gl.uniform1f(this.depth.at('drawn'), s.drawn);
    gl.uniform1f(this.depth.at('apart'), s.apart);
    gl.uniform1f(this.depth.at('beat'), beat);
    gl.bindVertexArray(this.bandArrays[1]);
    gl.drawElements(gl.TRIANGLES, this.count, gl.UNSIGNED_SHORT, 0);
    gl.disable(gl.POLYGON_OFFSET_FILL);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, width, height);
    gl.clearColor(...s.palette.paper, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.disable(gl.DEPTH_TEST);

    const paint = (p: Program, which: number) => {
      gl.useProgram(p.program);
      gl.uniformMatrix4fv(p.at('m'), false, s.camera.matrix);
      gl.uniform3fv(p.at('paper'), c.paper);
      gl.uniform3fv(p.at('side'), c.side);
      gl.uniform3fv(p.at('floorc'), c.floor);
      gl.uniform2fv(p.at('room'), room);
      gl.uniform1f(p.at('flatness'), s.camera.flat);
      gl.uniform1i(p.at('which'), which);
      gl.uniform1f(p.at('dark'), s.dark ? 1 : 0);
    };

    // Walls. Seen from inside they never overlap, so no depth test is needed.
    const far = 46;
    const [sx, fy] = room;
    const out = sx < 0 ? far : -far;
    const quads = [
      [sx, fy, 0, out, fy, 0, sx, far, 0, out, far, 0],
      [sx, fy, 0, sx, fy, far, sx, far, 0, sx, far, far],
      [sx, fy, 0, out, fy, 0, sx, fy, far, out, fy, far],
    ];
    if (s.camera.flat > 0.98) quads[0] = [-far, -far, 0, far, -far, 0, -far, far, 0, far, far, 0];
    const visible = [true, Math.abs(s.camera.back[0]) > 0.02, s.camera.back[1] > 0.008];
    for (let w = 0; w < 3; w++) {
      if (!visible[w]) continue;
      paint(this.wall, w);
      gl.uniform1f(this.wall.at('first'), LIFT);
      gl.uniform1f(this.wall.at('second'), s.second);
      gl.bindVertexArray(this.wallArray);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.wallBuffer);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, new Float32Array(quads[w]));
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    // The drawing as it was, then the shadow on each wall.
    const cast = (which: number, array: WebGLVertexArrayObject, tone: number, ink: RGB) => {
      paint(this.cast, which);
      gl.uniform1f(this.cast.at('drawn'), s.drawn);
      gl.uniform1f(this.cast.at('tone'), tone);
      gl.uniform3fv(this.cast.at('ink'), ink);
      gl.bindVertexArray(array);
      gl.drawElements(gl.TRIANGLES, this.count, gl.UNSIGNED_SHORT, 0);
    };
    if (visible[1]) cast(1, this.bandArrays[0], s.dark ? 0.62 : 0.2, s.dark ? [0, 0, 0] : c.ink);
    if (visible[2]) cast(2, this.bandArrays[0], s.dark ? 0.62 : 0.26, s.dark ? [0, 0, 0] : c.ink);
    const ink = (before: boolean, tone: number, color: RGB) => {
      cast(0, before ? this.beforeArray : this.bandArrays[0], tone, color);
      paint(this.nib, 0);
      gl.uniform1f(this.nib.at('drawn'), s.drawn);
      gl.uniform1f(this.nib.at('tone'), tone);
      gl.uniform3fv(this.nib.at('ink'), color);
      gl.uniform1f(this.nib.at('radius'), HALF_WIDTH);
      gl.bindVertexArray(this.nibArrays[before ? 1 : 0]);
      gl.drawArraysInstanced(gl.TRIANGLE_FAN, 0, DISC + 2, this.touches);
    };
    if (s.before > 0.01) ink(true, 1, mixed(c.paper, c.ghost, s.before));
    ink(false, 1, c.ink);

    gl.enable(gl.DEPTH_TEST);

    // The solid.
    if (s.apart > 0.004) gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);
    const b = this.band;
    gl.useProgram(b.program);
    gl.uniformMatrix4fv(b.at('m'), false, s.camera.matrix);
    gl.uniformMatrix4fv(b.at('l'), false, this.lightMatrix);
    gl.uniform3fv(b.at('eye'), s.camera.eye);
    gl.uniform3fv(b.at('light'), LIGHT);
    for (const [name, key] of [
      ['front', 'front'],
      ['back', 'back'],
      ['edge', 'edge'],
      ['ink', 'ink'],
      ['paper', 'paper'],
      ['side', 'side'],
      ['floorc', 'floor'],
      ['restc', 'rest'],
    ] as const) {
      gl.uniform3fv(b.at(name), c[key]);
    }
    gl.uniform1f(b.at('drawn'), s.drawn);
    gl.uniform1f(b.at('apart'), s.apart);
    gl.uniform1f(b.at('beat'), beat);
    gl.uniform1f(b.at('wipe'), s.length * (1.04 * (1 - s.camera.flat)) - 0.02);
    gl.uniform1f(b.at('dark'), s.dark ? 1 : 0);
    gl.uniform3fv(b.at('rest'), s.rest);
    gl.uniform3fv(b.at('focus'), s.focus);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.shadowTexture);
    gl.uniform1i(b.at('map'), 0);
    gl.bindVertexArray(this.bandArrays[2]);
    gl.drawElements(gl.TRIANGLES, this.count, gl.UNSIGNED_SHORT, 0);
    gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);

    if ((s.strings > 0.01 && this.lines) || (s.sight > 0.01 && this.sight)) {
      const p = this.line;
      const unit = Math.max(1, width / this.canvas.clientWidth);
      gl.useProgram(p.program);
      gl.uniformMatrix4fv(p.at('m'), false, s.camera.matrix);
      gl.uniform2f(p.at('size'), width, height);
      gl.uniform1f(p.at('drawn'), s.drawn);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
      gl.bindVertexArray(this.lineArray);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.lineBuffer);
      const strip = (first: number, count: number, thick: number, alpha: number, dash: number) => {
        if (!count || alpha <= 0.01) return;
        for (const [k, name] of ['a', 'b'].entries()) {
          const at = gl.getAttribLocation(p.program, name);
          gl.vertexAttribPointer(at, 4, gl.FLOAT, false, 32, first * 32 + k * 16);
        }
        gl.uniform1f(p.at('width'), thick * unit);
        gl.uniform1f(p.at('dash'), dash * unit);
        gl.uniform4f(p.at('color'), ...s.palette.ink, alpha);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count);
      };
      strip(0, this.lines, 0.9, s.strings, 0);
      strip(this.lines, this.sight, 2, s.sight, 13);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
    }
    gl.bindVertexArray(null);
  }
}
