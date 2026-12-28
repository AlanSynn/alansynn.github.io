// What the theatre is made of: two poles and a bar from the forest, a stump with an oil lamp on it, and boards on sticks.
import { SAWN, Shop, U, bar, both, matrix, moved, pose, turned } from '../after/shop';
import { along, mul, sub, swing, turn, type V3 } from '../stage/math';
import type { Painter } from '../stage/paint';
import { BARE, CREAM, GLOW, INK, LEATHER, frame, linear, type Item } from '../stage/wood';
import { board, type Figure } from './cut';
import { ALONG, FAR, HIGH, TOP, TO_LAMP, world, type Own } from './place';

const UP: V3 = [0, 1, 0];
/** How high the stump is, and where the wick ends above it. */
const WICK = 0.35,
  STUMP = HIGH - WICK - 0.05;
/** The bar is a little higher than the sheet that is tied to it. */
const BAR = TOP + 0.035,
  WIDE = 1.15;
const lying = swing(UP, ALONG);

export class Theatre {
  readonly shop: Shop;
  constructor(brush: Painter) {
    this.shop = new Shop(brush)
      .log('pole', 7.5, (BAR + 0.09) / U, 4)
      .log('bar', 6, (2 * (WIDE + 0.17)) / U, 7)
      .log('stump', 62, STUMP / U, 5)
      .add('tie', bar(7.6, -2.6, 2.6, 1.2), LEATHER, CREAM, 0.9)
      .add(
        'lamp',
        both(
          turned([
            [0, 0],
            [25, 0],
            [26, 1.4],
            [25, 3],
            [12, 6],
            [7, 11],
            [5.6, 18],
            [7, 25],
            [15, 30],
            [21.5, 37],
            [23, 44],
            [20.5, 51],
            [12, 56],
            [7.4, 58],
            [7.4, 63],
            [6, 64],
            [6, 65],
            [0, 65],
          ]),
          // The little wheel that turns the wick up.
          moved(bar(1, 0, 12, 0.3, 10), [6, 60.5, 0], turn([0, 0, 1], -Math.PI / 2)),
          moved(bar(4.2, 0, 1.6, 0.4, 18), [18, 60.5, 0], turn([0, 0, 1], -Math.PI / 2)),
        ),
        INK,
        linear('#c08a35'),
        0.32,
      )
      .add('wick', bar(2.4, 64, 71, 0.8, 12), LEATHER, [0.05, 0.035, 0.03], 1)
      .add(
        'flame',
        turned([
          [0, 0],
          [2.3, 2.2],
          [3.5, 6],
          [2.9, 11],
          [1.4, 17],
          [0, 23],
        ]),
        GLOW,
        [1, 0.72, 0.3],
        4,
      )
      .add('stick', bar(1.9, 0, 100, 0.3, 12), BARE, linear('#a8733f'), 0.8);
  }

  /** Cuts a figure from a board. The same name can be used again for another one. */
  cut(name: string, figure: Figure) {
    const discs = figure.holes.map(([x, y, r]) =>
      moved(bar(r / U, -2.7, 2.7, 0.2, 16), [x / U, y / U, 0], swing(UP, [0, 0, 1])),
    );
    this.shop.add(name, board(figure, 5, 1 / U), BARE, SAWN, 0.7);
    this.shop.add(name + ' eyes', both(...discs), INK, [0.02, 0.013, 0.01], 0.9);
  }

  /** The poles and the bar come out of the ground, `up` from 0 to 1. */
  frame(half: number, up: number): Item[] {
    if (up < 0.01) return [];
    const { shop } = this;
    const low = -(1 - up) * (BAR + 0.2);
    const wide = half / WIDE;
    const across = (u: number): V3 => world([u, BAR + low, 0]);
    return [
      ...[-1, 1].flatMap((side) =>
        shop.putLog('pole', pose(world([side * (half + 0.085), low - 0.02, 0]), turn(UP, side))),
      ),
      ...shop.putLog('bar', pose(across(-half - 0.17 * wide), lying)).map((item) => ({
        ...item,
        at: matrix(pose(across(-half - 0.17 * wide), lying), [1, wide, 1]),
      })),
      ...[-3, -2, -1, 0, 1, 2, 3].map((k) =>
        shop.put('tie', pose(across((k / 3) * (half - 0.02)), lying)),
      ),
    ];
  }
  /** The stump, the lamp and its flame. */
  light(up: number, burns: number, flicker: number): Item[] {
    if (up < 0.01) return [];
    const { shop } = this;
    const foot = world([0, -(1 - up) * 1.3, FAR]);
    const lamp = pose(along(foot, UP, STUMP), turn(UP, 0.9));
    const items = [
      ...shop.putLog('stump', pose(foot)),
      shop.put('lamp', lamp),
      shop.put('wick', lamp),
    ];
    if (burns > 0.02)
      items.push(
        shop.put('flame', pose(along(lamp.at, UP, WICK)), [
          burns * (1 - 0.08 * flicker),
          burns * (1 + 0.16 * flicker),
          burns * (1 - 0.08 * flicker),
        ]),
      );
    return items;
  }
  /** A stick from one place to another. */
  stick(from: V3, to: V3): Item {
    const way = sub(to, from);
    return this.shop.put('stick', pose(from, swing(UP, way)), [1, Math.hypot(...way) / U / 100, 1]);
  }
  /** A board in the light, with its face to the lamp. */
  board(name: string, at: Own): Item[] {
    const place = frame(world(at), U, ALONG, UP, mul(TO_LAMP, -1));
    return [this.shop.put(name, place), this.shop.put(name + ' eyes', place)];
  }
}
/** Where the middle of the flame is. */
export const FIRE: Own = [0, HIGH, FAR];
