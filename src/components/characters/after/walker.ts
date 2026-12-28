// Somebody built like Bori who can go anywhere in the clearing, turn around, stand on things and use both paws. The body
// still works out its own weight, ears and blinks. This only says where all of that happens.
import { Bori, type Mood } from '../stage/acts';
import * as B from '../stage/bori';
import {
  REST,
  Spring,
  Spring3,
  add,
  back,
  between,
  ease,
  mix,
  spin,
  sub,
  then,
  turn,
  type Quat,
  type V3,
} from '../stage/math';
import { Rig } from '../stage/rig';

const Y: V3 = [0, 1, 0];
/** In front of Mo, Bori is already turned away from the audience by this much. */
const TURNED = 0.66;
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

/** The same bones, carried to another place just before anybody sees them. */
class Carried extends Rig {
  from: V3 = [0, 0, 0];
  to: V3 = [0, 0, 0];
  about: Quat = REST;
  last: () => void = () => {};
  outward = (p: V3): V3 => add(this.to, spin(this.about, sub(p, this.from)));
  inward = (p: V3): V3 => add(this.from, spin(back(this.about), sub(p, this.to)));
  override settle(seconds: number, size: number, ground: V3, pull: number, calm: number) {
    this.last();
    const [places, turns] = [[...this.place], [...this.turn]];
    places.forEach((p, i) => {
      this.place[i] = this.outward(p);
      this.turn[i] = then(this.about, turns[i]);
    });
    super.settle(seconds, size, this.outward(ground), pull, calm);
    places.forEach((p, i) => {
      this.place[i] = p;
      this.turn[i] = turns[i];
    });
  }
}

export class Walker extends Bori {
  override readonly rig = new Carried(B.joints);
  /** Where its feet are, and how far whatever it stands on is tilted. */
  readonly at: V3;
  slope: Quat = REST;
  /** What it turns its whole body to, or nothing for the way Bori stands in front of Mo. */
  facing: V3 | null = null;
  /** Where the other paw goes. Without a goal it holds on to the strap. */
  near: V3 | null = null;
  private readonly other_ = new Spring3([0, 0, 0], 20);
  private holds = 0;
  private side: { from: number; to: number } | null = null;
  private readonly about_ = new Spring(0, 8);
  private seconds = 0;

  constructor(x: number, z = 0, size = 1) {
    super(x);
    this.at = [x, 0, z];
    this.size = this.grown = this.body.at = size;
    this.rig.last = () => this.reachOther();
  }

  // ---- places
  override get reach() {
    return this.rig.outward(super.reach);
  }
  override get face() {
    return this.rig.outward(super.face);
  }
  override get head() {
    return this.rig.outward(super.head);
  }
  override get belly() {
    return this.rig.outward(super.belly);
  }
  override get ear() {
    return this.rig.outward(super.ear);
  }
  /** The tip of the other paw. */
  get other() {
    return this.rig.outward(this.out(this.rig.at(B.ARM_NEAR + 1, B.PAW[1])));
  }
  /** A place in front of its body: so far to its own left, so high, so far ahead, for a body of size 1. */
  before(left: number, high: number, ahead: number): V3 {
    const a = this.about_.at - TURNED;
    const [c, s, k] = [Math.cos(a), Math.sin(a), this.size];
    return add(this.at, [(left * c + ahead * s) * k, high * k, (ahead * c - left * s) * k]);
  }

  // ---- getting around
  override go(x: number, high = 0.11) {
    if (Math.abs(x - this.x) > 0.02) this.leap(x, 0, high);
  }
  /** One hop towards a place. Says whether it is there already. */
  walk(x: number, z: number, high = 0.1, stride = 0.34) {
    const [u, v] = [x - this.at[0], z - this.at[2]];
    const far = Math.hypot(u, v);
    if (far < 0.03) return !this.hopping;
    const k = Math.min(1, (stride * Math.sqrt(this.size)) / far);
    this.leap(this.at[0] + u * k, this.at[2] + v * k, high);
    return false;
  }
  /** Hops, to another place or where it stands. */
  leap(x = this.at[0], z = this.at[2], high = 0.1) {
    if (this.hop) return;
    this.hop = { from: this.x, to: x, t: 0, high };
    this.side = { from: this.at[2], to: z };
  }
  /** Is simply there, without any hop. */
  put(x: number, z: number) {
    this.leave(x - this.x, z - this.at[2], 0, true);
    this.hop = this.side = null;
    this.x = this.at[0] = x;
    this.at[2] = z;
  }
  /**
   * What hangs loose stays where it was while the body goes `x` and `z` further and turns. The body itself only knows
   * about its way along x.
   */
  private leave(x: number, z: number, turned: number, along = false) {
    const [u, , w] = along ? [0, 0, 0] : spin(back(turn(Y, this.about_.at)), [x, 0, z]);
    const [round, middle]: [Quat, V3] = [turn(Y, -turned), [this.x, 0, 0]];
    for (const s of [this.look, this.paw, this.bag, ...this.tips])
      s.shift(add(add(middle, spin(round, sub(s.at, middle))), [x - u, 0, -w]));
  }

  override step(seconds: number, mood: Mood, paw: V3 | null, held: boolean, hide: number) {
    const { rig, at, hop, side, facing } = this;
    const want = facing ? wrap(Math.atan2(facing[0] - at[0], facing[2] - at[2]) + TURNED) : 0;
    // The shorter way around, with a small hop.
    const was = this.about_.at;
    const goal = was + wrap(want - was);
    if (Math.abs(goal - was) > 0.5 && !hop) this.leap(at[0], at[2], 0.05);
    const about = this.about_.step(goal, seconds);
    let [x, z] = [this.x, at[2]];
    if (hop && side) {
      const k = ease(0.12, 0.88, hop.t + seconds / Math.sqrt(this.size) / 0.36);
      [x, z] = [mix(hop.from, hop.to, k), mix(side.from, side.to, k)];
    }
    this.leave(x - this.x, z - at[2], about - was);
    [at[0], at[2]] = [x, z];
    rig.from = [x, 0, 0];
    rig.to = [...at];
    rig.about = then(this.slope, turn(Y, about));
    this.seconds = seconds;
    super.step(
      seconds,
      { ...mood, look: rig.inward(mood.look), audience: spin(back(rig.about), mood.audience) },
      paw && rig.inward(paw),
      held,
      hide,
    );
    at[0] = this.x;
    if (!this.hop) this.side = null;
  }
  /** The other arm, which has nothing to do in 05. */
  private reachOther() {
    const { rig, near, seconds } = this;
    this.holds += ((near ? 1 : 0) - this.holds) * Math.min(1, seconds * 9);
    if (this.holds < 0.01) return;
    const rest = rig.at(B.ARM_NEAR + 1, B.PAW[1]);
    if (this.holds < 0.05) this.other_.shift(rest);
    const [x, y, z] = this.other_.step(near ? this.own(rig.inward(near)) : rest, seconds);
    rig.bend(
      B.ARM_NEAR,
      B.PAW[1],
      between(rest, [x, Math.max(0.1, y), z], ease(0, 1, this.holds)),
      spin(rig.turn[B.CHEST], [0.8, -0.7, -0.35]),
      1.3,
    );
  }
}
