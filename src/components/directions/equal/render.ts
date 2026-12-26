import { colors, samples, ribbon, layers, type Strip } from './silk';

// One strip with curved edges. The fabric threads run with the gesture. The
// second lobe rolls along the cross section as the strip turns away from us.
const vertex = `#version 300 es
in vec3 position;
in vec3 normal;
in vec2 uv;
out vec3 n;
out vec2 cloth;
void main(){
  gl_Position=vec4(position.x/200.-1.,1.-position.y/280.,-position.z/240.,1.);
  n=normal;
  cloth=uv;
}`;
const fragment = `#version 300 es
precision highp float;
in vec3 n;
in vec2 cloth;
uniform vec3 dye;
out vec4 pixel;
float grain(vec2 p) {
  return fract(sin(dot(p,vec2(13.031,68.187)))*17241.14);
}
void main(){
  vec3 N = normalize(n);
  if (N.z<0.) N=-N;
  vec3 L=normalize(vec3(-.48,-.65,.72));
  vec3 V=vec3(0,0,1);
  float edge=abs(cloth.x);
  float f=cloth.y*6.283;
  float r=sin(17.*cloth.x+cos(3.*f))+0.32*sin(34.*cloth.x+sin(5.*f));
  float front=dot(L,N);
  float shade=smoothstep(-.77,1.,front+.036*r);
  float back=smoothstep(.32,1.,-front);
  float shimmer=pow(max(0.,dot(N,normalize(L+V))+.008*r),18.);
  float sheen=pow(1.-abs(N.z),3.);
  float shine=0.5+0.5*cos(10.*cloth.x+2.*f);
  vec3 deep=vec3(.42,.23,.27)*dye;
  vec3 pigment=mix(deep,min(1.25*dye+vec3(.09,.04,.04),vec3(1.)),shade);
  pigment+=shimmer*(.36+.1*shine)*mix(dye,vec3(1.),.84);
  pigment+=.16*sheen+back*(.15+.17*shine)*dye;
  float thread=(sin(317.*cloth.x) + sin(214.*cloth.x+sin(f)))*.016;
  pigment+=thread * (1.-smoothstep(.008,.047,fwidth(cloth.x)));
  pigment+=.043*(grain(gl_FragCoord.xy)-.5)+.017*r;
  float selvedge=smoothstep(.8,.825,edge)-smoothstep(.915,.945,edge);
  pigment=mix(pigment,vec3(1.,.91,.73),.38*selvedge);
  pigment+=.06*smoothstep(.92,.99,edge);
  pixel=vec4(pigment,1.);
}`;

function fabric(canvas: HTMLCanvasElement, index: number, gl: WebGL2RenderingContext) {
  const program = gl.createProgram()!;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
      throw new Error(gl.getShaderInfoLog(shader) || 'Shader error');
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS))
    throw new Error('Silk lighting unavailable');
  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);
  gl.uniform3fv(
    gl.getUniformLocation(program, 'dye'),
    index === 0 ? [0.99, 0.254, 0.041] : [0.06, 0.285, 1],
  );
  const divisions = 10;
  const data = new Float32Array((samples + 1) * (divisions + 1) * 8);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  const indices = [];
  for (let i = 0; i < samples; i++)
    for (let j = 0; j < divisions; j++) {
      const a = i * (divisions + 1) + j,
        b = a + divisions + 1;
      indices.push(a, b, b + 1, b + 1, a + 1, a);
    }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);
  for (const [name, size, offset] of [
    ['position', 3, 0],
    ['normal', 3, 3],
    ['uv', 2, 6],
  ] as const) {
    const attribute = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(attribute);
    gl.vertexAttribPointer(attribute, size, gl.FLOAT, false, 32, offset * 4);
  }
  return (rows: Strip) => {
    let k = 0;
    for (const p of rows) {
      const len = Math.hypot(p.wx, p.wy, p.wz);
      const bend = 0.25 * Math.sin(16 * p.u + p.z / 65) + 0.08;
      for (let j = 0; j <= divisions; j++) {
        const s = (2 * j) / divisions - 1;
        const h = 0.5 * len * bend * (s * s - 1);
        data[k++] = p.x + s * p.wx + h * p.nx;
        data[k++] = p.y + s * p.wy + h * p.ny;
        data[k++] = p.z + s * p.wz + h * p.nz;
        data[k++] = p.nx - (s * bend * p.wx) / len;
        data[k++] = p.ny - (s * bend * p.wy) / len;
        data[k++] = p.nz - (s * bend * p.wz) / len;
        data[k++] = s;
        data[k++] = p.u;
      }
    }
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
    gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
  };
}

function paint(canvas: HTMLCanvasElement, index: number) {
  const ctx = canvas.getContext('2d')!;
  return (rows: Strip) => {
    ctx.setTransform(canvas.width / 400, 0, 0, canvas.height / 560, 0, 0);
    ctx.clearRect(0, 0, 400, 560);
    for (const { xy, alpha, shade } of layers(rows)) {
      ctx.beginPath();
      xy.forEach(([x, y]) => ctx.lineTo(x, y));
      ctx.closePath();
      ctx.fillStyle = ctx.strokeStyle = colors[index];
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fill();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = shade;
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  };
}

export function surface(root: HTMLElement, index: number) {
  const canvas = root.querySelector('canvas')!;
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true });
  let draw: (rows: Strip) => void;
  let count = 150;
  let previous: Strip | undefined;
  // A canvas that has had a GL context can't be reused as a 2D canvas.
  // Keep the visitor's exact pose and timing, even when playback is paused.
  function usePaint() {
    const flat = canvas.cloneNode(false) as HTMLCanvasElement;
    canvas.replaceWith(flat);
    draw = paint(flat, index);
    count = 150;
    if (previous) draw(previous);
  }
  if (gl) {
    try {
      draw = fabric(canvas, index, gl);
      count = samples;
      canvas.addEventListener('webglcontextlost', usePaint, { once: true });
    } catch {
      usePaint();
    }
  } else draw = paint(canvas, index);
  return (time: number, pace: number, bend: number) => {
    const rows = ribbon(time, pace, count, bend);
    draw(rows);
    if (!previous) root.classList.add('woven');
    previous = rows;
  };
}
