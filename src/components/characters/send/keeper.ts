// Somebody who looks after a walker: holds it up while its legs are changed, puts it down, follows it, and picks it up
// again when it lies on its back or has lost its way.
import { along, between, blend, clamp, ease, long, sub, turn, type V3 } from '../stage/math';
import type { Pose } from '../after/shop';
import type { Walker } from '../after/walker';
import type { Machine } from './machine';

const Y: V3 = [0, 1, 0];
/** How fast the cranks of a walker turn when it is on its way, and while somebody holds it up. */
export const RATE = 5,
  IDLE = 1.5;

export type Doing = 'hold' | 'lower' | 'watch' | 'fetch' | 'lift' | 'back';
export interface Way {
  /** Where it stands when it has nothing to do but hold the walker, and what it faces then. */
  spot: V3;
  faces: V3;
  /** Where the walker is while it is held: to the left, how high at least, ahead. And which way it looks from there. */
  arms: V3;
  yaw: number;
  /** The direction it is put down in, or nothing for straight away from whoever holds it. */
  sent: number | null;
}

export class Keeper {
  doing: Doing = 'hold';
  /** Seconds in the present state. */
  t = 0;
  /** Where the paws go. */
  paw: V3 | null = null;
  near: V3 | null = null;
  /** Has let go of it just now. */
  onlet: () => void = () => {};
  private from: Pose = { at: [0, 0, 0], turn: [0, 0, 0, 1] };
  constructor(
    readonly who: Walker,
    public machine: Machine,
    public way: Way,
  ) {}

  enter(doing: Doing) {
    this.doing = doing;
    this.t = 0;
    this.from = this.machine.pose;
  }
  /** Which way it is turned, compared with how it stands at its spot. */
  private get turned() {
    const { who, way } = this;
    const [x, , z] = sub(who.before(0, 0, 1), who.at);
    const [u, , v] = sub(way.faces, way.spot);
    return Math.atan2(x, z) - Math.atan2(u, v);
  }
  get held(): Pose {
    const { who, machine, way } = this;
    const [left, high, ahead] = way.arms;
    const at = who.before(left, 0, ahead);
    at[1] = Math.max(high * who.size, machine.stand + 0.08);
    return { at, turn: turn(Y, way.yaw + this.turned) };
  }
  /** Where it is going to stand on its own feet. */
  get landing(): Pose {
    const { who, machine, way, held } = this;
    const yaw = way.sent ?? way.yaw + this.turned;
    const at: V3 = along([held.at[0], machine.stand + 0.01, held.at[2]], [Math.cos(yaw), 0, -Math.sin(yaw)], 0.12 * who.size); // prettier-ignore
    return { at, turn: turn(Y, yaw) };
  }

  step(seconds: number) {
    const { who, machine, way } = this;
    this.t += seconds;
    const { doing, t } = this;
    const carry = ({ at, turn: q }: Pose) => machine.carry(at, q, seconds);
    if (doing === 'hold' || doing === 'back') {
      const { at, turn: q } = this.held;
      const k = 1 - Math.exp(-seconds * 12);
      carry({ at: between(machine.at, at, k), turn: blend(machine.turn, q, k) });
      if (doing === 'back') {
        const there = who.walk(way.spot[0], way.spot[2], 0.07);
        who.facing = there ? way.faces : way.spot;
        if (there && t > 0.3) this.enter('hold');
      } else who.facing = way.faces;
    } else if (doing === 'lower') {
      const { at, turn: q } = this.landing;
      const k = ease(0, 0.75, t);
      carry({ at: between(this.from.at, at, k), turn: blend(this.from.turn, q, k) });
      machine.wants = 0;
      if (t > 0.85) {
        machine.drop();
        machine.wants = RATE;
        this.enter('watch');
        this.onlet();
      }
    } else if (doing === 'fetch') {
      const off = sub(who.at, machine.at);
      const far = Math.hypot(off[0], off[2]) || 1;
      const room = 0.36 + 0.22 * who.size;
      who.facing = machine.at;
      const there =
        far < room + 0.12 ||
        who.walk(machine.at[0] + (off[0] / far) * room, machine.at[2] + (off[2] / far) * room, 0.1);
      if (there && !who.hopping) this.enter('lift');
    } else if (doing === 'lift') {
      machine.wants = 0;
      const k = ease(0, 0.6, t);
      const { at, turn: q } = this.held;
      carry({ at: between(this.from.at, at, k), turn: blend(this.from.turn, q, k) });
      if (t > 0.65) this.enter('back');
    }
    // Both paws are on it for as long as they carry it.
    const holds = doing === 'hold' || doing === 'back' || doing === 'lower' || (doing === 'lift' && t > 0.1); // prettier-ignore
    [this.paw, this.near] = holds ? this.grip() : [null, null];
  }
  /** One paw at its tail, the other one under its belly. */
  private grip(): [V3, V3] {
    const { who, machine } = this;
    const own = who.before(0, 0.5, 0);
    const side = (x: number, y: number) => {
      const [a, b] = [-22, 22].map((z) => machine.place([x, y, z]));
      return long(sub(a, own)) < long(sub(b, own)) ? a : b;
    };
    return [side(-machine.far - 6, -4), side(clamp(machine.far * 0.2, -10, 24), -12)];
  }
}
