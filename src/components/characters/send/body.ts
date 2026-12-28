// How a walker looks: two plates with a belly between them, cranks, legs that push into each other, pebbles for feet, and
// a tuft of whoever sends it.
import {
  Spring3,
  add,
  along,
  clamp,
  cross,
  ease,
  mul,
  spin,
  sub,
  turn,
  unit,
  type V3,
} from '../stage/math';
import { BARE, BIRCH, BLACK, BRASS, CREAM, INK, METAL, STAINED, frame, linear, type Item, type Solid } from '../stage/wood'; // prettier-ignore
import { egg, slab } from '../table/shapes';
import {
  Shop,
  bar,
  both,
  matrix,
  moved,
  pose,
  skin,
  turned,
  within,
  type Shape,
} from '../after/shop';
import {
  BUILDS,
  CRANK,
  MM,
  SHAFT,
  SIDE,
  SIZE,
  SPLAY,
  lean,
  swing,
  type Build,
  type Machine,
} from './machine';

const ONE = frame([0, 0, 0], 1);
const LYING = turn([0, 0, 1], -Math.PI / 2);
const STONE: V3 = [0.2, 0.21, 0.2];
/** The upper half of a leg: how far it reaches above and below the crank. */
const [ABOVE, BELOW] = [9, 46];

const ball = (r: number, flat = 1): Shape =>
  skin(
    (u, v) => {
      const [a, b] = [u * 2 * Math.PI, (v - 0.5) * Math.PI];
      return [r * Math.cos(b) * Math.cos(a), r * flat * Math.sin(b), r * Math.cos(b) * Math.sin(a)];
    },
    28,
    14,
  );

/** Everything the walkers are put together from. All of them share it. */
export function stock(shop: Shop) {
  for (const [build, far] of Object.entries(BUILDS)) {
    const plate = slab(egg(2 * far + 34, 34, 3.4), 5, 1.2);
    shop.add('plates ' + build, both(moved(plate, [0, 1, 23]), moved(plate, [0, 1, -23])), BARE, BIRCH, 0.55); // prettier-ignore
    const r = 23;
    const round = Array.from({ length: 9 }, (_, i) => (i / 8) * (Math.PI / 2));
    const belly = turned([
      ...round.map((a): [number, number] => [r * Math.sin(a), -far - 4 - r * Math.cos(a)]),
      ...round.map((a): [number, number] => [r * Math.cos(a), far + 4 + r * Math.sin(a)]),
    ]);
    const neck = moved(bar(7, 0, 34), [far - 2, 8, 0], turn([0, 0, 1], -0.62));
    const head = moved(ball(20, 0.94), [far + 22, 36, 0]);
    shop.add('body ' + build, both(moved(belly, [0, 9, 0], LYING), neck, head), STAINED, BIRCH, 0.42); // prettier-ignore
    const muzzle = moved(ball(10.5, 0.8), [far + 37, 30, 0]);
    const tail = moved(ball(9), [-far - 27, 16, 0]);
    shop.add('pale ' + build, both(muzzle, tail), BARE, CREAM, 0.55);
    const eye = (z: number) => moved(ball(3.4), [far + 37, 42, z]);
    const nose = moved(ball(3.6, 0.75), [far + 46.5, 32, 0]);
    shop.add('eyes ' + build, both(eye(8.5), eye(-8.5), nose), INK, BLACK, 0.16);
  }
  const face = turn([1, 0, 0], Math.PI / 2);
  const disc = moved(bar(12.5, -2, 2, 0.8, 32), [0, 0, 0], face);
  const pin = moved(bar(2.6, -10, 10, 0.8, 12), [CRANK, 0, 0], face);
  shop.add('disc', both(disc, pin), METAL, BRASS, 0.27);
  const slat = slab(egg(11, ABOVE + BELOW, 7), 4.4, 0.7);
  shop.add('slat', moved(slat, [0, (ABOVE - BELOW) / 2, 0]), BARE, CREAM, 0.6);
  // The groove that slides over the pin.
  shop.add('groove', moved(slab(egg(4.2, 27, 4), 4.7, 0.2), [0, -24, 0]), INK, BLACK, 0.7);
  shop.add('stick', bar(3.5, -100, 0, 0.6, 14), BARE, BIRCH, 0.6);
  shop.add('pebble', ball(9.5, 0.72), INK, STONE, 0.5);
}

const BLADES = 46,
  RINGS = 5;
