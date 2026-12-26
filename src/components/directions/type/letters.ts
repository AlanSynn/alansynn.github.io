// An alphabet with no fixed proportions. Every letter is drawn for the box it
// is given: strokes stay heavy, openings stay open, whatever the box does.
// A letter is ink with cuts in it, so the same shapes work at any size.

export type Point = [number, number];
export interface Glyph {
  ink: Point[][];
  cut: Point[][];
}

const { min, max, PI, cos, sin, hypot, ceil } = Math;

/** Corner radii: top left, top right, bottom right, bottom left. */
type Radii = [number, number, number, number];

/** A box with squarish round corners, flatter than a circle at the ends. */
function box(x0: number, y0: number, x1: number, y1: number, r: Radii | number = 0): Point[] {
  const [w, h] = [x1 - x0, y1 - y0];
  if (w <= 0.2 || h <= 0.2) return [];
  let q: Radii = typeof r === 'number' ? [r, r, r, r] : [...r];
  const fit = min(
    1,
    w / max(1e-6, q[0] + q[1]),
    w / max(1e-6, q[2] + q[3]),
    h / max(1e-6, q[0] + q[3]),
    h / max(1e-6, q[1] + q[2]),
  );
  q = q.map((v) => max(0, v * fit)) as Radii;
  const out: Point[] = [];
  const corner = (cx: number, cy: number, radius: number, from: number) => {
    if (radius < 0.6) {
      out.push([
        cx + (from === 0 || from === 3 ? radius : -radius),
        cy + (from < 2 ? radius : -radius),
      ]);
      return;
    }
    const n = max(5, min(34, ceil(2.4 * Math.sqrt(radius))));
    for (let i = 0; i <= n; i++) {
      const a = ((from + i / n) * PI) / 2;
      const [c, s] = [cos(a), sin(a)];
      // A superellipse, exponent 2.35.
      const k = (Math.abs(c) ** 2.35 + Math.abs(s) ** 2.35) ** (-1 / 2.35);
      out.push([cx + c * radius * k, cy + s * radius * k]);
    }
  };
  corner(x1 - q[2], y1 - q[2], q[2], 0);
  corner(x0 + q[3], y1 - q[3], q[3], 1);
  corner(x0 + q[0], y0 + q[0], q[0], 2);
  corner(x1 - q[1], y0 + q[1], q[1], 3);
  return out;
}

/** Cuts run a little past the edge, so no hairline of ink is left behind. */
const OVER = 1.5;

