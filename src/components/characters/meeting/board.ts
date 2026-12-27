// One board with a slot cut along it. The lower edge is what the one who performs did, the upper edge is what the other
// one did, and the opening between them is the distance that was left.
//
// Heights are in millimetres. So is the way along the board: 150 of them for every second.
import type { Painter } from '../stage/paint';
import { SPEED, wheel } from '../table/line';
import { BOARD, COBALT, frame, type Item, type Solid } from '../stage/wood';
import { RATE, long, type Meeting } from './tape';
import type { V3 } from '../stage/math';

export { SPEED };
/** A millimetre in the clearing. */
export const MM = 0.006;
export const THICK = 18,
  WHEEL = 12,
  /** The height of the whole way between them, the wood below the slot, and the whole board. */
  HIGH = 78,
  BASE = 58,
  TOP = 268;
const EDGE = 0.9;

export interface Edges {
  low: number;
  high: number;
}
export interface Piece {
  long: number;
  /** Both edges, so many millimetres along the piece. Nothing where no saw has been. */
  at(x: number): Edges | null;
  meeting: Meeting | null;
}
const SHUT: Edges = { low: BASE + HIGH * 0.62, high: BASE + HIGH * 0.62 };

/** A meeting as a piece of board. Each edge is smoothed over the width of a saw blade. */
export function cut(meeting: Meeting, done = true): Piece {
  const { beats } = meeting;
  const soft = (pick: (i: number) => number) =>
    Float32Array.from(beats, (_, i) => {
      let [sum, all] = [0, 0];
      for (let k = -4; k <= 4; k++) {
        const j = Math.min(beats.length - 1, Math.max(0, i + k)),
          w = Math.exp((-k * k) / 6);
        sum += pick(j) * w;
        all += w;
      }
      return sum / all;
    });
  // Both ends lie at rest, so that pieces join on to each other.
  const rest = (i: number, value: number, home: number) => {
    const k = Math.min(1, i / (0.22 * RATE), done ? (beats.length - 1 - i) / (0.3 * RATE) : 1);
    return home + (value - home) * k * k * (3 - 2 * k);
  };
  const low = soft((i) => rest(i, beats[i].lead, -0.02)),
    high = soft((i) => rest(i, beats[i].lead + beats[i].open, 1.04));
  const read = (line: Float32Array, x: number) => {
    const at = Math.min(Math.max((x / SPEED) * RATE, 0), line.length - 1.001),
      i = Math.floor(at);
    return line[i] + (line[i + 1] - line[i]) * (at - i);
  };
  return {
    long: long(meeting) * SPEED,
    meeting,
    at: (x) => ({
      low: BASE + HIGH * read(low, x),
      high: BASE + HIGH * read(high, x) + WHEEL * 4,
    }),
  };
}

/** Pieces laid end to end. The first and the last go on for ever. */
export class Track {
  private laid: { from: number; piece: Piece }[];
  constructor(piece: Piece) {
    this.laid = [{ from: 0, piece }];
  }
  find(x: number) {
    let i = this.laid.length - 1;
    while (i > 0 && x < this.laid[i].from) i--;
    const { from, piece } = this.laid[i];
    const u =
      piece.long === Infinity ? x - from : (((x - from) % piece.long) + piece.long) % piece.long;
    return { piece, x: u, start: x - u };
  }
  at(x: number): Edges {
    const { piece, x: u } = this.find(x);
    return piece.at(u) ?? SHUT;
  }
  open(x: number) {
    const { piece, x: u } = this.find(x);
    return piece.at(u) !== null;
  }
  /** From here on it is this piece, over and over. */
  lay(from: number, piece: Piece) {
    this.laid = [...this.laid.filter((l) => l.from < from - 0.5), { from, piece }];
  }
  /** Puts another piece in the place of the one that lies at x, which keeps its beginning. */
  swap(x: number, piece: Piece) {
    const { start } = this.find(x);
    this.laid = [...this.laid.filter((l) => l.from < start - 0.5), { from: start, piece }];
  }
}

/** Where the middles of the two wheels are when they stand at x. A wheel cannot go where it is too wide. */
export const axles = (track: Track, x: number) => ({
  low: wheel((u) => track.at(u).low, x, WHEEL) + WHEEL,
  high: -(wheel((u) => -track.at(u).high, x, WHEEL) + WHEEL),
});

/** The part of the board that can be seen, laid again for every picture. */
export class Plank {
  private solid: Solid | null = null;
  private data = new Float32Array(0);
  private columns = 0;

  constructor(private readonly painter: Painter) {}

  /** From `from` to `to` in millimetres of the clearing, with the board pushed `shift` to the left. */
  lay(track: Track, shift: number, from: number, to: number, at: V3, where = 1): Item {
    const n = Math.min(900, Math.ceil((to - from) / 1.6));
    if (n > this.columns) {
      this.columns = n + 40;
      this.data = new Float32Array(this.columns * 14 * 10);
      const index: number[] = [];
      for (let c = 0; c < this.columns - 1; c++)
        for (let k = 0; k < 7; k++) {
          const a = c * 14 + k * 2;
          index.push(a, a + 14, a + 1, a + 1, a + 14, a + 15);
        }
      this.solid = this.painter.strip(this.data, index);
    }
    const { data } = this,
      z = THICK / 2,
      step = (to - from) / (this.columns - 1);
    let o = 0;
    for (let i = 0; i < this.columns; i++) {
      const x = from + i * step,
        X = x + shift,
        { low, high } = track.at(X),
        [a, b] = [track.at(X - 0.8), track.at(X + 0.8)],
        ease = Math.min(EDGE, (high - low) / 2),
        paint = track.open(X) ? 1 : 0;
      const put = (y: number, depth: number, n: V3, off: number, which: number) => {
        data.set([x, y, depth, ...n, X, off, paint, which], o);
        o += 10;
      };
      const side = (h: number, slope: number, up: 1 | -1, end: number, which: number) => {
        const l = Math.hypot(1, slope),
          nx = (-slope / l) * up,
          ny = (1 / l) * up;
        put(end, z, [0, 0, 1], Math.abs(end - h), which);
        put(h - ease * up, z, [0, 0, 1], 0, which);
        put(h - ease * up, z, [nx * 0.7, ny * 0.7, 0.72], 0, which);
        put(h, z - ease, [nx * 0.7, ny * 0.7, 0.72], 0, which);
        put(h, z - ease, [nx, ny, 0], 0, which);
        put(h, -z, [nx, ny, 0], 0, which);
      };
      side(low, (b.low - a.low) / 1.6, 1, 0, 0);
      side(high, (b.high - a.high) / 1.6, -1, TOP, 1);
      put(TOP, z, [0, 1, 0], 0, 1);
      put(TOP, -z, [0, 1, 0], 0, 1);
    }
    this.painter.recut(this.solid!, data);
    return {
      solid: this.solid!,
      at: frame(at, MM),
      made: BOARD,
      tint: COBALT,
      gloss: 0.42,
      where,
    };
  }
}
