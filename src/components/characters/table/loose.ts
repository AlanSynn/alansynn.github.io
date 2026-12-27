// What no wire holds: the tip of the bent ear, the bag, and her body on its feet.

import type { Body, Held, Pose } from './bori';

const FALL = 9810; // gravity, in millimetres
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const still = () => ({ a: 0, v: 0 });

export class Loose {
  private flop = still();
  private bag = still();
  private lean = still();
  private was = { paw: 0, head: 0, pawV: 0, headV: 0, x: 0, y: 0, vx: 0, vy: 0 };

  /** A step of no time puts everything to rest. Says whether something still swings. */
  step(held: Held, body: Body, dt: number) {
    const { was, flop, bag, lean } = this,
      x = -Math.sin(held.head) * 100 - 18,
      y = Math.cos(held.head) * 100;
    const now = { paw: held.paw, head: held.head, pawV: 0, headV: 0, x, y, vx: 0, vy: 0 };
    if (dt > 0) {
      now.pawV = (now.paw - was.paw) / dt;
      now.headV = (now.head - was.head) / dt;
      now.vx = (x - was.x) / dt;
      now.vy = (y - was.y) / dt;
      const ax = clamp((now.vx - was.vx) / dt, -9e4, 9e4),
        ay = clamp((now.vy - was.vy) / dt, -9e4, 9e4);
      const shove =
        clamp((now.pawV - was.pawV) / dt, -900, 900) * 0.1 +
        clamp((now.headV - was.headV) / dt, -900, 900) * 0.22;
      const h = dt / 8,
        reach = body.ear * 0.4;
      for (let i = 0; i < 8; i++) {
        lean.v += (-lean.a * 620 - lean.v * 7 + shove * 0.5) * h;
        lean.a = clamp(lean.a + lean.v * h, -0.06, 0.06);
        flop.v +=
          (-(FALL / reach) * Math.sin(flop.a) -
            (ax * Math.cos(flop.a) + ay * Math.sin(flop.a)) / reach -
            flop.v * 5) *
          h;
        flop.a += flop.v * h;
        const stop = 0.8 + held.head + lean.a; // the tip lies against the side of her head
        if (flop.a < stop) {
          flop.a = stop;
          flop.v = Math.abs(flop.v) * 0.32;
        }
        if (flop.a > 3.6) {
          flop.a = 3.6;
          flop.v *= -0.3;
        }
        bag.v += (-(FALL / 22) * Math.sin(bag.a) - lean.v * 108 - bag.v * 4) * h;
        bag.a = clamp(bag.a + bag.v * h, -0.5, 0.5);
      }
    } else {
      this.lean = still();
      this.bag = still();
      this.flop = { a: 0.8 + held.head, v: 0 };
    }
    this.was = now;
    return (
      Math.abs(this.lean.v) > 0.004 || Math.abs(this.flop.v) > 0.05 || Math.abs(this.bag.v) > 0.02
    );
  }
  pose(held: Held): Pose {
    return { ...held, flop: this.flop.a - Math.PI, bag: this.bag.a, lean: this.lean.a };
  }
}
