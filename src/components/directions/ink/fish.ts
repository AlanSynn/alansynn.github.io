import { at, companion, start, type Point } from './pond';

// The static illustration and the first animation frame use the same pose.
export function school(curve: Point[], elapsed = 0) {
  const time = elapsed / 15;
  return [
    koi(companion, 0.775 + time, 3 + elapsed * 2.3, 0.67, true),
    koi(curve, start + time, 1.7 + elapsed * 2.7),
  ];
}

// Each fish is a flexible strip with a fixed length. Limit the turn at each
// spine joint so even a tight corner in the drawn path leaves room for fins.
function spine(curve: Point[], time: number, phase: number, size: number) {
  const bones: { x: number; y: number; c: number; s: number }[] = [];
  let [x, y] = at(curve, time);
  let direction = 0;
  let cursor = time;
  const step = size * 10;
  for (let i = 0; i <= 51; i++) {
    // Walk back along the path by one bone, independent of local timing.
    const [ax, ay] = at(curve, cursor);
    let chord = 0;
    for (let j = 0; j < curve.length && chord < step; j++) {
      const [bx, by] = at(curve, cursor - 1 / curve.length);
      const [px, py] = at(curve, cursor);
      const ds = Math.hypot(bx - px, by - py);
      cursor -= Math.min(1, (step - chord) / (ds || 1)) / curve.length;
      chord += ds;
    }
    const [bx, by] = at(curve, cursor);
    const wave = (0.04 + 0.45 * (i / 51) ** 1.9) * Math.sin(phase - i * 0.165);
    const target = Math.atan2(by - ay, bx - ax) + wave;
    if (!i) direction = target;
    const angle = target - direction;
    const delta = Math.atan2(Math.sin(angle), Math.cos(angle));
    direction += Math.max(-0.082, Math.min(0.082, delta * 0.4));
    const c = Math.cos(direction),
      s = Math.sin(direction);
    bones.push({ x, y, c, s });
    x += c * step;
    y += s * step;
  }
  return (u: number, v: number) => {
    const i = Math.min(50, Math.max(0, Math.floor(u / 10)));
    const a = bones[i],
      b = bones[i + 1],
      t = u / 10 - i;
    return (
      (a.x + (b.x - a.x) * t - size * (a.s + (b.s - a.s) * t) * v).toFixed(1) +
      ' ' +
      (a.y + (b.y - a.y) * t + size * (a.c + (b.c - a.c) * t) * v).toFixed(1)
    );
  };
}

const vermilion = ['#fe522c', '#ec3021', '#ad2123', '#ff9c22', '#ffd25a', '#fff4d5', '#291e30'];
const cobalt = ['#257cf2', '#2240c9', '#13238d', '#19bdda', '#8fe9ef', '#e3fbff', '#10214b'];

export interface Layer {
  d: string;
  fill: string;
  stroke: string;
  width: number;
  opacity: number;
}