export function glyph(letter: string, w: number, h: number): Glyph | null {
  const [L, T, R, B] = [-OVER, -OVER, w + OVER, h + OVER];
  // Stems and bars are heavy, but never heavier than the other direction allows.
  const stem = min(0.35 * w, 0.6 * h + 5);
  const bar = min(0.27 * h, 0.62 * w + 5);
  const mid = h / 2;
  const round = 0.46 * min(w, h);
  const soft = min(3, 0.05 * min(w, h));
  // Three bars and two openings between them.
  const slot = (h - 3 * bar) / 2;
  const inner = (cw: number, ch: number) => 0.5 * min(cw, ch);
  const ink: Point[][] = [];
  const cut: Point[][] = [];
  const all = (r: Radii | number = soft) => ink.push(box(0, 0, w, h, r));
  const hole = (x0: number, y0: number, x1: number, y1: number, r: Radii | number = 0) =>
    cut.push(box(x0, y0, x1, y1, r));
  const slab = (...p: Point[]) => ink.push(p);
  const wedge = (...p: Point[]) => cut.push(p);

  switch (letter) {
    case ' ':
      break;
    case 'A': {
      const lean = min(0.25 * w, 0.62 * h);
      const leg = stem * 1.02;
      slab([lean, 0], [w - lean, 0], [w, h], [0, h]);
      const side = (y: number) => lean * (1 - y / h) + leg;
      const y1 = bar * 0.86;
      const y2 = h * 0.58;
      const y3 = y2 + bar * 0.82;
      const apex = max(y1, h * (1 - (w / 2 - leg - 0.02 * w) / max(1e-6, lean)));
      if (apex < y2)
        wedge([side(apex), apex], [w - side(apex), apex], [w - side(y2), y2], [side(y2), y2]);
      wedge([side(y3), y3], [w - side(y3), y3], [w - side(B), B], [side(B), B]);
      break;
    }
    case 'B': {
      const waist = min(0.1 * h, 0.12 * w);
      ink.push(box(0, 0, w * 0.96, mid + 0.5, [soft, round, round * 0.55, 0]));
      ink.push(box(0, mid - 0.5, w, h, [0, round * 0.55, round, soft]));
      wedge([R, mid - waist], [w - waist * 0.9, mid], [R, mid + waist]);
      const c = inner(w - 2 * stem, slot);
      hole(stem, bar, w * 0.96 - stem, bar + slot, [0, c, c, 0]);
      hole(stem, h - bar - slot, w - stem, h - bar, [0, c, c, 0]);
      break;
    }
    case 'C': {
      all(round);
      const c = inner(w - stem, h - 2 * bar);
      hole(stem, bar, w - stem * 0.96, h - bar, [c, 0, 0, c]);
      const mouth = max(slot * 0.62, (h - 2 * bar) * 0.42);
      hole(w - stem - 1, mid - mouth / 2, R, mid + mouth / 2);
      break;
    }
    case 'D': {
      all([soft, round, round, soft]);
      const c = inner(w - 2 * stem, h - 2 * bar);
      hole(stem, bar, w - stem, h - bar, [0, c, c, 0]);
      break;
    }
    case 'E':
      all();
      hole(stem, bar, R, bar + slot);
      hole(stem, h - bar - slot, R, h - bar);
      wedge(
        [w * 0.93, bar + slot - 1],
        [R, bar + slot - 1],
        [R, h - bar - slot + 1],
        [w * 0.93, h - bar - slot + 1],
      );
      break;
    case 'F':
      all();
      hole(stem, bar, R, bar + slot);
      hole(stem, bar + slot + bar, R, B);
      wedge([w * 0.92, bar + slot - 1], [R, bar + slot - 1], [R, B], [w * 0.92, B]);
      break;
    case 'G': {
      all(round);
      const c = inner(w - stem, h - 2 * bar);
      const [y1, y2] = [mid - bar * 0.2, mid + bar * 0.5];
      const tongue = max(stem * 1.3, w * 0.54);
      hole(stem, bar, w - stem * 0.96, y1, [c, 0, 0, 0]);
      hole(w - stem - 1, bar + slot * 0.3, R, y1);
      hole(stem, y1 - 1, tongue, y2 + 1);
      hole(stem, y2, w - stem, h - bar, [0, slot / 2, slot / 2, min(c, slot)]);
      break;
    }
    case 'H': {
      const beam = bar * 0.98;
      all();
      hole(stem, T, w - stem, mid - beam / 2);
      hole(stem, mid + beam / 2, w - stem, B);
      break;
    }
    case 'I': {
      // Given room, it grows serifs rather than turning into a block.
      const post = min(w, 0.42 * w + 0.05 * h + 8);
      all();
      if (w - post > 6) {
        hole(L, bar, (w - post) / 2, h - bar);
        hole((w + post) / 2, bar, R, h - bar);
      }
      break;
    }
    case 'J': {
      all([soft, soft, round, round]);
      const c = inner(w - 2 * stem, h - bar);
      hole(L, T, w - stem, h * 0.56);
      hole(stem, h * 0.56 - 1, w - stem, h - bar, [0, 0, c, c]);
      break;
    }
    case 'K': {
      const arm = stem * 1.12;
      all();
      wedge([stem, T], [w - arm, T], [stem, mid - bar * 0.22]);
      wedge([stem, B], [w - arm, B], [stem, mid + bar * 0.22]);
      wedge([R, h * 0.13], [stem + (w - stem) * 0.5, mid], [R, h * 0.87]);
      break;
    }
    case 'L':
      all();
      hole(stem, T, R, h - bar);
      break;
    case 'M':
    case 'W': {
      const leg = min(0.255 * w, 0.6 * h + 5);
      const tip = min(0.1 * w, 0.3 * h);
      const open = min(0.16 * w, 0.5 * h);
      const top = h * 0.22;
      const flip = letter === 'W';
      const p = (x: number, y: number): Point => [x, flip ? h - y : y];
      all();
      wedge(p(w / 2 - open, T), p(w / 2 + open, T), p(w / 2, h * 0.42));
      wedge(p(leg, B), p(leg, top), p(w / 2 - tip, B));
      wedge(p(w - leg, B), p(w - leg, top), p(w / 2 + tip, B));
      break;
    }
    case 'N': {
      all();
      wedge([stem, B], [stem, bar * 1.15], [w - stem * 1.06, B]);
      wedge([w - stem, T], [w - stem, h - bar * 1.15], [stem * 1.06, T]);
      break;
    }
    case 'O':
    case '0': {
      all(round);
      const c = inner(w - 2 * stem, h - 2 * bar);
      hole(stem, bar, w - stem, h - bar, c);
      break;
    }
    case 'P': {
      const y = h * 0.6;
      const c = inner(w - 2 * stem, y - 2 * bar * 0.9);
      ink.push(box(0, 0, stem, h, soft));
      ink.push(box(0, 0, w, y, [soft, min(round, y / 2), min(round, y / 2), 0]));
      hole(stem, bar * 0.9, w - stem, y - bar * 0.9, [0, c, c, 0]);
      break;
    }
    case 'Q': {
      all(round);
      const c = inner(w - 2 * stem, h - 2 * bar);
      hole(stem, bar, w - stem, h - bar, c);
      slab([w * 0.5, h * 0.62], [w * 0.5 + stem * 0.9, h * 0.62], [w, h], [w - stem * 1.1, h]);
      break;
    }
    case 'R': {
      const y = h * 0.58;
      const c = inner(w - 2 * stem, y - 2 * bar * 0.88);
      ink.push(box(0, 0, stem, h, soft));
      ink.push(box(0, 0, w * 0.98, y, [soft, min(round, y / 2), min(round, y / 2), 0]));
      slab(
        [w * 0.36, y - bar * 0.5],
        [w * 0.36 + stem * 1.15, y - bar * 0.5],
        [w, h],
        [w - stem * 1.16, h],
      );
      hole(stem, bar * 0.88, w * 0.98 - stem, y - bar * 0.88, [0, c, c, 0]);
      break;
    }
    case 'S': {
      all(round);
      const c = min(slot / 2, (w - stem) / 2);
      hole(stem, bar, R, bar + slot, [c, 0, 0, c]);
      hole(L, h - bar - slot, w - stem, h - bar, [0, c, c, 0]);
      break;
    }
    case 'T': {
      const post = min(0.42 * w, 0.6 * h + 8);
      all();
      hole(L, bar, (w - post) / 2, B);
      hole((w + post) / 2, bar, R, B);
      break;
    }
    case 'U': {
      all([soft, soft, round, round]);
      const c = inner(w - 2 * stem, h - bar);
      hole(stem, T, w - stem, h - bar, [0, 0, c, c]);
      break;
    }
    case 'V': {
      const arm = stem * 1.14;
      const foot = min(0.2 * w, 0.44 * h);
      slab([0, 0], [w, 0], [w / 2 + foot, h], [w / 2 - foot, h]);
      wedge([arm, T], [w - arm, T], [w / 2, h - bar * 1.02]);
      break;
    }
    case 'X': {
      const arm = stem * 1.1;
      const waist = min(0.2 * w, 0.42 * h);
      all();
      wedge([arm, T], [w - arm, T], [w / 2, mid - bar * 0.42]);
      wedge([arm, B], [w - arm, B], [w / 2, mid + bar * 0.42]);
      wedge([L, h * 0.13], [w / 2 - waist, mid], [L, h * 0.87]);
      wedge([R, h * 0.13], [w / 2 + waist, mid], [R, h * 0.87]);
      break;
    }
    case 'Y': {
      const arm = stem * 1.1;
      const post = min(0.38 * w, 0.6 * h + 6);
      const [a, b] = [(w - post) / 2, (w + post) / 2];
      all();
      wedge([arm, T], [w - arm, T], [w / 2, mid - bar * 0.3]);
      wedge([L, h * 0.08], [a, mid + bar * 0.34], [a, B], [L, B]);
      wedge([R, h * 0.08], [b, mid + bar * 0.34], [b, B], [R, B]);
      break;
    }
    case 'Z': {
      const reach = min(0.52 * w, w - 6);
      all();
      wedge([L, bar], [w - reach, bar], [L, h - bar * 1.02]);
      wedge([R, h - bar], [reach, h - bar], [R, bar * 1.02]);
      break;
    }
    case '1': {
      const post = min(0.46 * w, 0.6 * h + 8);
      all();
      hole((w + post) / 2, T, R, h - bar);
      hole(L, bar * 1.5, (w - post) / 2, h - bar);
      wedge([L, T], [(w - post) / 2, T], [L, bar * 0.9]);
      break;
    }
    case '2': {
      all([round, round, soft, soft]);
      const c = min(slot / 2, (w - stem) / 2);
      hole(L, bar, w - stem, bar + slot, [0, c, c, 0]);
      hole(stem, h - bar - slot, R, h - bar, [c, 0, 0, 0]);
      break;
    }
    case '3': {
      all([soft, round, round, soft]);
      const c = min(slot / 2, (w - stem) / 2);
      hole(L, bar, w - stem, bar + slot, [0, c, c, 0]);
      hole(L, h - bar - slot, w - stem, h - bar, [0, c, c, 0]);
      hole(L, bar + slot - 1, w * 0.2, h - bar - slot + 1);
      break;
    }
    case '4': {
      const y = h * 0.64;
      all();
      hole(stem, T, w - stem, y - bar * 0.4);
      hole(L, y + bar * 0.6, w - stem, B);
      break;
    }
    case '5': {
      all([soft, soft, round, round * 0.7]);
      const c = min(slot / 2, (w - stem) / 2);
      hole(stem, bar, R, bar + slot);
      hole(L, h - bar - slot, w - stem, h - bar, [0, c, c, 0]);
      break;
    }
    case '6': {
      all([round, round, round, round]);
      const c = min(slot / 2, (w - stem) / 2);
      hole(stem, bar, R, bar + slot, [c, 0, 0, 0]);
      hole(stem, h - bar - slot, w - stem, h - bar, c);
      break;
    }
    case '7':
      all();
      wedge([L, bar], [w - stem * 1.1, bar], [w * 0.16, B], [L, B]);
      wedge([R, bar * 1.1], [w * 0.16 + stem * 1.25, B], [R, B]);
      break;
    case '8': {
      all(round);
      const waist = min(0.09 * h, 0.12 * w);
      const c = inner(w - 2 * stem, slot);
      hole(stem, bar, w - stem, bar + slot, c);
      hole(stem, h - bar - slot, w - stem, h - bar, c);
      wedge([R, mid - waist], [w - waist, mid], [R, mid + waist]);
      wedge([L, mid - waist], [waist, mid], [L, mid + waist]);
      break;
    }
    case '9': {
      all(round);
      const c = min(slot / 2, (w - stem) / 2);
      hole(stem, bar, w - stem, bar + slot, c);
      hole(L, h - bar - slot, w - stem, h - bar, [0, 0, c, 0]);
      break;
    }
    case '.':
      ink.push(box(0, h - min(h * 0.4, w), w, h, soft));
      break;
    case ',':
      slab(
        [0, h - min(h * 0.42, w)],
        [w, h - min(h * 0.42, w)],
        [w, h - 0.12 * h],
        [w * 0.3, h],
        [0, h],
      );
      break;
    case "'":
      slab([0, 0], [w, 0], [w * 0.7, h * 0.42], [w * 0.1, h * 0.42]);
      break;
    case '-':
      ink.push(box(0, mid - bar / 2, w, mid + bar / 2, soft));
      break;
    case '!':
      slab([0, 0], [w, 0], [w * 0.86, h - bar * 1.5], [w * 0.14, h - bar * 1.5]);
      ink.push(box(0, h - bar, w, h, soft));
      break;
    case '?': {
      const y = h - bar * 1.42;
      const c = min(slot / 2, (w - stem) / 2);
      ink.push(box(0, 0, w, y, [round, round, round * 0.6, soft]));
      hole(L, bar, w - stem, bar + slot, [0, c, c, 0]);
      hole(L, bar + slot - 1, w * 0.3, y + OVER);
      hole(w * 0.3 + stem * 1.1, bar + slot + bar, R, y + OVER);
      ink.push(box(w * 0.3, h - bar, w * 0.3 + stem * 1.1, h, soft));
      break;
    }
    case '&': {
      all([round, round * 0.6, soft, round]);
      const c = inner(w - 2 * stem, slot);
      hole(stem * 0.9, bar, w * 0.8 - stem, bar + slot * 0.9, c);
      hole(stem, h - bar - slot, w - stem * 1.15, h - bar, c);
      wedge(
        [R, T],
        [w * 0.8, T],
        [w * 0.8, mid - bar * 0.35],
        [w - stem * 0.6, mid],
        [R, mid - bar * 0.2],
      );
      break;
    }
    default:
      return null;
  }
  return { ink: ink.filter((c) => c.length > 2), cut: cut.filter((c) => c.length > 2) };
}

/** How much room a letter asks for before anyone pulls on it. */
export const appetite = (letter: string) =>
  ({
    ' ': 0.34,
    I: 0.62,
    M: 1.32,
    W: 1.36,
    "'": 0.34,
    '.': 0.36,
    ',': 0.36,
    '!': 0.46,
    '-': 0.7,
    J: 0.9,
    L: 0.9,
  })[letter] ?? 1;

/** Break long edges into short ones, so that a letter can bend. */
export function supple(contour: Point[], step = 26): Point[] {
  const out: Point[] = [];
  for (let i = 0; i < contour.length; i++) {
    const a = contour[i];
    const b = contour[(i + 1) % contour.length];
    const n = min(14, max(1, ceil(hypot(b[0] - a[0], b[1] - a[1]) / step)));
    for (let k = 0; k < n; k++)
      out.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]);
  }
  return out;
}
