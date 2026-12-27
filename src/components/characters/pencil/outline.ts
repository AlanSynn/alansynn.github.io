import { expression, mark, paint, type Point } from './bori';
import { transform, type Character } from './gesture';

const cell = 5,
  cols = 106,
  rows = 118;
const neighbours = [1, -1, cols, -cols];
const index = (p: Point) => Math.floor(p.y / cell) * cols + Math.floor(p.x / cell);
const position = (i: number) => ({
  x: ((i % cols) + 0.5) * cell,
  y: (Math.floor(i / cols) + 0.5) * cell,
});
const squared = (p: Point, q: Point) => (p.x - q.x) ** 2 + (p.y - q.y) ** 2;

// Measure distances along the material in the drawing. Two tips can almost
// touch on the page and still be connected only through a much longer arm.
function distances(seeds: number[], inside: Uint8Array) {
  const steps = new Float32Array(inside.length).fill(Infinity);
  const queue = [...seeds];
  for (const i of seeds) steps[i] = 0;
  for (let j = 0; j < queue.length; j++) {
    const i = queue[j];
    for (const d of neighbours) {
      const next = i + d;
      if (inside[next] && steps[next] === Infinity) {
        steps[next] = steps[i] + cell;
        queue.push(next);
      }
    }
  }
  return steps;
}
const contour = (points: Point[], open: boolean) =>
  'M' + points.map((p) => p.x.toFixed(1) + ' ' + p.y.toFixed(1)).join('L') + (open ? '' : 'Z');

function fit(raw: Point[]) {
  let x0 = Infinity,
    x1 = -Infinity,
    y0 = Infinity,
    y1 = -Infinity;
  for (const p of raw) {
    x0 = Math.min(x0, p.x);
    x1 = Math.max(x1, p.x);
    y0 = Math.min(y0, p.y);
    y1 = Math.max(y1, p.y);
  }
  if (Math.max(x1 - x0, y1 - y0) < 12) return [];
  const scale = Math.min(426 / (x1 - x0), 462 / (y1 - y0));
  const base = 530 - Math.max(0, 400 - (y1 - y0) * scale) * 0.48;
  const points: Point[] = [];
  for (const p of raw) {
    const u = { x: 260 + (p.x - (x0 + x1) / 2) * scale, y: base + (p.y - y1) * scale };
    const last = points[points.length - 1];
    if (!last) {
      points.push(u);
      continue;
    }
    const d = Math.sqrt(squared(u, last));
    if (d < 1.4) continue;
    const steps = Math.ceil(d / 7);
    for (let i = 1; i <= steps; i++)
      points.push({
        x: last.x + ((u.x - last.x) * i) / steps,
        y: last.y + ((u.y - last.y) * i) / steps,
      });
  }
  return points;
}
export function invent(raw: Point[]): Character | undefined {
  const points = fit(raw);
  if (points.length < 2) return;
  const field = document.createElement('canvas');
  field.width = cols;
  field.height = rows;
  const c = field.getContext('2d', { willReadFrequently: true })!;
  c.scale(1 / cell, 1 / cell);
  const path = new Path2D(contour(points, false));
  c.fill(path, 'evenodd');
  function mask() {
    const pixels = c.getImageData(0, 0, cols, rows).data;
    return Uint8Array.from({ length: cols * rows }, (_, i) => (pixels[4 * i + 3] > 96 ? 1 : 0));
  }
  const ids = Array.from({ length: cols * rows }, (_, i) => i);
  let inside = mask();
  let depth = distances(
    ids.filter((i) => !inside[i]),
    inside,
  );
  // A nearly straight stroke has no interior for a face. Keep the original
  // centreline and give the paint a brush width instead of imposing a shape.
  const open = Math.max(...depth) <= cell * 3;
  if (open) {
    c.clearRect(0, 0, cols * cell, rows * cell);
    c.lineWidth = 78;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.stroke(new Path2D(contour(points, true)));
    inside = mask();
    depth = distances(
      ids.filter((i) => !inside[i]),
      inside,
    );
  }
  const body = ids.filter((i) => inside[i]);
  if (!body.length) return;
  const score = (i: number) =>
    depth[i] * (1.35 - position(i).y / 900 - Math.abs(position(i).x - 260) / 1400);
  const centre = body.reduce((best, i) => (score(i) > score(best) ? i : best));
  const face = position(centre);
  const radius = Math.min(depth[centre] * 0.83, 101);
  function nearest(p: Point) {
    if (inside[index(p)]) return index(p);
    return body.reduce((i, j) => (squared(position(i), p) < squared(position(j), p) ? i : j));
  }
  const cells = points.map(nearest);
  const top = points.reduce((y, p) => Math.min(y, p.y), 530);
  const base = points.reduce((y, p) => Math.max(y, p.y), 0);
  const tall = base - top;
  const anchor = (p: Point) => p.y - top + p.x * 0.32;
  const first = points.reduce((best, p) => (anchor(p) < anchor(best) ? p : best));
  let handle = position(nearest(first));
  // Smooth the distance along the contour, leaving the maker's actual
  // coordinates alone. A hard jump between raster cells would kink the ink.
  function weights() {
    const through = distances([index(handle)], inside);
    const along = cells.map((i) => through[i]);
    const reach = along.map((d, i) => {
      const left = along[i - 1] ?? d,
        right = along[i + 1] ?? d;
      return Number.isFinite(left + right) ? (left + 2 * d + right) / 4 : d;
    });
    return { reach, face: through[centre] };
  }
  let travel = weights();
  const distance = Math.max(100, Math.hypot(tall, 426) * 0.29);
  const marks = [
    mark(
      'outline',
      contour(points, open),
      open ? 'none' : paint,
      open ? paint : '#943821',
      open ? 78 : 2.65,
      true,
    ),
    ...expression(face.x, face.y, radius),
  ];
  return {
    marks,
    groundOffset: base + (open ? 39 : 0) - 551,
    choose(p) {
      handle = position(nearest(p));
      travel = weights();
    },
    pose(at, blink) {
      const deform = (p: Point, d: number) => {
        const lag = Math.min(215, Math.round(d * 0.53));
        const tug = at(lag);
        // Pin the base unless that is the part the maker actually took hold of.
        const lift =
          tall > 30
            ? Math.max(0, Math.min(1, (base - p.y) / (tall * 0.34)))
            : Math.min(1, Math.abs(p.x - 260) / 136);
        const free = 1 - (1 - lift) * Math.min(1, d / distance);
        const w = free * (0.19 + 0.81 * Math.exp(-d / distance));
        return { x: p.x + tug.x * w, y: p.y + tug.y * w };
      };
      const head = deform(face, travel.face);
      const turn = head.x - face.x;
      return {
        outline: contour(
          points.map((p, i) => deform(p, travel.reach[i])),
          open,
        ),
        matrices: {
          head: transform(face.x, face.y, turn * 0.002, turn, head.y - face.y),
          eyes: transform(
            face.x,
            face.y - radius * 0.215,
            turn * 0.002,
            turn,
            head.y - face.y,
            1,
            blink,
          ),
        },
        grip: deform(handle, 0),
      };
    },
  };
}
