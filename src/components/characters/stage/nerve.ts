// How a body takes it when something comes near. Both of them follow the same rules. Only the numbers differ.
import { clamp, ease } from './math';

export interface Body {
  /** How fast something may come, in units per second. The closer it is, the slower it has to be. */
  pace: number;
  /** How long it has to see nothing move before it dares to come closer, in seconds. */
  patience: number;
  /** How long it then takes for the rest of the way. */
  slow: number;
}
export type State = 'waiting' | 'startled' | 'coming' | 'meeting' | 'leaving';

export class Nerve {
  state: State = 'waiting';
  fear = 0;
  /** From 0 to 1: how close it is to coming, and how much of the way it has come. */
  courage = 0;
  came = 0;
  /** Seconds in the present state. */
  t = 0;
  private lost = 0;

  constructor(readonly body: Body) {}

  reset() {
    this.enter('waiting');
    this.fear = this.courage = this.came = 0;
  }
  /** Feels what was felt before. */
  recall(then: { state: State; since: number; fear: number; courage: number; came: number }) {
    this.state = then.state;
    this.t = then.since;
    this.fear = then.fear;
    this.courage = then.courage;
    this.came = then.came;
  }
  private enter(state: State) {
    this.state = state;
    this.t = this.lost = 0;
  }

  /**
   * `gap` is the distance left, `closing` how fast it shrinks, `moving` how fast the other moves at all.
   * `big` says how much bigger than usual the other one is: the bigger, the slower and the longer.
   */
  step(seconds: number, gap: number, closing: number, moving: number, there: boolean, big: number) {
    const pace = this.body.pace * Math.pow(big, -0.6),
      patience = this.body.patience * big * big,
      slow = this.body.slow * Math.pow(big, 0.6);
    this.t += seconds;
    const rush = there ? closing / (pace * (0.35 + gap / 0.6)) : 0;
    const still = there && moving < 0.16 && gap < 1.05;

    if (this.state === 'startled') {
      this.fear += (1 - this.fear) * Math.min(1, seconds * 16);
      this.came *= Math.exp(-seconds * 7);
      this.courage = 0;
      if (this.t > 1.1 * Math.sqrt(slow)) this.enter('waiting');
      return;
    }
    if (rush > (this.state === 'meeting' ? 2.4 : 1) && gap < 1.2) {
      this.enter('startled');
      return;
    }
    this.fear +=
      (clamp(rush - 0.45, 0, 0.5) - this.fear) *
      Math.min(1, seconds * (this.state === 'meeting' ? 4 : 0.9));

    if (this.state === 'waiting') {
      this.came *= Math.exp(-seconds * 3);
      this.courage = clamp(this.courage + (still ? seconds / patience : -seconds * 1.6), 0, 1);
      if (there && gap < 0.06) this.enter('meeting');
      else if (this.courage >= 1) this.enter('coming');
    } else if (this.state === 'coming') {
      // It hesitates once itself, just over half way.
      const k = this.t / slow;
      this.came = 0.58 * ease(0, 0.42, k) + 0.42 * ease(0.66, 1, k);
      if (!there) this.enter('waiting');
      else if (gap < 0.04) this.enter('meeting');
      // A paw that stays out of reach is not an invitation any more.
      else if (k > 1.7) this.enter('leaving');
    } else if (this.state === 'leaving') {
      this.came *= Math.exp(-seconds * 1.6);
      this.courage = 0;
      if (this.t > 2.6) this.enter('waiting');
    } else {
      this.came = 1;
      this.lost = gap > 0.14 ? this.lost + seconds : 0;
      if (this.lost > 0.3 || !there) this.enter('waiting');
    }
  }
}
