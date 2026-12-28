// The line glows a little while it is drawn. At dusk fireflies come out of the wood and sit down on it.
import { ease, mix, type V3 } from '../stage/math';
import type { Line, Place } from './line';

/** How long one of them flies, and how long it takes until all of them have settled. */
const FLIGHT = 1.4,
  ALL = 1.9;
/** They hang on to the tips of the grass. */
const HIGH = 0.1;
/** How many places have one, and how many of those cannot sit still. */
const SOME = 0.42,
  RESTLESS = 0.07;
/** Those that never sit down anywhere. */
const WILD = 16;

const GOLD: V3 = [1, 0.82, 0.38],
  GREEN: V3 = [0.82, 0.96, 0.4],
  GRASS: V3 = [0.5, 0.62, 0.16];

type Put = (x: number, y: number, z: number, size: number, colour: V3, bright: number) => void;

export class Fireflies {
  /** The middle of all of them, for the light they throw. */
  middle: V3 = [0.3, 0, 0.5];
  private came = -9;
  private left: { places: Place[]; t: number } | null = null;

  come(now: number) {
    this.came = now;
  }
  /** Everyone has found a place. */
  settle() {
    this.came = -9;
  }
  leave({ places }: Line, now: number) {
    if (places.length) this.left = { places, t: now };
  }

  /** Eight numbers each: a place and a size, a colour and how bright it is. */
  lights(line: Line, now: number, dark: number, still: boolean): number[] {
    const { places } = line;
    const out: number[] = [];
    const clock = still ? 0 : now;
    const put: Put = (x, y, z, size, colour, bright) => {
      out.push(x, y, z, size, ...colour, bright);
    };
    const many = places.length;
    const middle: V3 = [0, 0, 0];
    const since = now - this.came;
    places.forEach(({ at, small, born, luck }, i) => {
      const [x, z] = at;
      const share = line.share(at);
      middle[0] += x / many;
      middle[2] += z / many;
      const fresh = Math.max(0, 1 - (now - born) / 0.5);
      // Each one comes from somewhere between the trees.
      const t = dark > 0.02 && born < this.came ? (since - (i / many) * ALL - luck) / FLIGHT : 1;
      const k = ease(0, 1, t);
      // The grass that lies flat shines all along the line, and that holds the picture together.
      put(x, HIGH, z, 0.088, GOLD, (mix(0.3, mix(0.13, 0.25, k), dark) + 0.5 * fresh) * share);
      if (i % 2 === 0) put(small[0], HIGH, small[1], 0.014, GOLD, mix(0.85, 0.55, dark));
      const one = luck / SOME;
      if (one > 1) return;
      const [u, v] = [Math.cos(one * 40), Math.sin(one * 40)];
      const far = (1 - k) * (1.4 + one);
      const swing = 0.16 * Math.sin(t * 7 + one * 30) * (1 - k);
      const hover = one < RESTLESS / SOME ? 0.5 + 0.5 * Math.sin(clock * 0.6 + one * 900) : 0;
      const [fx, fy, fz] = [
        x + u * (far + 0.012 + 0.07 * hover) + v * swing,
        HIGH + (1 - k) * (0.5 + 1.1 * one) + 0.2 * hover,
        z + v * (far + 0.012 + 0.07 * hover) - u * swing,
      ];
      // They glow up and fade again, each in its own time.
      const beat = 0.5 + 0.5 * Math.sin(clock * (0.9 + 1.1 * one) + one * 700);
      const shine = (mix(0.4, 1, beat) * mix(0.4, 1, k) + fresh) * Math.sqrt(share);
      const big = 0.7 + 0.6 * Math.abs(Math.sin(one * 311));
      put(fx, fy, fz, mix(0.027, 0.04, dark) * big, one < 0.3 ? GREEN : GOLD, mix(0.75, 1.35, dark) * shine); // prettier-ignore
      if (dark > 0.05)
        put(fx, HIGH, fz, 0.3 * big, GRASS, 0.15 * dark * k * share * mix(0.6, 1, beat));
    });
    if (many) this.middle = middle;
    if (dark > 0.05) this.wander(put, clock, dark);
    if (still) this.left = null;
    else this.part(put, now);
    return out;
  }

  /** Those that never had a place on the line. */
  private wander(put: Put, clock: number, dark: number) {
    for (let i = 0; i < WILD; i++) {
      const [a, b] = [i * 2.4, clock * 0.13 + i];
      put(
        0.5 + 2.6 * Math.sin(a) + 0.4 * Math.sin(b * 1.7),
        0.35 + 0.25 * Math.sin(b * 2.3),
        0.3 + 1.9 * Math.cos(a * 1.3) + 0.4 * Math.cos(b),
        0.034,
        i % 3 ? GOLD : GREEN,
        dark * Math.max(0, Math.sin(clock * 0.7 + i * 1.7)) ** 2,
      );
    }
  }
  /** Those that have just lost it. */
  private part(put: Put, now: number) {
    const { left } = this;
    if (!left) return;
    const t = (now - left.t) / 1.8;
    if (t >= 1) this.left = null;
    else
      left.places.forEach(({ at, luck }) => {
        if (luck > SOME) return;
        const away = t * (0.4 + 2 * luck);
        const [x, z] = [at[0] + Math.cos(luck * 95) * away, at[1] + Math.sin(luck * 95) * away];
        put(x, HIGH + t * t * (1 + 2 * luck), z, 0.034, GOLD, (1 - t) * 1.1);
      });
  }
}
