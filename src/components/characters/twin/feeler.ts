// A whisker of brass wire. One end hangs in front of the paw, where the nose of somebody else comes first. The other end
// is a hook under a peg on the board. As long as nobody touches the wire, the board can not go on.
//
// Millimetres of the cart again, with x towards the giant.
import type { V3 } from '../stage/math';
import type { Painter } from '../stage/paint';
import { BRASS, METAL, type Item, type Solid } from '../stage/wood';
import { pin } from '../table/bori';
import { multiply, place, type Matrix } from '../table/render';
import { egg, pillow, tube } from '../table/shapes';
import { FRONT, LOW, WHEEL_AT } from './rabbit';

/** It turns on a clip at the front of the cart. */
export const CLIP: V3 = [74, LOW + 12, FRONT + 10];
/** The peg stops here, on its way with the board. */
export const PEG: V3 = [WHEEL_AT + 1, LOW + 24, FRONT + 6];

export class Feeler {
  private readonly wire: Solid;
  private readonly ball: Solid;
  private readonly peg: Solid;
  private tip: V3 = [0, 0, 0];

  constructor(private readonly brush: Painter) {
    this.wire = brush.solid(this.path([140, 170, 0]));
    this.ball = brush.solid(pillow(egg(10, 10, 2, 0, 40), 10, 2));
    this.peg = brush.solid(pin());
  }
  /** From the hook, through the clip, out in front and up to the tip. */
  private path(tip: V3) {
    const [x, y, z] = CLIP;
    const points: V3[] = [
      [PEG[0] + 5, PEG[1] + 5, z - 1],
      [PEG[0] + 5, PEG[1] - 6, z - 1],
      [PEG[0] + 8, y - 1, z],
      [x, y, z],
    ];
    const [a, b, c]: V3[] = [
      [x + 26 + 0.5 * (tip[0] - x), y - 20, z],
      [tip[0] + 16, tip[1] - 62, (z + tip[2]) / 2],
      tip,
    ];
    for (let i = 1; i <= 16; i++) {
      const t = i / 16,
        u = 1 - t;
      points.push(
        [0, 1, 2].map(
          (k) => u ** 3 * CLIP[k] + 3 * u * u * t * a[k] + 3 * u * t * t * b[k] + t ** 3 * c[k],
        ) as V3,
      );
    }
    return tube(points, 1.7, 10);
  }

  /** `at` carries the wire into the clearing, and `bent` is how far somebody pushes it back. */
  items(at: Matrix, tip: V3, bent: number): Item[] {
    if (tip.some((v, i) => Math.abs(v - this.tip[i]) > 0.05)) {
      this.tip = tip;
      this.brush.recut(this.wire, this.path(tip).data);
    }
    const own = multiply(at, multiply(place(CLIP[0], CLIP[1], 0, bent), place(-CLIP[0], -CLIP[1])));
    const look = { made: METAL, tint: BRASS };
    return [
      { solid: this.wire, at: own, gloss: 0.22, ...look },
      { solid: this.ball, at: multiply(own, place(...tip)), gloss: 0.18, ...look },
      { solid: this.peg, at: multiply(own, place(...CLIP)), gloss: 0.24, ...look },
    ];
  }
  /** The peg on the board, `off` millimetres before the place where the hook waits for it. */
  stop(cart: Matrix, off: number): Item {
    const at = multiply(cart, place(PEG[0] - off, PEG[1], PEG[2]));
    return { solid: this.peg, at, made: METAL, tint: BRASS, gloss: 0.24 };
  }
}
