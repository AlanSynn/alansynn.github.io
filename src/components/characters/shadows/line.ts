// The visitor's line: first it is ink on the sheet, and then there is somebody in it.
import { clamp } from '../stage/math';
import { read } from '../yours/shape';
import { INK } from './cloth';
import { HAND, figure, type Dot, type Figure } from './cut';
import { LOW, TOP } from './place';

export class Line {
  /** White on black, as wide as the sheet. */
  readonly picture = Object.assign(document.createElement('canvas'), {
    width: INK.w,
    height: INK.h,
  });
  /** How much of it can still be seen. */
  ink = 0;

  draw(line: Dot[], half: number) {
    const g = this.picture.getContext('2d')!;
    const put = ([u, y]: Dot): Dot => [
      ((u / half + 1) / 2) * INK.w,
      (1 - (y - LOW) / (TOP - LOW)) * INK.h,
    ];
    g.fillRect(0, 0, INK.w, INK.h);
    g.strokeStyle = '#fff';
    g.lineCap = g.lineJoin = 'round';
    g.lineWidth = (0.02 / half) * (INK.w / 2);
    g.beginPath();
    g.moveTo(...put(line[0]));
    for (const p of line) g.lineTo(...put(p));
    g.stroke();
    this.ink = 1;
  }
}

/** Who is in a line, where they stood on the sheet, and how much bigger they were than the wood they are cut from. */
export function whoIsIn(line: Dot[]): { figure: Figure; at: Dot; more: number } | null {
  const shape = read(line);
  if (!shape) return null;
  const [left, right, top] = shape.box;
  // As large as a hand, whichever way is longer.
  const high = (HAND * top) / Math.max(top, 0.75 * (right - left));
  // Wherever a face fits, there are two holes for the eyes.
  const {
    at: [x, y],
    r,
  } = shape.joints[shape.face];
  const eyes = [-1, 1].map((side): [number, number, number] => [
    x + side * 0.36 * r,
    y + 0.14 * r,
    0.17 * r,
  ]);
  return {
    figure: figure(shape.rim, eyes, high),
    at: [shape.from[0] + (left + right) / 2 / shape.grown, shape.from[1]],
    more: clamp(top / shape.grown / high, 0, 9),
  };
}
