// The little ones: the same sculpture as Bori, half as big, in coats of their own and without a bag.
import { clamp, mix, type V3 } from '../stage/math';
import type { Actor, Coat, Painter } from '../stage/paint';
import { STRIDE, type Creature } from '../stage/sculpt';
import type { Dye } from '../yours/plush';
import type { Walker } from './walker';

/** Four coats: at the roots, at the tips. */
export const COATS = {
  snow: ['#b9a78c', '#fbf1de'],
  cocoa: ['#3f2013', '#8d5837'],
  dove: ['#57534f', '#aea79f'],
  honey: ['#9a6a1f', '#f0bd62'],
} satisfies Record<string, Dye>;

const rgb = (hex: string): V3 => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as V3;
/** How blue Bori's orange and Bori's cream are, at the roots and at the tips. That tells the two apart. */
const BLUE: [number, number][] = [
  [12, 160],
  [48, 222],
];

/** Bori's creature in another coat, with only so many of its hairs. Whatever was cream stays cream. */
export function little({ mesh, hair, things }: Creature, dye: Dye, hairs: number): Creature {
  const count = Math.min(hairs, hair.count);
  const data = hair.data.slice(0, count * STRIDE);
  const bytes = new Uint8Array(data);
  const inks = dye.map(rgb);
  const colour = (list: Uint8Array, at: number, [ink, [low, high]]: [V3, [number, number]]) => {
    const pale = clamp((list[at + 2] - low) / (high - low), 0, 1);
    const shade = 0.92 + 0.16 * ((at * 0.618034) % 1);
    for (let k = 0; k < 3; k++)
      list[at + k] = clamp(mix(ink[k] * shade, list[at + k], pale), 0, 255);
  };
  for (let i = 0; i < count; i++)
    [28, 32].forEach((o, k) => colour(bytes, i * STRIDE + o, [inks[k], BLUE[k]]));
  const tint = mesh.tint.slice();
  const skin = inks[0].map((v, k) => mix(v, inks[1][k], 0.4)) as V3;
  for (let i = 0; i < tint.length; i += 4) colour(tint, i, [skin, [26, 185]]);
  return {
    mesh: { ...mesh, tint },
    hair: { count, data },
    things: things.filter(({ finish }) => finish !== 'cloth' && finish !== 'gold'),
  };
}

/** Hair for a smaller body: fewer of them, and each a little wider. */
const FUZZ: Coat = {
  lift: 0.85,
  weight: 0.12,
  wave: 0.05,
  hold: 0.24,
  lock: 0.055,
  width: 0.0165,
  depth: 0.02,
  rows: 3,
};

/** Joins a walker to the picture. Call `dress` whenever it has moved. */
export class Dressed {
  readonly actor: Actor;
  constructor(
    readonly who: Walker,
    painter: Painter | null,
    creature: Creature | null,
  ) {
    this.actor = {
      body: painter && creature ? painter.add(creature, FUZZ) : 0,
      size: who.size,
      now: who.rig.now,
      late: who.rig.late,
      fright: 0,
      touches: new Float32Array(16).fill(-9),
      joy: 0,
      open: 1,
      balls: new Float32Array(24),
      glows: new Float32Array(18),
    };
  }
  dress() {
    const { who, actor } = this;
    actor.size = who.size;
    actor.fright = 0.5 * who.fear;
    [actor.joy, actor.open] = [who.joy / who.open, who.open];
  }
}
