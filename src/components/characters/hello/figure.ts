// A small studio cast. Each body has its own arm lengths and joint limits.
// All poses, including the contact sheet, are driven by the same timed gesture.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { bodies, type Pose, type Role } from './performance';

type Parent = T.Object3D;
type V = [number, number, number];
const persimmon = 0xff6724,
  warmer = 0xff852a,
  ivory = 0xfff1d8,
  blue = 0x094dee,
  royal = 0x0c32a7;
const ochre = 0xffab08,
  ink = 0x281727,
  coral = 0xff795b,
  sky = 0x318ffc;
const ball = new T.SphereGeometry(1, 40, 30);
const dotBall = new T.SphereGeometry(1, 18, 12);
const paint = new Map<number, T.MeshStandardMaterial>();
function finish(color: number) {
  let surface = paint.get(color);
  if (!surface) {
    surface = new T.MeshStandardMaterial({
      color,
      roughness: color === ink ? 0.24 : 0.68,
      metalness: color === ochre ? 0.23 : 0,
    });
    paint.set(color, surface);
  }
  return surface;
}
function group(parent: Parent, x = 0, y = 0, z = 0) {
  const node = new T.Group();
  node.position.set(x, y, z);
  parent.add(node);
  return node;
}
function form(parent: Parent, geo: T.BufferGeometry, color: number, pos: V) {
  const part = new T.Mesh(geo, finish(color));
  part.castShadow = part.receiveShadow = true;
  part.position.set(...pos);
  parent.add(part);
  return part;
}
function oval(parent: Parent, color: number, pos: V, scale: V, turn = 0) {
  const part = form(parent, Math.max(...scale) < 0.15 ? dotBall : ball, color, pos);
  part.scale.set(...scale);
  part.rotation.z = turn;
  return part;
}
function block(parent: Parent, color: number, pos: V, dims: V, radius: number) {
  return form(parent, new RoundedBoxGeometry(...dims, 4, radius), color, pos);
}
function thread(parent: Parent, color: number, line: V[], radius: number) {
  const path = new T.CatmullRomCurve3(line.map((v) => new T.Vector3(...v)));
  return form(
    parent,
    new T.TubeGeometry(path, Math.max(line.length * 3, 10), radius, 10, false),
    color,
    [0, 0, 0],
  );
}
function studs(parent: Parent, line: V[], color: number, n: number, r = 0.012) {
  const path = new T.CatmullRomCurve3(line.map((v) => new T.Vector3(...v)));
  for (let i = 0; i < n; i++) {
    const a = path.getPointAt((i + 0.12) / n),
      b = path.getPointAt((i + 0.66) / n);
    thread(parent, color, [a.toArray(), b.toArray()], r);
  }
}

// A pear-shaped rounded head with soft cheeks, broader under the eyes.
function clay(parent: Parent, color: number, pos: V, scale: V, cheeks = 0.12) {
  const geo = new T.SphereGeometry(1, 64, 44);
  const points = geo.attributes.position;
  const round = (v: number) => Math.sign(v) * Math.pow(Math.abs(v), 0.88);
  for (let i = 0; i < points.count; i++) {
    const y = points.getY(i),
      width = 1 - y * cheeks;
    points.setXYZ(i, round(points.getX(i)) * width, round(y), round(points.getZ(i)) * width);
  }
  geo.computeVertexNormals();
  const part = form(parent, geo, color, pos);
  part.scale.set(...scale);
  return part;
}

