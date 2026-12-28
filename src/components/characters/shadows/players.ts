// Who acts on the sheet. The visitor's figure stands on the ground of the sheet and goes where the hand takes it. The
// giant comes from the left and takes it exactly as Mo took Bori: it has the same nerves.
import { Spring, Spring3, add, between, clamp, ease, mix, type V3 } from '../stage/math';
import { Nerve } from '../stage/nerve';
import type { Shade } from './cloth';
import {
  GIANT,
  HAND,
  distances,
  distance,
  faceOf,
  type Distances,
  type Dot,
  type Figure,
} from './cut';
import { FAR, FLOOR, HIGH, TOP, held, type Own } from './place';

/** Somebody who has been cut out: the outline, the picture of its shadow, and under which number the sheet knows it. */
export interface Cutout {
  figure: Figure;
  cut: Distances;
  layer: number;
}
/** Where the feet are on the sheet, and how much bigger than the wood the shadow is. */
export interface Spot {
  u: number;
  more: number;
}
/** On the sheet everybody is about half as big as in the clearing, so half the way feels like all of it. */
const STAGE = 2;
/** The smallest and the largest shadow there can be, and how high a face may get. */
export const LEAST = 1.12,
  MOST = 3;
const ROOF = TOP - 0.08;

/** The wood in Bori's paws. It goes up and down, and between the sheet and the lamp. */
export class Wood {
  at: Own = [0, 0.44, 0.3];
  goal: Own = [...this.at];
  /** Whether a hand has had it yet. As long as none has, Bori shows how it goes. */
  tried = false;
  /** Whether somebody is about to take it. */
  still = false;
  private time = 0;

  /** Bori knows where the light is: however big the shadow gets, its `face` stays on the sheet. */
  reach([, y, w]: Own, face: number) {
    const out = clamp(w, 0.12, 1.12);
    const more = FAR / (FAR - out);
    const feet = Math.min(0.42, ROOF - face * more);
    const [low, high] = [Math.min(-0.08, feet - 0.4), feet].map((v) => HIGH + (v - HIGH) / more);
    this.goal = [0, clamp(y, low, high), out];
  }
  /** A hand takes it where it is right now. */
  take() {
    if (!this.tried) this.goal = [...this.at];
    this.tried = true;
  }
  step(seconds: number, idle: boolean) {
    if (this.still && !this.tried) return;
    this.time += seconds;
    const t = this.time % 6;
    const show = this.tried || idle ? 0 : 0.36 * (ease(2, 3.6, t) - ease(4, 5.4, t));
    const k = 1 - Math.exp(-seconds * (this.tried ? 26 : 8));
    this.at = between(this.at, add(this.goal, [0, 0, show]), k);
  }
  /** Whether its shadow is as big as a little one. */
  get big() {
    return this.at[2] > 0.78;
  }
}

export class Puppet {
  spot: Spot = { u: 0.55, more: 1.35 };
  goal: Spot = { ...this.spot };
  tilt = 0;
  wide = 1;
  /** How high above the ground it is, and how much of it is still missing. */
  high = 0;
  short = 0;
  private fall = 0;
  private walked = 0;
  private readonly sway = new Spring(0, 11, 0.22);
  private readonly turn = new Spring(1, 9, 0.8);
  /** How fast it goes along the sheet, and how fast any part of it moves at all. */
  speed = 0;
  moving = 0;

  constructor(public cutout: Cutout) {}

