// The little ones in front of the sheet. They were not there when Bori met Mo, and they take a giant the way everybody in
// this forest does: with a fright when it comes too fast, and with a step closer when it waits.
import { Walker } from '../after/walker';
import { clamp, ease, mix, sub, type V3 } from '../stage/math';
import { Nerve, type Body } from '../stage/nerve';
import type { Stick } from './cloth';
import { FAR, own, world, type Own } from './place';

/** How far away a shadow feels while the wood is right at the sheet. Three times as big feels three times as close. */
const NEAR = 2.2;
/** From farther away than this, nobody feels that a wait is meant for them. All nerves are like that. */
export const MEANT = 1.05;
/** What the figure in the light feels like for those who only see its shadow. */
export class Felt {
  gap = NEAR;
  closing = 0;
  moving = 0;
  /** For how many seconds something big has not moved. */
  quiet = 0;
  private was: Own | null = null;
  /** The next figure is somebody else, and did not jump there. */
  forget() {
    this.was = null;
  }
  /** `hand` is how much of a speed belongs to the hand itself. On a small picture it crosses more of the clearing. */
  step(seconds: number, at: Own, hand: number) {
    const dt = Math.max(seconds, 1e-3) / hand;
    const speed = (this.was ?? at).map((v, i) => (at[i] - v) / dt);
    const k = 1 - Math.exp(-seconds * 11);
    this.was = [...at];
    this.gap = NEAR * (1 - at[2] / FAR);
    this.closing += ((NEAR / FAR) * speed[2] - this.closing) * k;
    this.moving += (Math.hypot(...speed) - this.moving) * k;
    this.quiet = this.moving < 0.16 && this.gap < MEANT ? this.quiet + seconds : 0;
  }
}

export interface Seat {
  /** Where it sits, where it goes to see better, and where it stands when it has dared to come. */
  at: Own;
  peek: Own;
  close: Own;
}
/** How the smallest one gets at the shadow: a place on its edge, where to stand for it, and where the body turns to. */
export interface Reach {
  at: Own;
  stand: Own;
  face: Own;
}
/** Behind Mo, where they come from and where they go again. */
export const HIDDEN: Seat[] = [0, 1, 2].map((i) => {
  const at = own([-0.9 - 0.25 * i, 0, -1.3 - 0.15 * i]);
  return { at, peek: at, close: at };
});
/** The places for the three of them: `inside` for the picture with the lamp, and otherwise for the one from the seats. */
export function seats(half: number, inside: boolean): Seat[] {
  const wide = half > 1;
  const list: [number, number][][] = inside
    ? [
        [
          [half - 0.08, -0.62],
          [half + 0.3, -0.08],
          [-0.5, 0.18],
        ],
        [
          [half + (wide ? 0.3 : 0.2), -0.74],
          [half + 0.42, -0.4],
          [half + 0.42, 0.1],
        ],
        [
          [half - 0.36, -0.98],
          [half + 0.04, -0.62],
          [half + 0.62, -0.3],
        ],
      ]
    : ([[0.6, -0.85], wide ? [0.02, -1.6] : [0.3, -1.6], wide ? [1.2, -1.6] : [0.95, -1.6]].map(
        ([u, w]) => [
          [u, w],
          [u, w + 0.16],
          [u, w + 0.16],
        ],
      ) as [number, number][][]);
  return list.map((three) => {
    const [at, peek, close] = three.map(([u, w]): Own => [u, 0, w]);
    return { at, peek, close };
  });
}

export interface Show {
  felt: Felt;
  /** Where the face of the shadow is. */
  look: V3;
  /** From 0 to 1: how glad and how frightened whatever happens on the sheet makes everybody. */
  joy: number;
  fear: number;
  audience: V3;
  idle: boolean;
  /** Half the width of the sheet. Nobody can walk through it. */
  half: number;
}

export class Kid extends Walker {
  readonly nerve: Nerve;
  /** How firmly its paw rests on the cloth, from 0 to 1. */
  press = 0;
  /** How long it had to wait before it came. */
  waited = 0;
  private soon = 0;