// A bent plush ear is a sweep over the same curved spine for both colors.
// Ring angles are in the local normal plane so the fold keeps its thickness.
function ear(parent: Parent, bent: boolean) {
  const base = group(parent, bent ? 0.47 : -0.5, 0.76, -0.09);
  const spine = new T.CatmullRomCurve3(
    (bent
      ? [
          [0, 0, 0],
          [0.17, 0.49, 0.01],
          [0.47, 0.83, 0.06],
          [0.81, 0.84, 0.2],
          [1.05, 0.55, 0.39],
          [1.09, 0.28, 0.46],
        ]
      : [
          [0, 0, 0],
          [-0.1, 0.45, 0.03],
          [-0.22, 0.98, 0.06],
          [-0.26, 1.52, 0.11],
          [-0.23, 1.69, 0.13],
        ]
    ).map(([x, y, z]) => new T.Vector3(x, y, z)),
  );
  const rings = 84,
    sides = 72;
  const frames = spine.computeFrenetFrames(rings, false);
  const points: number[] = [],
    indices: number[] = [],
    colors: number[] = [];
  const lining = new T.Color(0xffae90),
    outside = new T.Color(persimmon);
  const xaxis = new T.Vector3(1, 0, 0);
  const angle = Math.atan2(xaxis.dot(frames.binormals[0]), xaxis.dot(frames.normals[0]));
  for (let j = 0; j <= rings; j++) {
    const t = j / rings;
    const center = spine.getPointAt(t);
    const size = Math.sqrt(Math.max(0.00001, 1 - (t * 1.54 - 0.54) ** 2));
    for (let i = 0; i < sides; i++) {
      const a = (i / sides) * 2 * Math.PI;
      const x = 0.303 * Math.cos(a) * size,
        z = 0.226 * Math.sin(a) * size;
      const vertex = center
        .clone()
        .addScaledVector(frames.normals[j], x * Math.cos(angle) + z * Math.sin(angle))
        .addScaledVector(frames.binormals[j], x * Math.sin(angle) - z * Math.cos(angle));
      points.push(...vertex.toArray());
      const inlay = Math.pow((t - 0.52) / 0.38, 2) + Math.pow(Math.cos(a) / 0.7, 2);
      const fraction = Math.sin(a) > 0 ? T.MathUtils.smoothstep(1 - inlay, -0.1, 0.13) : 0;
      colors.push(...outside.clone().lerp(lining, fraction).toArray());
      if (j < rings) {
        const k = j * sides + i,
          l = j * sides + ((i + 1) % sides);
        indices.push(k, k + sides, l, l, k + sides, l + sides);
      }
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(points, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  form(base, geo, persimmon, [0, 0, 0]).material = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.65,
  });
  return base;
}

function eyes(head: Parent, role: Role) {
  const pair: T.Group[] = [];
  for (const side of [-1, 1]) {
    const bot = role === 'kit';
    const eye = group(
      head,
      side * (bot ? 0.41 : 0.515),
      bot ? 0.025 : 0.007,
      role === 'pip' ? 0.821 : bot ? 0.731 : 0.949,
    );
    eye.rotation.y = side * (bot ? 0 : 0.25);
    oval(eye, bot ? 0x80ffff : ink, [0, 0, 0], bot ? [0.099, 0.185, 0.055] : [0.097, 0.148, 0.079]);
    if (!bot) oval(eye, 0xffffff, [-0.03, 0.061, 0.064], [0.03, 0.033, 0.018]);
    pair.push(eye);
  }
  return pair;
}
function rabbit(head: Parent) {
  clay(head, persimmon, [0, 0, 0], [1.255, 1.015, 1]);
  for (const s of [-1, 1]) {
    const cheek = group(head, s * 0.772, -0.212, 0.808);
    cheek.rotation.y = s * 0.5;
    oval(cheek, 0xfa5939, [0, 0, 0], [0.204, 0.104, 0.048]);
    for (let i = 0; i < 3; i++)
      oval(
        cheek,
        0xffb585,
        [s * (i - 1) * 0.07, (i % 2) * 0.033 - 0.01, 0.046],
        [0.017, 0.017, 0.012],
      );
    oval(head, ivory, [s * 0.123, -0.225, 1.003], [0.247, 0.165, 0.097], s * -0.09);
  }
  const nose = clay(head, ink, [0, -0.119, 1.113], [0.096, 0.062, 0.057], -0.26);
  nose.rotation.x = 0.16;
  thread(
    head,
    ink,
    [
      [0, -0.135, 1.13],
      [0, -0.205, 1.124],
      [0, -0.24, 1.11],
    ],
    0.014,
  );
  for (const s of [-1, 1]) {
    thread(
      head,
      ink,
      [
        [0, -0.225, 1.113],
        [s * 0.06, -0.269, 1.109],
        [s * 0.112, -0.25, 1.1],
      ],
      0.014,
    );
  }
  return [ear(head, false), ear(head, true)];
}
function bird(head: Parent) {
  clay(head, sky, [0, 0, 0], [1.19, 1.03, 0.92], 0.08);
  for (const s of [-1, 1]) {
    oval(head, 0xaddfff, [0.78 * s, -0.198, 0.71], [0.23, 0.135, 0.098], s * 0.22);
  }
  oval(head, 0xf98411, [0, -0.259, 0.944], [0.273, 0.097, 0.195]);
  clay(head, 0xffc313, [0, -0.124, 0.98], [0.34, 0.129, 0.226]);
  return [-1, 1].map((s) => {
    const tuft = group(head, 0.085 * s, 0.876, -0.05);
    oval(
      tuft,
      s === 1 ? 0x1558d5 : sky,
      [0.15 * s, 0.27, 0],
      [0.167, s === 1 ? 0.35 : 0.459, 0.129],
      s * -0.48,
    );
    return tuft;
  });
}
function robot(head: Parent) {
  block(head, ivory, [0, 0, 0], [2.33, 1.8, 1.33], 0.4);
  block(head, 0x85a1b6, [0, 0.017, 0.5], [2.05, 1.46, 0.38], 0.188);
  block(head, 0x12253c, [0, 0.017, 0.57], [1.95, 1.35, 0.31], 0.15);
  thread(
    head,
    0x7affff,
    [
      [-0.138, -0.205, 0.75],
      [0, -0.24, 0.75],
      [0.138, -0.205, 0.75],
    ],
    0.023,
  );
  for (const s of [-1, 1]) {
    block(head, royal, [1.17 * s, 0.035, -0.04], [0.25, 0.66, 0.78], 0.11);
    oval(head, sky, [1.29 * s, 0.038, -0.05], [0.067, 0.226, 0.28]);
    for (let i = 0; i < 3; i++)
      oval(head, coral, [s * (0.655 + i * 0.062), -0.191, 0.731], [0.013, 0.058, 0.017], -0.27);
  }
  const antenna = group(head, 0, 0.851, -0.15);
  thread(
    antenna,
    0x455167,
    [
      [0, 0, 0],
      [0, 0.344, 0],
      [0, 0.756, 0],
    ],
    0.04,
  );
  oval(antenna, coral, [0, 0.791, 0], [0.174, 0.174, 0.174]);
  return [antenna];
}
function bag(body: Parent) {
  const straps: V[] = [
    [-0.61, 1.974, 0.36],
    [-0.46, 1.775, 0.588],
    [0.035, 1.315, 0.789],
    [0.492, 0.989, 0.7],
    [0.78, 0.81, 0.61],
  ];
  thread(body, royal, straps, 0.094);
  thread(
    body,
    blue,
    straps.map(([x, y, z]) => [x - 0.013, y + 0.015, z + 0.035] as V),
    0.078,
  );
  const mail = group(body, 0.68, 1.03, 0.678);
  mail.rotation.y = 0.35;
  const size: V = [0.982, 0.677, 0.394];
  block(mail, royal, [0, 0, 0], size, 0.135);
  block(mail, blue, [0, 0.119, 0.083], [0.99, 0.437, 0.305], 0.129);
  studs(
    mail,
    [
      [-0.374, 0.077, 0.24],
      [0, 0.05, 0.24],
      [0.374, 0.077, 0.24],
    ],
    0xaacbff,
    12,
    0.008,
  );
  block(mail, royal, [0, -0.039, 0.227], [0.187, 0.3, 0.081], 0.037);
  oval(mail, ochre, [0, -0.088, 0.297], [0.087, 0.087, 0.035]);
  oval(mail, 0xffde60, [-0.02, -0.057, 0.33], [0.029, 0.021, 0.01]);
  return mail;
}

const up = new T.Vector3(0, 1, 0);
function between(node: Parent, a: T.Vector3, b: T.Vector3, radius: number, margin = 0) {
  const d = b.clone().sub(a);
  node.position.copy(a).lerp(b, 0.5);
  node.scale.set(radius, d.length() * 0.5 + margin, radius);
  node.quaternion.setFromUnitVectors(up, d.normalize());
}
function makeFigure(scene: T.Scene, role: Role) {
  const spec = bodies[role];
  const puppet = group(scene);
  const robotBody = role === 'kit',
    wing = role === 'pip';
  const fur = role === 'bori' ? persimmon : wing ? sky : ivory;
  const body = group(puppet);
  if (robotBody) {
    block(body, ivory, [0, 1.294, 0.015], [1.54, 1.33, 1.15], 0.293);
    block(body, 0x173970, [0, 1.951, 0], [0.685, 0.361, 0.678], 0.097);
    for (const y of [1.235, 1.113, 0.991])
      block(body, 0x39557a, [-0.406, y, 0.593], [0.263, 0.052, 0.026], 0.013);
  } else {
    const torso = clay(
      body,
      fur,
      [0, 1.244, 0],
      [wing ? 1.065 : 0.84, wing ? 0.97 : 0.953, 0.75],
      0.155,
    );
    const front = torso.material.clone();
    front.onBeforeCompile = (s) => {
      s.vertexShader =
        'varying vec3 belly;\n' +
        s.vertexShader.replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\n belly=position;',
        );
      s.fragmentShader =
        'varying vec3 belly;\n' +
        s.fragmentShader.replace(
          '#include <color_fragment>',
          '#include <color_fragment>\n if(belly.z>0.) diffuseColor.rgb=mix(vec3(' +
            new T.Color(wing ? 0xb6deff : 0xffcd86).toArray().join(',') +
            '),diffuseColor.rgb,smoothstep(.985,1.015,length((belly.xy+vec2(.10,.20))/vec2(.63,.55))));',
        );
    };
    front.customProgramCacheKey = () => role;
    torso.material = front;
    oval(body, wing ? sky : ivory, [0.787, 0.837, -0.367], [0.351, 0.346, 0.356]);
  }
  const mail = bag(body);
  const head = group(puppet, 0, spec.head, 0);
  const ears = role === 'bori' ? rabbit(head) : wing ? bird(head) : robot(head);
  const pair = eyes(head, role);
  for (const s of [-1, 1]) {
    const foot = group(puppet, s * (wing ? 0.48 : 0.444), 0, 0.02);
    foot.rotation.y = s * 0.25;
    if (robotBody) {
      block(foot, 0x2b4670, [0, 0.468, -0.073], [0.282, 0.535, 0.28], 0.083);
      block(foot, blue, [0, 0.236, 0.08], [0.711, 0.453, 0.851], 0.17);
      block(foot, royal, [0, 0.091, 0.075], [0.711, 0.158, 0.864], 0.07);
    } else {
      oval(
        foot,
        wing ? 0xf78120 : persimmon,
        [0, 0.404, -0.032],
        [wing ? 0.1 : 0.28, 0.383, wing ? 0.118 : 0.36],
      );
      oval(foot, wing ? ochre : ivory, [0, 0.218, 0.124], [wing ? 0.34 : 0.401, 0.22, 0.501]);
      for (const k of [-1, 1])
        thread(
          foot,
          wing ? 0xf58409 : 0xf0bb8c,
          [
            [k * 0.119, 0.333, 0.531],
            [k * 0.114, 0.271, 0.592],
            [k * 0.114, 0.19, 0.603],
          ],
          0.011,
        );
    }
  }
  const balance = group(body, 0.81, 1.65, 0.05);
  if (robotBody) {
    block(balance, royal, [0.111, -0.28, 0.027], [0.296, 0.805, 0.337], 0.135);
    block(balance, ivory, [0.243, -0.63, 0.04], [0.417, 0.434, 0.417], 0.166);
  } else {
    oval(
      balance,
      wing ? 0x1764da : warmer,
      [wing ? 0.132 : 0.082, -0.303, 0.18],
      [0.235, 0.619, 0.268],
      0.18,
    );
    oval(balance, wing ? 0x195edb : ivory, [0.171, -0.727, 0.213], [0.219, 0.237, 0.263]);
  }
  const upper = oval(puppet, robotBody ? 0x345579 : fur, [0, 0, 0], [1, 1, 1]);
  const fore = oval(puppet, robotBody ? blue : wing ? 0x2065d1 : fur, [0, 0, 0], [1, 1, 1]);
  const joint = oval(puppet, robotBody ? 0x183252 : fur, [0, 0, 0], [0.18, 0.18, 0.184]);
  const hand = group(puppet);
  if (robotBody) {
    block(hand, ivory, [0, 0.081, 0], [0.52, 0.548, 0.417], 0.161);
    block(hand, 0xa5bbcb, [0, -0.164, 0], [0.46, 0.144, 0.353], 0.064);
    block(hand, ivory, [0.25, 0.064, 0], [0.188, 0.297, 0.239], 0.088);
    oval(hand, ochre, [0, 0.098, 0.21], [0.087, 0.087, 0.017]);
  } else if (wing) {
    for (const s of [-1, 0, 1]) {
      oval(
        hand,
        s === -1 ? 0x125bd7 : 0x2071dd,
        [s * 0.126, 0.11 - s * s * 0.065, 0.0],
        [0.114, 0.293, 0.087],
        s * -0.247,
      );
    }
  } else {
    oval(hand, ivory, [0, 0.014, 0], [0.265, 0.318, 0.202]);
    oval(hand, ivory, [0.218, -0.015, 0.022], [0.112, 0.166, 0.125], -0.48);
    oval(hand, 0xffad95, [0.002, 0.0, 0.188], [0.114, 0.081, 0.018]);
    for (const s of [-1, 0, 1]) {
      oval(hand, 0xffad95, [s * 0.112, 0.161 - s * s * 0.036, 0.152], [0.036, 0.043, 0.019]);
    }
  }
  // Feet stay put. The shoulder moves with the torso and the chain closes at the paw.
  function apply(v: Pose) {
    body.rotation.z = v.turn * 0.57;
    body.position.set(v.turn * 0.1, v.lift, 0);
    mail.rotation.z = 0.135 - v.swing * 0.83;
    head.position.set(-0.16 * v.look - 0.035, v.lift + spec.head, 0.026);
    head.rotation.set(-0.108 + 0.078 * (v.focus - 0.5), -0.185 * v.look + 0.04, v.headAngle);
    for (const [i, e] of ears.entries()) {
      e.rotation.z = (i ? -0.64 : 1) * v.ear;
      e.rotation.x = 0.44 * v.ear;
    }
    for (const eye of pair) eye.scale.y = v.blink;
    balance.rotation.z = 0.26 * v.focus + 0.32 * v.swing;
    const shoulder = new T.Vector3(v.shoulderX, v.shoulderY, 0.151);
    const elbow = new T.Vector3(v.elbowX, v.elbowY, 0.437);
    const wrist = new T.Vector3(v.pawX, v.pawY, wing ? 0.87 : 0.78);
    between(upper, shoulder, elbow, robotBody ? 0.143 : wing ? 0.301 : 0.209, 0.168);
    between(fore, elbow, wrist, robotBody ? 0.153 : wing ? 0.244 : 0.197, 0.117);
    joint.position.copy(elbow);
    hand.position.copy(wrist);
    hand.rotation.set(-0.17, 0.064, v.fore - Math.PI / 2 + v.tilt);
  }
  return { root: puppet, apply };
}

