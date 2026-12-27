// The wooden rabbit from the workbench, looking the other way, on a cart of its own.
//
// Everything is in the millimetres of the drawings, with x towards the giant. The board stands in front of the deck. A
// wheel runs on its edge, and a wire goes from the wheel up to the arm.
import type { V3 } from '../stage/math';
import type { Painter } from '../stage/paint';
import {
  BARE,
  BIRCH,
  BLACK,
  BRASS,
  CREAM,
  INK,
  LEATHER,
  METAL,
  STAINED,
  STEEL,
  linear,
  type Item,
  type Solid,
} from '../stage/wood';
import * as B from '../table/bori';
import { multiply, place, type Matrix } from '../table/render';
import { bend, egg, pillow, plank, rise, slab, tube, type Mesh } from '../table/shapes';

/** A millimetre of the wooden rabbit in the clearing. */
export const UNIT = 0.0048;
/** The top of the deck, the lowest point of the board, and its edge when the arm hangs down. */
export const DECK = 104,
  LOW = 42,
  EDGE = LOW + 16;
/** How far the rabbit is turned towards the giant. */
const TURN = 0.24;
const BACK = -16; // the middle of its body, behind the front of the deck
/** From the shoulder to the tip of the paw, and where the wire takes hold of the arm. */
const ARM = 64,
  HOLD = 17;
export const FRONT = 18; // the middle of the board
export const ROLL = 27, // the wheels of the cart
  RIDE = 8; // the wheel on the board
export const DOWN = B.arm(0);

const [c, s] = [Math.cos(TURN), Math.sin(TURN)];
/** From the rabbit's own millimetres, as on the drawings, to those of the cart. */
const stand = new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, DECK - B.SHELF, BACK, 1]);
const on = ([x, y, z]: V3): V3 => [c * x + s * z, y + DECK - B.SHELF, BACK - s * x + c * z];

/** Where the tip of the paw is on the cart, with the arm at this angle. */
export const paw = (angle: number, far = ARM): V3 =>
  on([B.SHOULDER[0] + far * Math.cos(angle), B.SHOULDER[1] + far * Math.sin(angle), 28]);
/** The angle that brings the tip to this height. */
export const reach = (y: number) => {
  const up = (y - (B.SHOULDER[1] + DECK - B.SHELF)) / ARM;
  return Math.asin(Math.min(0.94, Math.max(Math.sin(LEAST), up)));
};
/** The lowest the arm can hang before the wheel reaches the bottom of the board. */
export const LEAST = B.arm(-9);
/** Where the wire meets the arm. It only goes up and down. */
const hold = (angle: number): V3 =>
  on([B.SHOULDER[0] + HOLD, B.SHOULDER[1] + HOLD * Math.tan(angle), 28 + 9]);
export const WHEEL_AT = hold(0)[0];

export interface Stance {
  /** The angles of the arm, the head, the bent ear, the bag and the whole body. */
  arm: number;
  head: number;
  ear: number;
  flop: number;
  bag: number;
  lean: number;
  /** How far the cart has rolled, in millimetres, and how high the wheel on the board is. */
  rolled: number;
  ride: number;
  spun: number;
}

export class Rabbit {
  private readonly things: Record<string, Omit<Item, 'at'>> = {};
  private readonly head;
  private readonly wire: Solid;

  constructor(private readonly brush: Painter) {
    const add = (name: string, mesh: Mesh, made: number, tint: V3, gloss: number) =>
      (this.things[name] = { solid: brush.solid(mesh), made, tint, gloss });
    const shapes = B.pieces(B.BORI);
    this.head = shapes.head;
    for (const [name, { outline, thick, flat, pale }] of Object.entries(shapes)) {
      const mesh = pillow(outline, thick, flat);
      if (name === 'bag') add(name, mesh, LEATHER, [0.03, 0.1, 0.62], 0.51);
      else if (name === 'flap') add(name, mesh, LEATHER, [0.034, 0.115, 0.68], 0.51);
      else if (pale) add(name, mesh, BARE, CREAM, 0.5);
      else add(name, mesh, STAINED, linear(B.BORI.tint), 0.42);
    }
    add('strap', B.strap(shapes), LEATHER, [0.03, 0.1, 0.62], 0.5);
    add('eye', B.eye(), INK, BLACK, 0.16);
    add('mouth', B.mouth(), INK, BLACK, 0.4);
    add('pin', B.pin(), METAL, BRASS, 0.24);
    add('snap', B.snap(), METAL, BRASS, 0.2);
    add('loop', B.loop(), METAL, BRASS, 0.25);
    add('ride', B.hub(RIDE), METAL, BRASS, 0.25);
    add('roll', B.hub(ROLL), METAL, BRASS, 0.27);
    add('deck', plank([-80, 80], [DECK - 16, DECK], [-64, 11], 1.6), BARE, BIRCH, 0.55);
    add('rail', plank([-64, 64], [ROLL + 6, DECK - 16], [-42, -14], 1.4), BARE, BIRCH, 0.6);
    add('axle', tube([[0, 0, -60], [0, 0, 6]] as V3[], 3, 12), METAL, STEEL, 0.3); // prettier-ignore
    add('staple', slab(egg(9, 9, 4), 15, 1), METAL, BRASS, 0.3);
    this.wire = brush.solid(this.wirePath(EDGE + RIDE, DOWN));
  }

