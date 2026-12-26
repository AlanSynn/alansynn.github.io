// Time is the sample index. Moving a handle changes nearby positions, never
// the clock or the moments outside the support of the editing brush.
export type Point = [number, number];
export const count = 240;
export const handles = [236, 76, 116, 190];
export const wrap = (t: number) => ((t % 1) + 1) % 1;
export const mix = (a: Point, b: Point, w: number): Point => [
  a[0] * (1 - w) + b[0] * w,
  a[1] * (1 - w) + b[1] * w,
];
const dist = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const at = (points: Point[], t: number) => {
  const k = wrap(t) * points.length;
  const i = Math.floor(k);
  return mix(points[i % points.length], points[(i + 1) % points.length], k - i);
};

export function resample(stroke: Point[]) {
  const points = [...stroke, stroke[0]];
  const lengths = [0];
  for (let i = 1; i < points.length; i++)
    lengths.push(lengths[i - 1] + dist(points[i - 1], points[i]));
  const length = lengths[lengths.length - 1];
  let i = 1;
  let curve = Array.from({ length: count }, (_, j) => {
    const s = (length * j) / count;
    while (i < lengths.length - 1 && lengths[i] < s) i++;
    return mix(points[i - 1], points[i], (s - lengths[i - 1]) / (lengths[i] - lengths[i - 1] || 1));
  });
  // A circular low-pass filter softens pen noise and the join.
  for (let pass = 0; pass < 5; pass++) {
    curve = curve.map((p, i) =>
      mix(p, mix(curve[(i + count - 3) % count], curve[(i + 3) % count], 0.5), 0.5),
    );
  }
  return { curve, length };
}

export function bend(curve: Point[], handle: number, dx: number, dy: number) {
  return curve.map(([x, y], i): Point => {
    const delta = Math.abs(i - handle);
    const r = Math.min(delta, count - delta) / (count / 7);
    if (r >= 1) return [x, y];
    const weight = (1 - r * r) ** 3;
    return [
      Math.max(48, Math.min(912, x + dx * weight)),
      Math.max(49, Math.min(751, y + dy * weight)),
    ];
  });
}

export const pathOf = (points: Point[]) =>
  'M' + points.map(([x, y]) => x.toFixed(1) + ' ' + y.toFixed(1)).join('L') + 'Z';
export const initial = resample([
  [753, 145],
  [825, 212],
  [831, 318],
  [759, 410],
  [621, 463],
  [468, 460],
  [320, 444],
  [211, 460],
  [147, 520],
  [155, 611],
  [240, 679],
  [389, 706],
  [520, 681],
  [611, 598],
  [598, 511],
  [484, 416],
  [340, 335],
  [274, 248],
  [288, 174],
  [383, 111],
  [515, 93],
  [655, 107],
]).curve;
export const companion = resample([
  [327, 380],
  [377, 265],
  [471, 196],
  [603, 204],
  [716, 285],
  [762, 421],
  [747, 553],
  [643, 620],
  [523, 653],
  [418, 641],
  [352, 573],
  [307, 464],
]).curve;
export const start = 0.19;
