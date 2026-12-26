// Perspective projection with a vertical lens shift. The sightline at the
// reference depth stays centered as the viewer moves up or down.
export const cx = 481;
export const cy = 382;
export const eye = 1.4;
export const f = 1160;
const shift = 395;
export const start = 100;
export const radius = 78;
export const ceiling = 4.25;
export const rear = 15.3;
export const left = -3.7;
export const right = 4.15;

export type Plane = [number, number, number];
export type Point = [number, number, number];
export const project = ([x, y, z]: Point) =>
  `${(cx + (f * x) / z).toFixed(2)} ${(cy + (f * (eye - y)) / z).toFixed(2)}`;
export const path = (...points: Point[]) => 'M' + points.map(project).join('L') + 'Z';
export const floorPlan = (h: number, x: number, x2: number, z: number, z2: number) =>
  path([x, h, z], [x2, h, z], [x2, h, z2], [x, h, z2]);
export const side = (x: number, y: number, y2: number, z: number, z2: number) =>
  path([x, y, z], [x, y2, z], [x, y2, z2], [x, y, z2]);
export const front = (z: number, x: number, x2: number, y: number, y2: number) =>
  path([x, y, z], [x2, y, z], [x2, y2, z], [x, y2, z]);

// On each planar face, inverse depth (and therefore vertical parallax) is
// affine in screen coordinates. One exact transform handles the whole plane.
export const horizontal = (y: number): Plane => [0, 1 / (eye - y), -cy / (eye - y) - shift];
export const wall = (x: number): Plane => [1 / x, 0, -cx / x - shift];
export const panel = (z: number): Plane => [0, 0, f / z - shift];
export function view([a, b, c]: Plane, height: number) {
  const d = height / 100 - eye;
  return `matrix(1 ${a * d} 0 ${1 + b * d} 0 ${c * d})`;
}
export function surface(plane: Plane) {
  return { 'data-projection': plane.join(' '), transform: view(plane, start) };
}

const palette = [
  ['#fa2962', '#ab0e46', '#ffc8a5'],
  ['#ff5417', '#bf2a07', '#ffe092'],
  ['#ff9a02', '#de4d00', '#fff8b8'],
  ['#ffdc0b', '#e69f00', '#fffed0'],
  ['#83cc23', '#138a28', '#faffac'],
  ['#00c9ac', '#047861', '#bfffe0'],
  ['#14aaff', '#004fce', '#c7f9ff'],
  ['#4f4df2', '#21179f', '#c2bcff'],
  ['#cb3bd9', '#821594', '#ffd4fe'],
];

export const discs = palette
  .map(([color, edge, glint], i) => {
    const lateral = (i - 4) / 4;
    // The centers share one world height. Only depth and diameter change.
    const z = f / (shift + 280 * (1 - 2 * lateral ** 2));
    const u = 332 * lateral;
    return { i, color, edge, glint, z, u: cx + u, x: (u * z) / f, r: (radius * z) / f };
  })
  .sort((a, b) => b.z - a.z);

// Project the rim along a common light direction onto the gallery floor.
export function shadow({ x, z, r }: (typeof discs)[number]) {
  const points: Point[] = Array.from({ length: 48 }, (_, i) => {
    const a = (2 * Math.PI * i) / 48;
    const y = eye + r * Math.sin(a);
    return [x + r * Math.cos(a) - 0.19 * y, 0, z + 2.15 * y];
  });
  return path(...points);
}
