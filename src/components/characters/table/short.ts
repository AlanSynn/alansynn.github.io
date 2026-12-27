// Two ways to fit a hello on a shorter board, and what each of them loses.
//
// This is geometry only: where a round wheel can and cannot go. There are no forces in it, so it
// says nothing about friction, weight or whether a steep board would stick.

import { REST } from './line';

export interface Cut {
  long: number;
  at: (x: number) => number;
} // so many millimetres of board, and its height at x
const ease = (t: number) => {
  const u = Math.max(0, Math.min(1, t));
  return u * u * (3 - 2 * u);
};
const read = (line: Float32Array, x: number) => {
  if (x < 0 || x >= line.length - 1) return REST;
  const i = Math.floor(x);
  return line[i] + (line[i + 1] - line[i]) * (x - i);
};
/** All of it, closer together. */
export const squeeze = (line: Float32Array, long: number): Cut => ({
  long,
  at: (x) => read(line, (x / long) * line.length),
});
/** The first part of it, just as it was. At the end she still has to put her paw down. */
export const saw = (line: Float32Array, long: number): Cut => ({
  long,
  at: (x) => REST + (read(line, x) - REST) * ease((long - x) / 26),
});

export interface Gap {
  x: number;
  low: number;
  high: number;
}
/** What a wheel leaves empty: from the board up to the lowest its rim can reach. One list for each notch. */
export function gaps(cut: Cut, r: number, step = 0.5): Gap[][] {
  const n = Math.ceil(cut.long / step),
    m = Math.ceil(r / step),
    rim = Array.from({ length: 2 * m + 1 }, (_, i) =>
      Math.sqrt(Math.max(0, r * r - ((i - m) * step) ** 2)),
    );
  const board = Array.from({ length: n + 4 * m + 1 }, (_, i) => cut.at((i - 2 * m) * step));
  const over = (from: number[], pick: (a: number, b: number) => number, sign: number) =>
    from.map((_, i) =>
      rim.reduce((best, h, k) => {
        const v = from[i + k - m];
        return v === undefined ? best : pick(best, v + sign * h);
      }, -sign * Infinity),
    );
  const axle = over(board, Math.max, 1),
    reach = over(axle, Math.min, -1),
    out: Gap[][] = [];
  let open: Gap[] | null = null;
  for (let i = 2 * m; i <= n + 2 * m; i++) {
    if (reach[i] - board[i] > 0.12)
      (open ??= (out.push([]), out[out.length - 1])).push({
        x: (i - 2 * m) * step,
        low: board[i],
        high: reach[i],
      });
    else open = null;
  }
  return out;
}
