// The lantern: a small brass cage with a flame in it. It hangs on a thread that comes from somewhere above the picture.
import { Spring, add, clamp, mix, type V3 } from '../stage/math';
import type { Painter } from '../stage/paint';
import { BARE, BRASS, GLOW, METAL, frame, type Item, type Solid } from '../stage/wood';
import { join, tube, type Mesh } from '../table/shapes';
import { MM, lathe } from './insides';

/** How far above the flame the thread begins. */
const RING = 0.115;

export class Lamp {
  private readonly brass: Solid;
  private readonly glass: Solid;
  private readonly thread: Solid;
  /** How far above the place it shows the flame hangs. */
  hang = 0.235;
  /** How far it swings to the side. */
  private readonly swing = new Spring(0, 8.5, 0.16);
  private was = 0;
  private time = 0;

  constructor(painter: Painter) {
    const post = (a: number): Mesh => {
      const [x, z] = [Math.cos(a) * 6.6, Math.sin(a) * 6.6];
      return tube(
        [
          [x, -8, z],
          [x * 1.06, 0, z * 1.06],
          [x, 8.4, z],
        ],
        0.62,
        8,
      );
    };
    this.brass = painter.solid(
      join(
        lathe([
          [0, -11.4],
          [7.6, -11.4],
          [8.4, -10.6],
          [8.4, -9.4],
          [7.4, -8.4],
          [0, -8.4],
        ]),
        lathe([
          [8.6, 8],
          [9.4, 8.6],
          [7, 10.6],
          [3.6, 12.4],
          [3, 14],
          [1.4, 15],
          [0, 15],
        ]),
        ...[0.4, 1.97, 3.54, 5.11].map(post),
        tube(
          Array.from({ length: 15 }, (_, i): [number, number, number] => {
            const a = (i / 14) * Math.PI * 2;
            return [Math.sin(a) * 2.6, 17.2 - Math.cos(a) * 2.6, 0];
          }),
          0.6,
          7,
        ),
      ),
    );
    this.glass = painter.solid(
      lathe(
        Array.from({ length: 15 }, (_, i) => {
          const a = (i / 14) * Math.PI;
          return [3.7 * Math.sin(a) * (1 - 0.2 * (i / 14)), -5 * Math.cos(a) - 1];
        }),
        24,
      ),
    );
    // The thread gets thinner and is gone before it reaches anything.
    this.thread = painter.solid(
      lathe(
        [
          [0.0026, 0],
          [0.0001, 1],
        ],
        6,
      ),
    );
  }

  step(seconds: number, speed: V3, idle: boolean) {
    this.time += seconds;
    const push = clamp((speed[0] - this.was) / Math.max(seconds, 1e-3), -14, 14);
    this.was = speed[0];
    this.swing.step(idle ? 0 : -0.028 * push + 0.03 * Math.sin(this.time * 1.4), seconds);
  }
  private lean() {
    return clamp(this.swing.at, -0.6, 0.6);
  }
  /** Where the flame is while the lantern shows `place`. It hangs from its ring. */
  flame(place: V3): V3 {
    const a = this.lean();
    return add(place, [Math.sin(a) * RING * 1.6, this.hang + RING * (1 - Math.cos(a)), 0.02]);
  }

  items(place: V3, glow: number): Item[] {
    const a = this.lean();
    const [c, s] = [Math.cos(a), Math.sin(a)];
    const at = this.flame(place);
    const [right, up]: [V3, V3] = [
      [c, s, 0],
      [-s, c, 0],
    ];
    const ring = add(at, [-s * RING, c * RING, 0]);
    const cage = frame(at, MM, right, up);
    return [
      { solid: this.brass, at: cage, made: METAL, tint: BRASS, gloss: 0.3 },
      {
        solid: this.glass,
        at: cage,
        made: GLOW,
        tint: [1, 0.62, 0.22],
        gloss: mix(0.6, 3.4, glow),
      },
      {
        solid: this.thread,
        at: frame(ring, 1, [1, 0, 0], [-s * 0.4, 0.55, 0], [0, 0, 1]),
        made: BARE,
        tint: [0.8, 0.66, 0.46],
        gloss: 0.9,
      },
    ];
  }
}
