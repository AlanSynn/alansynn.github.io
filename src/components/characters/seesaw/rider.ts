// Somebody who can stand on a tilted plank, fall, and hang from a hand. On the plank the feet lie flat on the wood while
// the body stays upright.
import type { Mood } from '../stage/acts';
import { FOOT_FAR, FOOT_NEAR } from '../stage/bori';
import {
  REST,
  add,
  back,
  between,
  clamp,
  ease,
  mix,
  mul,
  spin,
  sub,
  then,
  turn,
  type V3,
} from '../stage/math';
import { Walker } from '../after/walker';
import type { Load } from './lever';

const Z: V3 = [0, 0, 1];

export class Rider extends Walker {
  readonly load: Load;
  /** Which notch it stands on or flies to, or nothing while it is on the ground. */
  seat: number | null = null;
  /** Where it belongs when nobody needs it, and where the present jump ends if not on the plank. */
  spot: V3;
  goal: V3;
  state: 'ground' | 'held' | 'air' | 'plank' = 'ground';
  /** 1 with both arms out for balance, and 1 with both arms up. */
  spread = 0;
  up = 0;
  private righted = 0;
  /** How far it is tilted now. */
  angle = 0;

  constructor(x: number, z: number, size: number, weight: number) {
    super(x, z, size);
    this.spot = this.goal = [x, 0, z];
    this.load = {
      weight,
      s: 0,
      y: 0,
      v: 0,
      spring: 24,
      calm: 0.42,
      over: false,
      on: false,
      hit: 0,
    };
    const arm = this.rig.last;
    this.rig.last = () => {
      arm();
      this.stand();
    };
  }
  /** Is carried there. Ears and bag come a little later. */
  carry([x, y, z]: V3) {
    const high = (y - this.at[1]) / this.size;
    this['leave'](x - this.x, z - this.at[2], 0);
    for (const s of [this.look, this.paw, this.bag, ...this.tips])
      s.shift(add(s.at, [0, -high, 0]));
    // Whoever hops while it is carried along goes on hopping there.
    if (this.state === 'air' || this.state === 'held') this.hop = null;
    if (this.hop) {
      this.hop.from = this.hop.to = x;
      this['side'] = { from: z, to: z };
    }
    this.x = this.at[0] = x;
    this.at[1] = y;
    this.at[2] = z;
  }
  /** Stands on something that is tilted like this. */
  tip(angle: number, seconds: number) {
    this.angle = mix(this.angle, angle, 1 - Math.exp(-seconds * 26));
    this.slope = Math.abs(this.angle) < 1e-3 ? REST : turn(Z, this.angle);
  }
  /** The body rights itself over its feet, a little late. */
  private stand() {
    const { rig } = this;
    if (Math.abs(this.angle) < 1e-3) return;
    const level = then(back(rig.about), then(turn(Z, -this.angle * this.righted), rig.about));
    const foot: V3 = [this.x, 0.1, 0];
    rig.joints.forEach((_, i) => {
      if (i === FOOT_FAR || i === FOOT_NEAR) return;
      rig.place[i] = add(foot, spin(level, sub(rig.place[i], foot)));
      rig.turn[i] = then(level, rig.turn[i]);
    });
  }
  /** The legs give way. */
  bump(speed: number) {
    this['squash'].speed += clamp(speed * 3, 0, 11);
  }

  /** `paw` and `other` win over whatever the arms do by themselves. */
  act(seconds: number, mood: Mood, paw: V3 | null = null, other: V3 | null = null, hide = 0) {
    const { state, up, spread } = this;
    this.righted += ((state === 'held' ? 0.25 : 0.86) - this.righted) * Math.min(1, seconds * 8);
    const both = Math.max(up, spread);
    // Raised paws are beside the face from where the audience sits, whichever way the body stands.
    const arm = (side: number): V3 =>
      between(
        this.before(side * 0.43, 0.56, 0.16),
        add(this.at, mul([side * 0.5, 0.78, 0.1], this.size)),
        ease(0, 1, up),
      );
    this.near = other ?? (both > 0.3 ? arm(1) : null);
    super.step(seconds, mood, paw ?? (both > 0.3 ? arm(-1) : null), state === 'held', hide);
  }
}