  /** `quick` is how closely it follows the goal. */
  step(seconds: number, quick: number, idle: boolean) {
    const { spot, goal, cutout } = this;
    const k = 1 - Math.exp(-seconds * quick);
    const was = { ...spot };
    spot.u = mix(spot.u, goal.u, k);
    spot.more = spot.more * Math.pow(goal.more / spot.more, k);
    const dt = Math.max(seconds, 1e-3);
    const smooth = 1 - Math.exp(-seconds * 11);
    const [along, grows] = [(spot.u - was.u) / dt, ((spot.more - was.more) / dt) * HAND];
    this.speed += (along - this.speed) * smooth;
    this.moving += (Math.hypot(along, grows) - this.moving) * smooth;
    // It falls until it stands.
    this.fall = this.high > 0 ? this.fall - 7 * seconds : 0;
    this.high = Math.max(0, this.high + this.fall * seconds);
    this.short *= Math.exp(-seconds * 7);
    // One step is about as long as the figure is wide. It hangs on a stick, so it leans against the way it is pulled.
    const [left, right, , top] = cutout.figure.box;
    this.walked += Math.abs(spot.u - was.u) / Math.max(0.1, 0.62 * (right - left) * spot.more);
    const gait = idle ? 0 : clamp(Math.abs(this.speed) * 3, 0, 1);
    this.tilt = this.sway.step(
      clamp(-this.speed * 0.2, -0.32, 0.32) + 0.07 * gait * Math.sin(this.walked * Math.PI),
      seconds,
    );
    this.wide = this.turn.step(1 - 0.22 * clamp(Math.abs(this.speed), 0, 1), seconds);
    this.hop = 0.09 * top * gait * Math.abs(Math.sin(this.walked * Math.PI));
  }
  private hop = 0;

  /** Where the wood is, so that its shadow stands where it should. */
  get at(): Own {
    const { u, more } = this.spot;
    return held(u, FLOOR + this.high + this.hop * more, more);
  }
  get shade(): Shade {
    const { cut, layer } = this.cutout;
    const { middle, half } = cut;
    return {
      layer,
      middle,
      half,
      at: this.at,
      tilt: this.tilt,
      wide: this.wide,
      short: this.short,
    };
  }
  /** The largest shadow that still has its face on the sheet. */
  get most() {
    return Math.min(MOST, (ROOF - FLOOR) / faceOf(this.cutout.figure));
  }
  /** How tall the shadow is, and where it begins on the left. */
  get tall() {
    return this.cutout.figure.box[3] * this.spot.more;
  }
  get left() {
    return this.spot.u + this.cutout.figure.box[0] * this.spot.more;
  }
  /** The point of the sheet as a point of the figure, and back. */
  from([u, y]: Dot, { u: at, more } = this.spot): Dot {
    return [(u - at) / more, (y - FLOOR) / more];
  }
  /** How far a point of the sheet is from the shadow. Below zero it is inside. */
  gap(p: Dot) {
    return distance(this.cutout.cut, this.from(p)) * this.spot.more;
  }
  /** The nearest point of its outline, and how far away that is. */
  nearest([u, y]: Dot, spot = this.spot): { at: Dot; far: number } {
    const [x0, y0] = this.from([u, y], spot);
    let [best, far]: [Dot, number] = [[0, 0], 1e9];
    for (const p of this.cutout.figure.rim) {
      const d = Math.hypot(p[0] - x0, p[1] - y0);
      if (d < far) [best, far] = [p, d];
    }
    return {
      at: [spot.u + best[0] * spot.more, FLOOR + best[1] * spot.more],
      far: far * spot.more,
    };
  }
}

export class Giant {
  readonly nerve = new Nerve({ pace: 0.95, patience: 0.5, slow: 1.35 });
  readonly cut = distances(GIANT);
  private readonly nose = new Spring3([-2.4, 0.78, 0], 5);
  private readonly nod = new Spring(0, 7, 0.45);
  /** Somebody else is there now, and did not jump there. */
  forget() {
    this.last = null;
  }
  /** Where its nose rests while nothing happens. */
  home: Dot = [-0.6, 0.78];
  private last: Spot | null = null;
  private closing = 0;
  private time = 0;
  /** How far it still is from whoever greets it, and how long that one had to wait before it came. */
  gap = 1;
  waited = 0;
  /** For how many seconds the other one has not moved. */
  quiet = 0;

