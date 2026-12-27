// A hello as a line. Whatever rides on it goes up and down with it.
//
// A piece of board is one hello. Pieces join end to end, so pulling them past the wheels plays
// one after the other. Heights are in millimetres, one for every millimetre along the board.

export const LOW = 20,
  HIGH = 88,
  REST = 34,
  BLANK = 97;
export const SPEED = 150; // millimetres a second, when nobody is pulling

export const SHORTEST = 60;
export const initialLength = (mm: number) => Math.max(SHORTEST, Math.round((mm * 0.4) / 10) * 10);
export const cm = (mm: number) => String(+(mm / 10).toFixed(2));

export interface Piece {
  line: Float32Array;
  paint: number; // how far along it the paint has come, in millimetres
  stamp: number; // which of the pressed labels it carries
}

/** Easy curves through the places where a movement turns around. */
export function through(turns: [number, number][]): Float32Array {
  const line = new Float32Array(turns[turns.length - 1][0]);
  for (let i = 1; i < turns.length; i++) {
    const [a, from] = turns[i - 1],
      [b, to] = turns[i];
    for (let x = a; x < b; x++)
      line[x] = from + ((to - from) * (1 - Math.cos((Math.PI * (x - a)) / (b - a)))) / 2;
  }
  return line;
}
/** Hers, until somebody cuts another. */
export const HELLO = through([
  [0, REST],
  [22, REST],
  [44, 29],
  [88, 86],
  [132, 45],
  [176, 84],
  [218, 49],
  [258, 78],
  [312, REST],
  [372, REST],
]);

const LEAD = 14,
  SOFT = 26,
  ease = (t: number) => {
    const u = Math.max(0, Math.min(1, t));
    return u * u * (3 - 2 * u);
  };
/** The start of a new piece. It leaves from the resting height, so it joins on to the one before. */
export const begin = (height: number, i: number) =>
  REST + (height - REST) * ease((i - LEAD) / SOFT);
/** Turn a movement of the paw into a piece that joins on to others: it starts and ends at rest, with room to pull it by. */
export function finish(heights: number[]): Float32Array {
  const n = heights.length,
    soft = heights.map((_, i) => {
      let s = 0,
        w = 0;
      for (let k = -4; k <= 4; k++) {
        const g = Math.exp(-(k * k) / 8);
        s += g * heights[Math.min(n - 1, Math.max(0, i + k))];
        w += g;
      }
      return s / w;
    });
  const line = new Float32Array(n + 66).fill(REST);
  soft.forEach((h, i) => {
    line[i] = REST + (begin(h, i) - REST) * ease((n - 1 - i) / SOFT);
  });
  return line;
}

/** Pieces laid end to end. The first and the last go on for ever. */
export class Track {
  private laid: { from: number; piece: Piece }[];
  constructor(piece: Piece) {
    this.laid = [{ from: 0, piece }];
  }
  /** The piece at x, how far along it x is, and where it starts. */
  find(x: number) {
    let i = this.laid.length - 1;
    while (i > 0 && x < this.laid[i].from) i--;
    const { from, piece } = this.laid[i],
      n = piece.line.length,
      u = (((x - from) % n) + n) % n;
    return { piece, x: u, start: x - u };
  }
  height(x: number) {
    const {
        piece: { line },
        x: u,
      } = this.find(x),
      i = Math.floor(u),
      f = u - i;
    return line[i] * (1 - f) + line[(i + 1) % line.length] * f;
  }
  /** From here on it is this piece, over and over. */
  lay(from: number, piece: Piece) {
    this.laid = [...this.laid.filter((l) => l.from < from - 0.5), { from, piece }];
  }
}

/** How high the bottom of a wheel is when it rests on the line at x. A wheel cannot enter a notch narrower than itself. */
export function wheel(height: (x: number) => number, x: number, r: number) {
  let top = -Infinity;
  const steps = Math.max(8, Math.ceil(r));
  for (let i = -steps; i <= steps; i++) {
    const d = (i / steps) * r;
    top = Math.max(top, height(x + d) + Math.sqrt(r * r - d * d));
  }
  return top - r;
}