  /** From the wheel on the board, up in front of it, to the arm. */
  private wirePath(y: number, angle: number) {
    const [x, top, z] = hold(angle);
    return tube(
      bend(
        [
          [x, y, FRONT],
          [x, y, FRONT + 11],
          [x, y + 15, FRONT + 11],
          [x, Math.max(y + 24, top - 8), z + 3],
          [x, Math.max(y + 30, top), z],
        ],
        5,
      ),
      1.8,
      12,
    );
  }

  /** Everything as it stands now. `cart` carries millimetres into the clearing. */
  items(cart: Matrix, { arm, head, ear, flop, bag, lean, rolled, ride, spun }: Stance): Item[] {
    const items: Item[] = [];
    const put = (name: string, at: Matrix) => {
      items.push({ ...this.things[name], at });
      return at;
    };
    const on = (at: Matrix, ...p: Parameters<typeof place>) => multiply(at, place(...p));
    put('deck', cart);
    put('rail', cart);
    for (const x of [-52, 52]) {
      put('axle', on(cart, x, ROLL));
      for (const z of [-54, 2]) put('roll', on(cart, x, ROLL, z, -rolled / ROLL));
    }
    for (const x of [-70, 74]) put('staple', on(cart, x, LOW + 6, FRONT));

    const root = on(on(multiply(cart, stand), 0, B.SHELF, 0, lean), 0, -B.SHELF);
    put('body', on(root, 0, B.MIDDLE));
    put('strap', on(root, 0, B.MIDDLE));
    for (const s of [-1, 1]) put('foot', on(root, s * 22, B.SHELF + 10.5, 10));
    const skull = put('head', on(root, B.NECK[0], B.NECK[1], 4, head));
    const { outline, thick, flat } = this.head;
    const face = (x: number, y: number) => rise(outline, thick, flat, x, y);
    const [hx, hy] = B.HEAD;
    put('muzzle', on(skull, hx, hy - 15, face(hx, hy - 15) - 4.2));
    put('mouth', on(skull, hx, hy - 13.5, face(hx, hy - 15) + 3.1));
    for (const [x, y] of B.eyes(B.BORI)) put('eye', on(skull, x, y, face(x, y) - 0.6));
    put('inner', on(put('ear', on(skull, B.EAR[0], B.EAR[1], -13, ear)), 0, 0, 4.6));
    const stem = put('stem', on(skull, B.FLOP[0], B.FLOP[1], -13, -0.46));
    put('tip', on(stem, 0, B.fold(B.BORI), 7, flop + 0.46 - head - lean));
    put('pin', on(stem, 0, B.fold(B.BORI), 13));
    const up = put('arm', on(root, B.SHOULDER[0], B.SHOULDER[1], 28, arm));
    put('paw', on(up, 0, 0, 0.6));
    put('pin', on(up, 0, 0, 7));
    const rest = put('rest', on(root, B.OTHER[0], B.OTHER[1], 21, -1.02));
    put('mitten', on(rest, 0, 0, 0.6));
    put('pin', on(rest, 0, 0, 7));
    const hung = put('bag', on(root, 34, B.SHELF + 37, 14, bag));
    put('loop', on(hung, -2, -2, 1));
    put('flap', on(hung, 0, 0, 4.2));
    put('snap', on(hung, 1, -20.5, 7));

    put('ride', on(cart, WHEEL_AT, ride, FRONT, spun));
    this.brush.recut(this.wire, this.wirePath(ride, arm).data);
    items.push({ solid: this.wire, at: cart, made: METAL, tint: STEEL, gloss: 0.3 });
    return items;
  }
}