  /** `there` says whether anybody is on the sheet with it, and `hand` how much of a speed the hand itself has. */
  step(seconds: number, other: Puppet, there: boolean, hand: number, idle: boolean) {
    const { nerve, home } = this;
    this.time += seconds;
    // It always comes from the left, also when somebody has walked right into it.
    const [u, y] = this.at;
    const from: Dot = [Math.min(u, other.left - 0.05), y];
    const { at: touch, far } = other.nearest(from);
    const tip: Dot = [touch[0] - 0.015, touch[1]];
    this.gap = u > tip[0] ? 0 : STAGE * Math.max(0, Math.hypot(tip[0] - u, tip[1] - y) - 0.015);
    // How fast the other one comes closer by itself, whatever the nose does.
    const before = other.nearest(from, this.last ?? other.spot).far;
    this.last = { ...other.spot };
    const feel = STAGE * hand;
    this.closing +=
      ((feel * (before - far)) / Math.max(seconds, 1e-3) - this.closing) *
      (1 - Math.exp(-seconds * 11));
    const big = clamp(other.tall / 0.55, 0.65, 1.6);
    const was = nerve.state;
    nerve.step(seconds, this.gap, this.closing, feel * other.moving, there, big);
    this.quiet = feel * other.moving < 0.16 ? this.quiet + seconds : 0;
    if (was === 'waiting' && nerve.state === 'coming') this.waited = this.quiet;

    const { state, fear, courage, came, t } = nerve;
    const breath = idle ? 0 : Math.sin(this.time * 1.15);
    let goal: V3 = [home[0] + 0.1 * courage, home[1] - 0.05 * courage + 0.012 * breath, 0];
    if (state !== 'waiting' && state !== 'startled')
      goal = [mix(goal[0], tip[0], came), mix(goal[1], tip[1], came), 0];
    goal = [goal[0] - 0.42 * fear, goal[1] + 0.2 * fear, 0];
    this.nose.step(goal, seconds, state === 'startled' ? 9.5 : state === 'meeting' ? 9 : 4.2);
    const rub = state === 'meeting' && !idle ? 0.045 * ease(0.2, 0.8, t) * Math.sin(t * 5) : 0;
    this.nod.step(0.2 * fear - 0.06 * courage + 0.018 * breath + rub, seconds);
  }
  get at(): Dot {
    const [u, y] = this.nose.at;
    return [u, y];
  }
  shade(layer: number): Shade {
    const { middle, half } = this.cut;
    return {
      layer,
      middle,
      half,
      at: held(...this.at, 1.14),
      tilt: this.nod.at,
      wide: 1,
      short: 0,
    };
  }
}

/** The hello by itself: once without a thought, and then with a wait. */
export class Rehearsal {
  private t = -0.9;
  private turn = 0;
  private from = 0;
  private back = 0;
  constructor(private readonly start: () => Spot) {}
  step(seconds: number, puppet: Puppet, giant: Giant, idle: boolean) {
    const { state, t } = giant.nerve;
    this.t += seconds;
    const { u, more } = (puppet.goal = this.start());
    if (idle) return;
    const hasty = this.turn % 2 === 0;
    const [far, long] = hasty ? [0.85, 0.42] : [0.6, 1.7];
    // As far as the nose is when nobody moves.
    const way = u - (giant.home[0] - puppet.cutout.figure.box[0] * more + 0.05);
    if (!this.back) {
      this.from = far * ease(0, long, this.t);
      const over = state === 'startled' ? t > 0.5 : state === 'meeting' ? t > 2.8 : this.t > 8;
      if (over) this.back = this.t;
    } else if (this.t > this.back + 2.4) {
      this.turn++;
      this.t = this.back = 0;
    }
    const s = this.back ? this.from * (1 - ease(0, 1.3, this.t - this.back)) : this.from;
    puppet.goal = { u: u - way * s, more };
  }
}
