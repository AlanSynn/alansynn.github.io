// Bones: where each one is now, and where the hair on it still thinks it is.
import {
  REST,
  add,
  along,
  clamp,
  dot,
  long,
  mul,
  spin,
  sub,
  swing,
  then,
  unit,
  type Quat,
  type Spring3,
  type V3,
} from './math';
import { BONES } from './paint';

const AXES: V3[] = [
  [1, 0, 0],
  [0, 1, 0],
  [0, 0, 1],
];

export class Rig {
  readonly place: V3[];
  readonly turn: Quat[];
  /** What each bone does by itself, on top of what its parent does. */
  readonly local: Quat[];
  readonly scale: V3[];
  /** Pulled longer along a direction of the resting body, and thinner to match. */
  readonly pull: [V3, number][];
  readonly now = new Float32Array(BONES * 12);
  readonly late = new Float32Array(BONES * 12);
  private readonly speed = new Float32Array(BONES * 12);
  private fresh = true;

  constructor(readonly joints: { at: V3; parent: number }[]) {
    this.place = joints.map(({ at }) => at);
    this.turn = joints.map(() => REST);
    this.local = joints.map(() => REST);
    this.scale = joints.map(() => [1, 1, 1]);
    this.pull = joints.map(() => [AXES[1], 1]);
  }

  private shape(i: number, v: V3): V3 {
    const [way, k] = this.pull[i];
    const thin = 1 / Math.sqrt(k);
    const w: V3 = [
      v[0] * this.scale[i][0] * thin,
      v[1] * this.scale[i][1] * thin,
      v[2] * this.scale[i][2] * thin,
    ];
    return k === 1 ? w : along(w, way, dot(v, way) * (k - thin));
  }
  /** Follows one bone from its parent. */
  follow(i: number) {
    const { at, parent } = this.joints[i];
    this.place[i] = this.at(parent, at);
    this.turn[i] = then(this.turn[parent], this.local[i]);
  }
  /** Where a point of the resting body is now, if it belongs to this bone alone. */
  at(i: number, p: V3): V3 {
    return add(this.place[i], spin(this.turn[i], this.shape(i, sub(p, this.joints[i].at))));
  }

  /** Two bones, `a` and the one after it, that bring the resting point `end` to `goal`. The joint between them bends towards `pole`. */
  bend(a: number, end: V3, goal: V3, pole: V3, longest: number) {
    const b = a + 1;
    const from = this.place[a];
    const u = sub(this.joints[b].at, this.joints[a].at),
      v = sub(end, this.joints[b].at);
    const [lu, lv] = [long(u), long(v)];
    const way = unit(sub(goal, from));
    let far = long(sub(goal, from));
    const k = clamp(far / ((lu + lv) * 0.98), 1, longest);
    far = clamp(far, 0.05, (lu + lv) * k * 0.999);
    const [p, q] = [lu * k, lv * k];
    const c = clamp((p * p + far * far - q * q) / (2 * p * far), -1, 1);
    const side = unit(along(pole, way, -dot(pole, way)));
    const elbow = along(along(from, way, p * c), side, p * Math.sqrt(1 - c * c));
    const base = this.turn[this.joints[a].parent];
    this.turn[a] = then(swing(spin(base, u), sub(elbow, from)), base);
    this.place[b] = elbow;
    this.turn[b] = then(
      swing(spin(this.turn[a], v), sub(along(from, way, far), elbow)),
      this.turn[a],
    );
    this.pull[a] = [unit(u), k];
    this.pull[b] = [unit(v), k];
  }

  /** Lets the tip of a chain of bones lag behind on a spring, and bends the chain after it. */
  sway(bones: number[], tip: V3, spring: Spring3, seconds: number, most: number) {
    const last = bones[bones.length - 1];
    const rest = this.at(last, tip);
    let lag = sub(spring.step(rest, seconds), rest);
    const l = long(lag);
    if (l > most) {
      lag = mul(lag, most / l);
      spring.shift(add(rest, lag));
    }
    bones.forEach((bone, i) => {
      if (i) this.follow(bone);
      const goal = along(rest, lag, (i + 1) / bones.length);
      this.turn[bone] = then(
        swing(sub(this.at(last, tip), this.place[bone]), sub(goal, this.place[bone])),
        this.turn[bone],
      );
      for (const next of bones.slice(i + 1)) this.follow(next);
    });
  }

  /** Writes the bones for the painter, `size` times as large around a point on the ground, and lets the hair catch up. */
  settle(seconds: number, size: number, ground: V3, pull: number, calm: number) {
    const { now, late, speed } = this;
    this.joints.forEach(({ at }, i) => {
      const [x, y, z] = AXES.map((axis) => mul(spin(this.turn[i], this.shape(i, axis)), size));
      for (let r = 0; r < 3; r++) {
        const o = i * 12 + r * 4;
        now[o] = x[r];
        now[o + 1] = y[r];
        now[o + 2] = z[r];
        now[o + 3] =
          ground[r] +
          size * (this.place[i][r] - ground[r]) -
          (x[r] * at[0] + y[r] * at[1] + z[r] * at[2]);
      }
    });
    if (this.fresh) {
      late.set(now);
      this.fresh = false;
    }
    for (let left = Math.min(seconds, 0.05); left > 1e-5; left -= 1 / 120) {
      const dt = Math.min(left, 1 / 120);
      for (let k = 0; k < now.length; k++) {
        speed[k] += ((now[k] - late[k]) * pull * pull - 2 * calm * pull * speed[k]) * dt;
        late[k] += speed[k] * dt;
      }
    }
  }
}