function koi(curve: Point[], t: number, phase: number, size = 1, blue = false) {
  const p = spine(curve, t, phase, size);
  const [ink, mid, deep, light, glow, cream, black] = blue ? cobalt : vermilion;
  const layers: Layer[] = [];
  function layer(d: string, fill: string, stroke = 'none', width = 0, opacity = 1) {
    layers.push({ d, fill, stroke, width: width * size, opacity });
  }
  function curvePath(nodes: Point[], closed = true) {
    const a = nodes.map(([x, y]) => p(x, y));
    return (
      'M' +
      a[0] +
      a
        .slice(1)
        .map((q) => 'L' + q)
        .join('') +
      (closed ? 'Z' : '')
    );
  }
  const move = (u: number, v: number) => 'M' + p(u, v);
  function ellipse(u: number, v: number, rx: number, ry: number) {
    return curvePath(
      Array.from({ length: 20 }, (_, i) => [
        u + rx * Math.cos((i * Math.PI) / 10),
        v + ry * Math.sin((i * Math.PI) / 10),
      ]),
    );
  }
  function sample(n: number, fn: (q: number) => Point): Point[] {
    return Array.from({ length: n + 1 }, (_, j) => fn(j / n));
  }

  // Bilobed tail. Each ray starts on the peduncle and follows the spine.
  for (const side of [-1, 1]) {
    const ray = (a: number, q: number): Point => {
      const length = 74 + 114 * Math.pow(a, 0.85);
      const x = 282 + length * q;
      const y = side * (6 + 5 * a + (a * 102 - 5) * q ** 1.45 + 15 * Math.sin(Math.PI * q) * a);
      return [x, y];
    };
    const fan = (a: number, b: number) =>
      curvePath([
        ...sample(20, (q) => ray(a, q)),
        ...sample(14, (q) => ray(a + (b - a) * q, 1)),
        ...sample(20, (q) => ray(b, 1 - q)),
      ]);
    layer(fan(0, 1), light, 'none', 0, 0.9);
    layer(fan(0.16, 0.85), ink, 'none', 0, 0.96);
    layer(fan(0.4, 0.74), mid);
    layer(fan(0.78, 0.87), glow);
    let hatching = '';
    for (let i = 0; i < 21; i++) {
      const a = (i + 0.4) / 22;
      hatching += curvePath(
        sample(15, (q) => ray(a, q * 0.96)),
        false,
      );
    }
    layer(hatching, 'none', cream, 1.15, 0.65);
    // Translucent pectoral and pelvic fins.
    for (const [base, depth, width, length] of [
      [93, 32, 87, 114],
      [216, 17, 37, 68],
    ]) {
      const wave = 1 + 0.11 * Math.sin(phase + side * 0.65);
      const fin = (a: number, q: number): Point => [
        base + length * (0.23 + 0.77 * a) * q + Math.sin(a * Math.PI) * q * length * 0.19,
        side *
          (depth + q * (width * (1 - 0.72 * a * a) * wave) + width * 0.2 * Math.sin(Math.PI * q)),
      ];
      layer(
        curvePath([
          ...sample(14, (q) => fin(0, q)),
          ...sample(20, (q) => fin(q, 1)),
          ...sample(14, (q) => fin(1, 1 - q)),
        ]),
        light,
        'none',
        0,
        0.93,
      );
      layer(
        curvePath([
          ...sample(12, (q) => fin(0.16, q)),
          ...sample(12, (q) => fin(0.16 + q * 0.75, 0.92)),
          ...sample(14, (q) => fin(0.91, 1 - q)),
        ]),
        ink,
      );
      let rays = '';
      for (let j = 0; j < 16; j++)
        rays += curvePath(
          sample(12, (q) => fin(j / 16, 0.98 * q)),
          false,
        );
      layer(rays, 'none', cream, 1.25, 0.75);
    }
  }

  const radius = (x: number) =>
    Math.sqrt(1 - Math.exp(-Math.max(0, x) / 24)) * (11 + 54 * Math.exp(-(((x - 84) / 128) ** 2)));
  const shape = (from: number, to: number, l: number, r: number) =>
    curvePath([
      ...sample(50, (q) => {
        const x = from + (to - from) * q;
        return [x, radius(x) * l];
      }),
      ...sample(50, (q) => {
        const x = to - (to - from) * q;
        return [x, radius(x) * r];
      }),
    ]);
  layer(shape(0, 307, -1, 1), ink);
  layer(shape(9, 303, -1, -0.76), mid);
  layer(shape(23, 303, 0.66, 0.96), light);
  layer(shape(40, 285, 0.88, 0.98), glow);
  // Pigment patches on the skin. Their wavy edges move with the same spine as the scales.
  for (const [u, w, external] of [
    [69, 38, 1],
    [153, 48, -1],
    [230, 38, 1],
  ]) {
    const patch = (s: number, k: number): Point => {
      const a = Math.PI * 2 * s;
      const x = u + Math.cos(a) * w * (0.88 + 0.1 * Math.cos(5 * a) + 0.06 * Math.sin(8 * a)) * k;
      return [
        x,
        external * radius(x) * (0.16 + 0.74 * Math.sin(a) * (0.98 + 0.09 * Math.sin(7 * a)) * k),
      ];
    };
    layer(curvePath(sample(84, (q) => patch(q, 1))), cream);
    layer(curvePath(sample(62, (q) => patch(q, 0.68))), u === 153 ? black : mid);
    layer(curvePath(sample(52, (q) => patch(q, 0.39))), u === 153 ? deep : ink);
  }
  let scales = '';
  for (let row = -4; row <= 4; row++) {
    for (let i = 0; i < 13; i++) {
      const u = 78 + i * 16 + (row % 2) * 8;
      const v = Math.sin(row * 0.265) * 0.9;
      const a = radius(u);
      scales += move(u, v * a - a * 0.125) + 'Q' + p(u + 15, v * a) + ' ' + p(u, v * a + a * 0.125);
    }
  }
  layer(scales, 'none', cream, 1.25, 0.6);
  // Dorsal fin and glints.
  layer(
    curvePath([
      ...sample(24, (q) => [114 + 140 * q, 3 + Math.sin(q * Math.PI) * 14]),
      ...sample(24, (q) => [254 - 140 * q, -1]),
    ]),
    deep,
    'none',
    0,
    0.72,
  );
  layer(
    curvePath(
      sample(24, (q) => [103 + 136 * q, 4]),
      false,
    ),
    'none',
    glow,
    3.3,
  );
  layer(ellipse(25, 3, 12, 17), glow, 'none', 0, 0.8);
  for (const side of [-1, 1]) {
    layer(move(58, 51 * side) + 'Q' + p(79, 44 * side) + ' ' + p(77, 17 * side), 'none', deep, 2.6);
    layer(ellipse(30, 35 * side, 9, 7), cream);
    layer(ellipse(29, 35 * side, 6.8, 5.9), black);
    layer(ellipse(27, 33 * side, 1.9, 1.9), '#fff');
    layer(move(8, 14 * side) + 'Q' + p(-8, 33 * side) + ' ' + p(4, 49 * side), 'none', deep, 2.7);
  }
  return layers;
}