  constructor(size: number, body: Body) {
    super(0, 0, size);
    this.nerve = new Nerve(body);
  }
  get met() {
    return this.nerve.state === 'meeting';
  }
  appear([x, , z]: V3) {
    this.put(x, z);
    this.nerve.reset();
  }

  /** Only the smallest one ever gets a `reach`, and only while there is a shadow low enough for it. */
  watch(seconds: number, { at, peek, close }: Seat, reach: Reach | null, show: Show) {
    const { nerve, size } = this;
    const { felt, look, idle } = show;
    const { state, courage, came } = nerve;
    const near = state === 'coming' || state === 'meeting';
    const [stand, touch] = reach ? [reach.stand, world(reach.at)] : [close, null];
    // On its way, what counts is the real way.
    const left = Math.hypot(...(touch ? sub(touch, this.reach) : sub(world(stand), this.at)));
    const gap = near ? Math.max(0, left - 0.05) : felt.gap;
    nerve.step(seconds, gap, felt.closing, felt.moving, true, 1);
    const { t } = nerve;
    const startled = state === 'startled';
    if (state === 'waiting' && nerve.state === 'coming') this.waited = felt.quiet;

    if (startled && t < 0.05) this.leap(this.at[0], this.at[2], idle ? 0.03 : 0.16);
    // It hesitates once, half way.
    else if (near) Math.abs(came - 0.58) > 0.002 && this.go_(stand, show.half);
    else this.go_(state === 'waiting' && courage > 0.3 ? peek : at, show.half);
    this.soon -= seconds;
    if (show.joy > 0.6 && !idle && this.soon < 0) {
      this.leap(this.at[0], this.at[2], 0.1);
      this.soon = 0.5 + 1.1 * Math.random();
    }

    const fear = startled ? nerve.fear : Math.max(0.8 * nerve.fear, show.fear);
    const paw = near && left < 0.75 * size ? touch : null;
    this.press += ((paw && left < 0.12 ? 1 : 0) - this.press) * Math.min(1, seconds * 9);
    this.facing = near && reach ? world(reach.face) : look;
    this.step(
      seconds,
      {
        look,
        fear: startled ? fear * clamp(1.3 - t * 0.5, 0.4, 1) : fear,
        joy: Math.max(show.joy, this.met ? ease(0.15, 0.7, t) : 0),
        eager: startled ? 0 : 0.3 + 0.6 * courage,
        audience: show.audience,
      },
      paw,
      false,
      startled ? 1 - 0.45 * ease(0.9, 1.4, t) : clamp(fear * 1.5 - 0.3, 0, 1) * (1 - 0.6 * courage),
    );
  }
  /** Around the pole, if the sheet is in the way. */
  private go_(goal: Own, half: number) {
    const from = own(this.at);
    const corner: Own = [half + 0.34, 0, 0];
    const k = from[2] / (from[2] - goal[2] || 1);
    const through = k > 0 && k < 1 && Math.abs(mix(from[0], goal[0], k)) < half + 0.2;
    const there = Math.hypot(from[0] - corner[0], from[2]) < 0.04;
    const [x, , z] = world(through && !there ? corner : goal);
    // Whoever has a long way to go runs.
    const far = Math.hypot(x - this.at[0], z - this.at[2]) > 0.8;
    this.walk(x, z, far ? 0.12 : 0.07, far ? 0.55 : 0.34);
  }

  /** What it throws on the sheet when it stands in the light. */
  get dark(): Stick[] {
    if (own(this.at)[2] < 0.05) return [];
    const { size } = this;
    const [belly, head, ear, paw] = [this.belly, this.head, this.ear, this.reach].map(own);
    const ball = (at: Own, r: number): Stick => ({
      from: at,
      to: [at[0], at[1] + 0.01, at[2]],
      r: r * size,
    });
    return [
      ball(belly, 0.23),
      ball(head, 0.32),
      { from: head, to: ear, r: 0.065 * size },
      { from: belly, to: paw, r: 0.06 * size },
    ];
  }
}