function ground(scene: T.Scene) {
  // Soft contact below the chest and feet, independent of the long cast shadow.
  const mask = document.createElement('canvas');
  mask.width = mask.height = 192;
  const ctx = mask.getContext('2d')!;
  const gradient = ctx.createRadialGradient(96, 96, 0, 96, 96, 96);
  for (const [t, a] of [
    [0, 1],
    [0.22, 0.78],
    [0.55, 0.34],
    [1, 0],
  ])
    gradient.addColorStop(t, 'rgba(255,255,255,' + a + ')');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 192, 192);
  const tex = new T.CanvasTexture(mask);
  for (const [x, rx, rz, alpha] of [
    [0.86, 1.85, 1.02, 0.13],
    [0, 1.93, 1.13, 0.2],
    [-0.446, 0.64, 0.76, 0.43],
    [0.446, 0.64, 0.76, 0.43],
  ]) {
    const shadow = new T.Mesh(
      new T.PlaneGeometry(rx * 2, rz * 2),
      new T.MeshBasicMaterial({
        color: 0x144794,
        opacity: alpha,
        map: tex,
        transparent: true,
        depthWrite: false,
      }),
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.set(x, 0.01, x > 0.5 ? -0.66 : 0.13);
    scene.add(shadow);
  }
}

export function studio(canvas: HTMLCanvasElement, context: WebGL2RenderingContext) {
  const renderer = new T.WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  renderer.setClearColor(0, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  const world = new T.Scene();
  const camera = new T.OrthographicCamera(-3, 3, 3, -3, 0.1, 45);
  camera.position.set(0.33, 4.32, 13);
  camera.lookAt(-0.13, 2.55, 0);
  const key = new T.DirectionalLight(0xfff3e4, 2.37);
  key.position.set(-3.6, 6.7, 4);
  key.target.position.set(0.05, 1.9, 0);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, {
    left: -3.9,
    right: 3.9,
    top: 3.95,
    bottom: -4.2,
    near: 0.2,
    far: 22,
  });
  key.shadow.normalBias = 0.022;
  key.shadow.bias = -0.00038;
  key.shadow.radius = 5;
  const fill = new T.DirectionalLight(0xd5e3ff, 1.01);
  fill.position.set(4, 2, 4);
  const rim = new T.DirectionalLight(0xffefca, 3.23);
  rim.position.set(2, 5, -3);
  const skyLight = new T.HemisphereLight(0xffffff, 0xcfe2ff, 1.3);
  world.add(key, key.target, fill, rim, skyLight);
  ground(world);
  const cast = new Map<Role, ReturnType<typeof makeFigure>>();
  return (role: Role, v: Pose, width: number, height: number) => {
    if (canvas.width !== width || canvas.height !== height) renderer.setSize(width, height, false);
    const size = Math.max(2.86, (2.87 * height) / width);
    camera.left = (-size * width) / height;
    camera.right = -camera.left;
    camera.top = size;
    camera.bottom = -size;
    camera.updateProjectionMatrix();
    if (!cast.has(role)) cast.set(role, makeFigure(world, role));
    for (const [who, actor] of cast) actor.root.visible = role === who;
    cast.get(role)!.apply(v);
    renderer.render(world, camera);
  };
}
