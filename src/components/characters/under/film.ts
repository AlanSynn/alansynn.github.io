// The same clearing, with the ground cut open in front. Two wheels run in the slot of a board. The lower one lifts the
// paw or the nose of whoever performs, and the upper one belongs to whoever listens.
import { Film } from '../stage/film';
import { mix, type V3 } from '../stage/math';
import type { Painter, Picture } from '../stage/paint';
import {
  BRASS,
  METAL,
  MOSS,
  PERSIMMON,
  SOIL,
  STEEL,
  frame,
  type Item,
  type Solid,
} from '../stage/wood';
import { bend, egg, ring, tube } from '../table/shapes';
import { hub } from '../table/bori';
import { MM, Plank, TOP, Track, WHEEL, axles, cut } from '../meeting/board';
import { Dust, ONE, face, join, sheet } from '../meeting/made';
import type { Cast } from '../meeting/perform';
import type { Meeting } from '../meeting/tape';

/** Where the ground is cut, and where the board lies under it. */
export const FRONT = 0.66;
const BED: V3 = [0, -1.9, FRONT + 0.005];
const FACE = 9 * MM + 0.012;

export class UnderFilm extends Film {
  readonly track: Track;
  /** How far the board has been pushed to the left, and where the wheels stand, both in millimetres. */
  shift = 0;
  now = 0;
  /** What can be seen of the clearing, from left to right. */
  window: [number, number] = [-5, 5];
  /** Where the wires go up into the ground. */
  wires: [number, number] = [0.92, -1.75];
  /** The board turns over from 0 to 1, and shows its other side. */
  turned = 0;
  readonly dust = new Dust();
  cutting = false;

  private readonly plank: Plank;
  private readonly wheel: Solid;
  private readonly guide: Solid;
  private readonly soil: Solid;
  private readonly rods: [Solid, Solid];

  constructor(
    readonly brush: Painter,
    cast: Cast,
    first: Meeting,
  ) {
    super(brush, cast);
    this.track = new Track(cut(first));
    this.plank = new Plank(brush);
    this.wheel = brush.solid(hub(WHEEL));
    this.guide = brush.solid(ring(egg(13, 13, 2, 0, 40), 16, 0.36, 0.8));
    const [low, high] = [BED[1] - 0.03, BED[1] + TOP * MM + 0.03];
    const back = FRONT - 0.42;
    this.soil = brush.solid(
      join(
        sheet([-9, high], [9, 0], FRONT),
        sheet([-9, -5], [9, low], FRONT),
        sheet([-9, low], [9, high], back),
        face(
          [
            [-9, high, FRONT],
            [9, high, FRONT],
            [9, high, back],
            [-9, high, back],
          ],
          [0, -1, 0],
        ),
        face(
          [
            [-9, low, FRONT],
            [9, low, FRONT],
            [9, low, back],
            [-9, low, back],
          ],
          [0, 1, 0],
        ),
      ),
    );
    const wire = this.path([0, 0], 100);
    this.rods = [brush.solid(wire), brush.solid(wire)];
  }

  /** A wire from the middle of a wheel to the side and up, bent twice. */
  private path([x, y]: [number, number], aside: number) {
    const top = (-0.13 - BED[1]) / MM;
    return tube(
      bend(
        [
          [x, y, 0],
          [x, y, 17],
          [aside, y, 17],
          [aside, Math.max(y + 12, top), 17],
        ],
        6,
      ),
      1.9,
      12,
    );
  }

  /** Where a spot of the board is in the clearing: millimetres from the middle, and above the bottom of the board. */
  onBoard(x: number, y: number, front = true): V3 {
    return [x * MM + BED[0], y * MM + BED[1], BED[2] + (front ? FACE : 0)];
  }
  get wheels() {
    return axles(this.track, this.shift + this.now);
  }

  /** The same light that hangs between the two of them, between the two wheels. */
  protected override lights() {
    if (this.turned) return [];
    const { low, high } = this.wheels;
    const [x, y, z] = this.onBoard(this.now, mix(low, high, 0.5), false);
    const size = 0.05 + 0.035 * Math.min(2.4, this.quiet);
    return [
      ...[x, y, z + 0.05, size, 1, 0.72, 0.3, 0.8 * this.glow],
      ...[x, y, z + 0.05, 0.02, 1, 0.94, 0.76, 1.1 * this.glow],
    ];
  }

  /** Nobody steps closer here, or the board would slip away under the hand. */
  protected override act(seconds: number, idle: boolean, there: boolean) {
    super.act(seconds, idle, there);
    this.push = 0;
  }

  protected override props(): Partial<Picture> {
    const { brush, wheels, who, turned } = this;
    const [left, right] = this.window;
    const angle = turned * Math.PI,
      [c, s] = [Math.cos(angle), Math.sin(angle)],
      half = (TOP / 2) * MM;
    const plank = this.plank.lay(this.track, this.shift, left / MM - 20, right / MM + 20, BED);
    if (turned)
      plank.at = frame(
        [BED[0], BED[1] + half - c * half, BED[2] - s * half + s * 0.02],
        MM,
        [1, 0, 0],
        [0, c, s],
        [0, -s, c],
      );
    const items: Item[] = [
      { solid: this.soil, at: ONE, made: SOIL, tint: [1, 1, 1], where: 1 },
      plank,
      ...this.dust.item(brush, 1),
    ];
    const [far, near] =
      who === 'bori' ? [this.wires[0], this.wires[1]] : [this.wires[1], this.wires[0]];
    if (!turned)
      for (const [i, [y, aside, way]] of (
        [
          [wheels.low, far, 1],
          [wheels.high, near, -1],
        ] as const
      ).entries()) {
        const at = this.onBoard(this.now, y, false);
        const roll = ((this.shift + this.now) / WHEEL) * -way;
        items.push({
          solid: this.wheel,
          at: frame(
            at,
            MM,
            [Math.cos(roll), Math.sin(roll), 0],
            [-Math.sin(roll), Math.cos(roll), 0],
          ),
          made: METAL,
          tint: BRASS,
          gloss: 0.24,
          where: 1,
        });
        brush.recut(this.rods[i], this.path([this.now, y], (aside - BED[0]) / MM).data);
        items.push({
          solid: this.rods[i],
          at: frame(BED, MM),
          made: METAL,
          tint: STEEL,
          gloss: 0.3,
          where: 1,
        });
      }
    for (const x of this.wires)
      items.push({
        solid: this.guide,
        at: frame([x, -0.13, BED[2] + 17 * MM], MM, [1, 0, 0], [0, 0, -1], [0, 1, 0]),
        made: METAL,
        tint: BRASS,
        gloss: 0.3,
        where: 1,
      });
    const middle = this.onBoard(this.now, mix(wheels.low, wheels.high, 0.5), false);
    const colours: [V3, V3] = [PERSIMMON, MOSS];
    return {
      items,
      bands: who === 'bori' ? colours : [colours[1], colours[0]],
      ends: [-99, 99, -99, FRONT],
      lamp: [middle[0], middle[1], middle[2] + 0.03, turned ? 0 : 0.055 * this.glow],
    };
  }
}
