// The plank with its notches, the log under it, and the old log farther back.
import { then, turn, type V3 } from '../stage/math';
import type { Painter } from '../stage/paint';
import { BARE, STAINED, frame, linear, type Item } from '../stage/wood';
import { plank } from '../table/shapes';
import { Shop, U, both, pose } from '../after/shop';
import { LONG, ROUND, THICK, notch, type Lever } from './lever';

/** Half the width of the plank, and how long the log under it is. */
const HALF = 0.23;
export const WIDE = 0.86;
const OLD = { r: 0.3, long: 2.1, turned: 0.09 };
/** Where the old log lies in the end: somebody can hide behind it. */
export const HIDEOUT = { x: 3.75, z: -1.6, high: 2 * OLD.r };
/** A place on top of it. */
export const ontop = (x: number): V3 => [
  x,
  1.94 * OLD.r,
  HIDEOUT.z - OLD.turned * (x - HIDEOUT.x + OLD.long / 2),
];
const mm = (v: number) => v / U;
const NOTCHES = Array.from({ length: 10 }, (_, k) => notch(k));

export class Seesaw {
  private readonly shop: Shop;
  constructor(brush: Painter) {
    const [w, l, t] = [mm(HALF), mm(LONG), mm(THICK) / 2];
    // Burnt all the way around, so that they can be counted from every side.
    const ring = (y: number, wide: number, out: number) =>
      plank([-w - out, w + out], [y - wide, y + wide], [-t - out, t + out], out * 0.8);
    this.shop = new Shop(brush)
      .add('plank', plank([-w, w], [0, l], [-t, t], 1.4), BARE, linear('#d9a45f'), 0.6)
      .add(
        'notches',
        both(...NOTCHES.map((s) => ring(mm(s), 1.7, 0.5))),
        STAINED,
        linear('#2b1609'),
        0.8,
      ) // prettier-ignore
      .log('log', mm(ROUND), mm(WIDE), 3)
      .log('old', mm(OLD.r), mm(OLD.long), 7);
  }
  /** The see-saw as it stands, how far its log has rolled, and how far the old log is from its place. */
  items(lever: Lever, rolled: number, cover: number): Item[] {
    const { shop } = this;
    const [x, y] = lever.on(0, -THICK / 2);
    const [c, s] = [Math.cos(lever.angle), Math.sin(lever.angle)];
    const wood = frame([x, y, 0], U, [0, 0, 1], [c, s, 0], [-s, c, 0]);
    const away = turn([1, 0, 0], Math.PI / 2);
    return [
      shop.put('plank', wood),
      shop.put('notches', wood),
      ...shop.putLog('log', pose([lever.x, ROUND, -WIDE / 2], then(turn([0, 0, 1], rolled), away))),
      ...this.old(cover),
    ];
  }
  private old(cover: number) {
    const { x, z } = HIDEOUT;
    const along = then(turn([0, 1, 0], OLD.turned), turn([0, 0, 1], -Math.PI / 2));
    return this.shop.putLog('old', pose([x + cover - OLD.long / 2, OLD.r * 0.96, z], along));
  }
}
