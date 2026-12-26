// The last few seconds of a hand, kept without anyone pressing record.
import { PATTERN } from './sock';
import type { Row } from './look';
import type { Hand } from './body';

const RATE = 20;
/** Only this much is ever remembered. */
export const LONGEST = 6;
/** How long the last pose is held before the hand slips out. */
const HOLD = 0.35;
// Range of each number inside a link: 9 bits across, 8 up, 4 for the mouth and 3 for the tilt.
const ACROSS = { from: -3, size: 6, steps: 511 };
const UP = { from: 0.2, size: 3.2, steps: 255 };

const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const pack = (v: number, { from, size, steps }: typeof UP) =>
  Math.round(clamp((v - from) / size, 0, 1) * steps);
const unpack = (v: number, { from, size, steps }: typeof UP) => from + (v / steps) * size;

export interface Limits {
  left: number;
  right: number;
  top: number;
  bottom: number;
}
type Point = [x: number, y: number, open: number, tilt: number];

export class Take {
  constructor(readonly points: Point[]) {}

  get seconds() {
    return (this.points.length - 1) / RATE;
  }

  /** Puts a hand where it was at this moment. */
  read(seconds: number, hand: Hand) {
    const { points } = this;
    const x = clamp(seconds * RATE, 0, points.length - 1);
    const i = Math.min(points.length - 2, Math.floor(x));
    const f = x - i;
    const at = (n: number) => points[clamp(n, 0, points.length - 1)];
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const smooth = (k: 0 | 1 | 3) => {
      const m0 = (c[k] - a[k]) / 2,
        m1 = (d[k] - b[k]) / 2;
      const f2 = f * f,
        f3 = f2 * f;
      return (
        b[k] * (2 * f3 - 3 * f2 + 1) +
        m0 * (f3 - 2 * f2 + f) +
        c[k] * (3 * f2 - 2 * f3) +
        m1 * (f3 - f2)
      );
    };
    hand.x = smooth(0);
    hand.y = smooth(1);
    hand.open = b[2] + (c[2] - b[2]) * f;
    hand.tilt = smooth(3);
  }

  /** Shrinks a performance made on a wide screen until it fits on a narrow one. */
  fit({ left, right, top, bottom }: Limits) {
    let across = 1,
      up = 1;
    for (const [x, y] of this.points) {
      if (x > right) across = Math.min(across, right / x);
      if (x < left) across = Math.min(across, left / x);
      if (y > top) up = Math.min(up, (top - bottom) / (y - bottom));
    }
    if (across === 1 && up === 1) return this;
    return new Take(
      this.points.map(([x, y, open, tilt]) => [x * across, bottom + (y - bottom) * up, open, tilt]),
    );
  }

  /** One row of knitting for each slice of time: wide where it moved fast, another yarn where it spoke. */
  rows(): Row[] {
    const count = PATTERN.to - PATTERN.from + 1;
    const steps = 6;
    const hand = { in: true, x: 0, y: 0, open: 0, tilt: 0 };
    const slices = Array.from({ length: count }, (_, row) => {
      let length = 0,
        open = 0,
        last: number[] | null = null;
      for (let k = 0; k <= steps; k++) {
        this.read(((row + k / steps) / count) * this.seconds, hand);
        if (last) length += Math.hypot(hand.x - last[0], hand.y - last[1]);
        last = [hand.x, hand.y];
        open = Math.max(open, hand.open);
      }
      return { speed: length / (this.seconds / count), speak: open > 0.45 };
    });
    // Width compares a row with the rest of its own performance, so a quiet one still has a rhythm.
    const fast = slices.map(({ speed }) => speed).sort((a, b) => a - b)[Math.floor(count * 0.9)];
    const full = Math.max(0.8, fast);
    return slices.map(({ speed, speak }) => ({
      wide: Math.max(speak ? 1 : 0, Math.min(3, Math.round(3.2 * Math.sqrt(speed / full) - 0.35))),
      speak,
    }));
  }

  /** Small enough to travel inside a link. */
  toString() {
    const bytes = new Uint8Array(this.points.length * 3);
    this.points.forEach(([x, y, open, tilt], i) => {
      const n =
        pack(x, ACROSS) * 32768 +
        (pack(y, UP) << 7) +
        (Math.round(clamp(open, 0, 1) * 15) << 3) +
        Math.round((clamp(tilt, -0.7, 0.7) / 0.7) * 3 + 3);
      bytes[i * 3] = n >> 16;
      bytes[i * 3 + 1] = (n >> 8) & 255;
      bytes[i * 3 + 2] = n & 255;
    });
    return btoa(String.fromCharCode(...bytes))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
  }

  /** Returns null for anything that is not a performance. */
  static parse(text: string) {
    let bytes: string;
    try {
      bytes = atob(text.replace(/-/g, '+').replace(/_/g, '/'));
    } catch {
      return null;
    }
    const count = bytes.length / 3;
    if (!Number.isInteger(count) || count < 3 || count > LONGEST * RATE + 9) return null;
    return new Take(
      Array.from({ length: count }, (_, i) => {
        const n =
          (bytes.charCodeAt(i * 3) << 16) +
          (bytes.charCodeAt(i * 3 + 1) << 8) +
          bytes.charCodeAt(i * 3 + 2);
        return [
          unpack(n >> 15, ACROSS),
          unpack((n >> 7) & 255, UP),
          ((n >> 3) & 15) / 15,
          (((n & 7) - 3) / 3) * 0.7,
        ];
      }),
    );
  }
}

/** Always listening while a hand is inside, always forgetting what is older than a few seconds. */
export class Memory {
  private times: number[] = [];
  private hands: Point[] = [];
  /** The last moment the hand did something. */
  private last = 0;
  moved = 0;

  clear() {
    this.times = [];
    this.hands = [];
    this.moved = 0;
  }
  add(now: number, { x, y, open, tilt }: Hand) {
    const before = this.hands[this.hands.length - 1];
    const step = before ? Math.hypot(x - before[0], y - before[1]) : 0;
    this.moved += step;
    if (
      !before ||
      step > 0.004 ||
      Math.abs(open - before[2]) > 0.02 ||
      Math.abs(tilt - before[3]) > 0.01
    )
      this.last = now;
    this.times.push(now);
    this.hands.push([x, y, open, tilt]);
    while (this.times[0] < now - LONGEST - 2) {
      this.times.shift();
      this.hands.shift();
    }
  }
  /** Everything since the hand went in, or its last few seconds, without the pause at the end. */
  take(leaveOut = 0) {
    if (this.times.length < 2) return null;
    const end = Math.max(
      this.times[0] + 0.15,
      Math.min(this.last + HOLD, this.times[this.times.length - 1]) - leaveOut,
    );
    const start = Math.max(this.times[0], end - LONGEST);
    const count = Math.max(3, Math.round((end - start) * RATE) + 1);
    const points: Point[] = [];
    for (let i = 0, k = 0; i < count; i++) {
      const t = start + i / RATE;
      while (k < this.times.length - 2 && this.times[k + 1] < t) k++;
      const f = clamp((t - this.times[k]) / (this.times[k + 1] - this.times[k] || 1), 0, 1);
      const a = this.hands[k],
        b = this.hands[k + 1];
      points.push([0, 1, 2, 3].map((n) => a[n] + (b[n] - a[n]) * f) as Point);
    }
    return new Take(points);
  }
}