/** A lock of hair, tied to the head. */
class Tuft {
  private readonly tip = new Spring3([0, 0, 0], 13, 0.22);
  private readonly data = new Float32Array(BLADES * RINGS * 2 * 6);
  private solid: Solid | null = null;
  private fresh = true;
  constructor(private readonly shop: Shop) {}
  item(root: V3, up: V3, size: number, tint: V3, seconds: number): Item {
    const rest = along(root, up, 0.16 * size);
    if (this.fresh) this.tip.shift(rest);
    this.fresh = false;
    const sway = sub(this.tip.step(rest, Math.min(seconds, 0.05)), rest);
    for (let i = 0; i < BLADES; i++) {
      const [a, b] = [i * 2.399, Math.sqrt((i + 0.5) / BLADES)];
      const out: V3 = [Math.cos(a) * b, 0, Math.sin(a) * b];
      const high = (0.14 + 0.07 * ((i * 0.618) % 1)) * size;
      const side = unit(cross(out, [0.1, 1, 0]));
      const n = unit(add(out, mul(up, 0.7)));
      for (let k = 0; k < RINGS; k++) {
        const t = k / (RINGS - 1);
        // It goes up like a fountain and falls over.
        let p = along(
          along(root, out, (0.02 + 0.13 * t * t) * size),
          up,
          high * t * (1 - 0.35 * t),
        );
        p = add(p, [0, -0.1 * size * b * t * t * t, 0]);
        p = along(p, sway, t * t * 0.9);
        const wide = 0.0075 * size * (1 - t) ** 0.6;
        for (const s of [-1, 1])
          this.data.set(
            [...along(p, side, s * wide), ...n],
            (i * RINGS * 2 + k * 2 + (s + 1) / 2) * 6,
          );
      }
    }
    if (this.solid) this.shop.brush.recut(this.solid, this.data);
    else
      this.solid = this.shop.brush.solid({
        data: this.data,
        index: Array.from({ length: BLADES }, (_, i) =>
          Array.from({ length: RINGS - 1 }, (_, k) => {
            const p = (i * RINGS + k) * 2;
            return [p, p + 1, p + 2, p + 1, p + 3, p + 2];
          }).flat(),
        ).flat(),
      });
    return { solid: this.solid, at: ONE, made: INK, tint, gloss: 0.85 };
  }
}

export interface Look {
  /** The stain of its body, and the hair of whoever sends it. */
  stain: V3;
  hair: V3;
}
export const HAIR_OF_MO = linear('#6fa678');

/** One walker to look at. */
export class Body {
  /** From 0 to 1: how much of it has come out of the bag. */
  here = 0;
  wanted = true;
  private readonly tuft: Tuft;
  private readonly far: number;
  constructor(
    private readonly shop: Shop,
    readonly machine: Machine,
    private readonly build: Build,
    private readonly look: Look,
  ) {
    this.tuft = new Tuft(shop);
    this.far = BUILDS[build];
  }
  grow(seconds: number, out = this.wanted) {
    this.here = clamp(this.here + (out ? 2.4 : -2.4) * seconds, 0, 1);
  }
  items(seconds: number): Item[] {
    const { shop, machine, build, look, far, here } = this;
    if (!here) return [];
    const size = ease(0, 1, here);
    const at = matrix(machine.pose, undefined, MM * size);
    const place = (p: V3) => add(machine.at, spin(machine.turn, mul(p, MM * size)));
    const items = [
      shop.put('plates ' + build, at),
      shop.put('body ' + build, at, undefined, { tint: look.stain }),
      shop.put('pale ' + build, at),
      shop.put('eyes ' + build, at),
      this.tuft.item(place([far + 20, 53, 0]), machine.up, SIZE * size, look.hair, seconds),
    ];
    for (const leg of machine.legs) {
      const { x, side, ahead, long } = leg;
      const { x: a, y: b, u, v } = swing(leg, machine.angle);
      const own = lean(leg, a, b);
      const up = unit(sub(own, lean(leg, a + u, b + v)));
      const out: V3 = [0, Math.sin(SPLAY), side * Math.cos(SPLAY)];
      const [top, front] = [spin(machine.turn, up), spin(machine.turn, out)];
      const put = (name: string, p: V3, tall = 1) => {
        const m = frame(place(p), MM * size, cross(top, front), top, front);
        for (let k = 4; k < 7; k++) m[k] *= tall;
        items.push(shop.put(name, m));
      };
      const hung = along(own, out, 5);
      const disc = pose(place([x, SHAFT, side * (SIDE - 4.5)]), machine.turn);
      const turned_ = within(disc, [0, 0, 0], turn([0, 0, 1], machine.angle + ahead));
      items.push(shop.put('disc', matrix(turned_, undefined, MM * size)));
      put('slat', hung);
      put('groove', hung);
      // The lower half comes out of the upper one.
      put('stick', along(hung, up, -30), Math.max(0.1, (long - 30) / 100));
      put('pebble', along(hung, up, -long));
    }
    return items;
  }
}
