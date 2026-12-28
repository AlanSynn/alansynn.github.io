// The log as a machine: how it turns, what a hand can do to it, and what happens when an acorn comes to a tongue. It knows
// nothing about pictures or sound. Angles are in radians, lengths in the units of the clearing.
import { FIRST, STEPS, acorns, filled, type Hole, type Tune } from './tune';

export const STEP = (Math.PI * 2) / STEPS;
/** The wood under the acorns, how far an acorn stands out of it, and how close the tongues come. */
export const WOOD = 0.4,
  STANDS = 0.15,
  TIP = WOOD + 0.045;
/** Where the tongues lie: this far below the front of the log. */
export const LINE = -0.42;
/** An acorn meets its tongue this long before the line, bends it by so much, and then the tongue slips off. */
const MEETS = 0.15,
  BENDS = 0.2;

/** A tongue sounds deeper the longer it is. The lengths follow from the notes, as they do for real ones. */
export const NOTES = [130.81, 261.63, 329.63, 440, 196];
const LONGEST = 0.62;
export const LONG = NOTES.map((note) => LONGEST * Math.sqrt(NOTES[0] / note));

export interface Tongue {
  /** How far its tip is bent, up or down, in units, and how fast it moves. */
  bent: number;
  speed: number;
  /** Which acorn pushes it, and from which side. */
  by: { step: number; side: 1 | -1 } | null;
  /** The acorn it has just slipped off, until that one is out of the way. */
  past: number | null;
}
export interface Pluck extends Hole {
  /** How long ago that was when the step ended, in seconds. */
  ago: number;
}
/** What a hand on the crank does, for one picture: how far ahead it is, and how fast it goes around, both as angles. */
export interface Pull {
  off: number;
  speed: number;
  /** How well it holds the crank, from 0 to 1. */
  grip: number;
}

const wrap = (a: number) => a - Math.round(a / (Math.PI * 2)) * Math.PI * 2;
/** How often it thinks in a second. */
const RATE = 480;
/** How hard Bori can push, and what the axle takes away: some of the speed, and always a little. */
const STRONG = 7,
  RUBS = 0.22,
  STICKS = 0.35;

export class Drum {
  tune: Tune = FIRST;
  turn = 0;
  speed = 0;
  /** How fast Bori keeps it turning, and whether a hand is there instead. */
  pace = 0;
  pull: Pull | null = null;
  /** A hand on the wood itself: where the log should be. */
  held: number | null = null;
  readonly tongues: Tongue[] = NOTES.map(() => ({ bent: 0, speed: 0, by: null, past: null }));

  /** Where a hole is now, seen from the axle: 0 is the front, a quarter turn is the top. */
  angle(step: number) {
    return wrap(step * STEP - this.turn);
  }
  /** How long it takes until the next acorn of a row plucks its tongue, if everything goes on like this. */
  next(row: number): { step: number; wait: number } | null {
    const { speed, tune } = this;
    if (Math.abs(speed) < 0.05) return null;
    const side = Math.sign(speed);
    let best: { step: number; wait: number } | null = null;
    for (let step = 0; step < STEPS; step++) {
      if (!filled(tune, { row, step })) continue;
      const left = side * wrap(this.angle(step) - LINE) - (MEETS - BENDS);
      const wait = (left < 0 ? left + Math.PI * 2 : left) / Math.abs(speed);
      if (!best || wait < best.wait) best = { step, wait };
    }
    return best;
  }

  step(seconds: number): Pluck[] {
    const out: Pluck[] = [];
    const count = Math.max(1, Math.round(seconds * RATE));
    const h = seconds / count;
    const all = acorns(this.tune);
    const from = this.turn;
    for (let i = 0; i < count; i++) {
      const { pull, held } = this;
      let push = 0;
      if (held !== null) push = (held - this.turn) * 900 - this.speed * 60;
      else if (pull)
        push = pull.grip * (520 * (pull.off - (this.turn - from)) + 46 * (pull.speed - this.speed));
      else if (this.pace)
        push =
          Math.max(-STRONG, Math.min(STRONG, (this.pace - this.speed) * 7)) +
          RUBS * this.speed +
          STICKS * Math.sign(this.pace);
      // Whatever bends pushes back, and the axle is only a branch.
      for (const { bent, by } of this.tongues) if (by) push += bent * 22;
      push -= this.speed * RUBS;
      const stop = STICKS * h;
      this.speed += push * h;
      this.speed = Math.abs(this.speed) < stop ? 0 : this.speed - Math.sign(this.speed) * stop;
      const was = this.turn;
      this.turn += this.speed * h;
      for (const hole of all) this.meet(hole, was, (count - 1 - i) * h, out);
      this.tongues.forEach((tongue, row) => {
        if (tongue.by) return;
        // Free again: long tongues swing slowly.
        const quick = 46 * Math.sqrt(LONG[3] / LONG[row]);
        tongue.speed += (-tongue.bent * quick * quick - tongue.speed * 7) * h;
        tongue.bent += tongue.speed * h;
      });
    }
    return out;
  }
  /** One acorn and its tongue. Turning forward it comes from above, turning back from below. */
  private meet({ row, step }: Hole, was: number, ago: number, out: Pluck[]) {
    const tongue = this.tongues[row];
    const now = wrap(step * STEP - this.turn - LINE);
    if (tongue.past === step && Math.abs(now) > MEETS) tongue.past = null;
    if (!tongue.by) {
      if (Math.abs(now) > MEETS || tongue.past === step) return;
      const before = wrap(step * STEP - was - LINE);
      // It arrives, or somebody has just put it there.
      tongue.by = { step, side: before > 0 ? 1 : -1 };
    }
    const { by } = tongue;
    if (by.step !== step) return;
    const deep = MEETS - by.side * now;
    if (deep > BENDS && deep < 1) {
      tongue.by = null;
      tongue.past = step;
      tongue.speed = 0;
      tongue.bent = -by.side * BENDS * TIP;
      out.push({ row, step, ago });
    } else if (deep < 0 || deep >= 1) tongue.by = null;
    else tongue.bent = -by.side * deep * TIP;
  }
  /** Nobody holds on to a tongue whose acorn has been taken out. */
  change(tune: Tune) {
    this.tune = tune;
    this.tongues.forEach((tongue, row) => {
      if (tongue.by && !filled(tune, { row, step: tongue.by.step })) tongue.by = null;
    });
  }
}
