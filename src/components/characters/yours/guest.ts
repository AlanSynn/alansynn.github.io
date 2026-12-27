// Somebody who was a line a moment ago. Its pieces hang on each other like beads: whatever part is held says hello, the
// feet stay where they are, and everything else follows as fast as its own length allows.
import { Bori, type Mood } from '../stage/acts';
import {
  REST,
  Spring,
  Spring3,
  add,
  along,
  between,
  blend,
  clamp,
  dot,
  ease,
  facing,
  long,
  mix,
  mul,
  spin,
  sub,
  swing,
  then,
  turn,
  unit,
  type Quat,
  type V3,
} from '../stage/math';
import { Rig } from '../stage/rig';
import { EYE, Plush, type Made } from './plush';
import type { Figure } from './shape';

const X: V3 = [1, 0, 0],
  Y: V3 = [0, 1, 0],
  Z: V3 = [0, 0, 1];
/** How far it turns towards Mo while it stands. */
const YAW = -0.42;

/** A row of joints from a shoulder to a tip. */
interface Chain {
  bones: number[];
  /** Where its tip is in the resting body, and how long it is all together. */
  tip: V3;
  long: number;
  /** The tip on its spring, in the world. */
  at: Spring3;
  foot: boolean;
}

/**
 * Bends a row of points until its end is at `goal`. The beginning stays, the pieces keep their length, and only a goal that
 * is too far away stretches them, by `most` at the most.
 */
export function bend(
  rest: V3[],
  goal: V3,
  most: number,
  side: V3,
  clear?: (p: V3, i: number) => V3,
) {
  const n = rest.length - 1;
  const from = rest[0];
  const each = rest.slice(1).map((p, i) => Math.max(1e-4, long(sub(p, rest[i]))));
  const total = each.reduce((a, b) => a + b, 0);
  const way = sub(goal, from);
  const far = long(way);
  const k = clamp(far / (total * 0.995), 1, most);
  // All of it turns towards the goal, the end more than the beginning.
  const q = swing(sub(rest[n], from), way);
  const at: V3[] = [from];
  for (let i = 0; i < n; i++) {
    const w = n === 1 ? 1 : mix(0.55, 1.12, i / (n - 1));
    at.push(add(at[i], spin(blend(REST, q, Math.min(1, w)), mul(sub(rest[i + 1], rest[i]), k))));
  }
  // A row that is longer than it has to be bows to one side.
  const bow = Math.max(0, long(sub(rest[n], from)) - far) * 0.55;
  if (bow > 1e-3) {
    const w = unit(way);
    const out = unit(along(side, w, -dot(side, w)));
    for (let i = 1; i < n; i++) at[i] = along(at[i], out, bow * Math.sin((Math.PI * i) / n));
  }
  if (far > total * k) goal = along(from, unit(way), total * k);
  for (let round = 0; round < 9; round++) {
    at[n] = goal;
    for (let i = n - 1; i > 0; i--) {
      at[i] = along(at[i + 1], unit(sub(at[i], at[i + 1])), each[i] * k);
      if (clear) at[i] = clear(at[i], i);
    }
    for (let i = 0; i < n; i++) at[i + 1] = along(at[i], unit(sub(at[i + 1], at[i])), each[i] * k);
    if (long(sub(at[n], goal)) < 1e-3) break;
  }
  return at;
}

export class Guest extends Bori {
  override readonly rig: Rig;
  /** The same body without its hair, to find places on it. */
  readonly skin: Plush;
  /** Where it stands when nobody asks for anything. */
  home: number;
  /** On its way out of the paper: how much of the way is done, how thick it is, and how long its hair and its eyes are. */
  risen = 0;
  full = 0.02;
  fur = 0;
  awake = 0;
  /** How far it turns towards Mo. A paper figure does not turn at all. */
  turned = YAW;
  /** Its place on the paper. */
  sheet: { at: V3; turn: Quat } = { at: [0, 0, 0], turn: REST };
  /** Two eyes and a mouth in the resting body. */
  readonly marks: V3[];
  /** The joint that carries the greeting, and the place on it that touches. */
  grip: { bone: number; tip: V3 };
  /** From the body outwards. One of them greets. */
  private chains: Chain[] = [];
  private greeting!: Chain;
  private readonly tails = new Map<number, Spring3>();
  private readonly paw_ = new Spring3([0, 0, 0], 30);
  private readonly last: number;
  private leap: { from: number; to: number; t: number; high: number } | null = null;
  private clock = 0;
  private readonly bow = new Spring(0, 9, 0.8);
  private readonly press = new Spring(0, 22, 0.34);
  private readonly face_ = new Spring(YAW, 7);
  private readonly shift_ = new Spring3([0, 0, 0], 11);
  private readonly look_ = new Spring3([0, 0.9, 6], 8);
  private readonly lids_ = new Spring(1, 26);
  private readonly smile_ = new Spring(0, 14);
  private short_: V3 = [0, 0, 0];
  private free = 1;
  private tall_ = 0;
  private readonly high = new Spring(0, 11);
  private next = 2;
  private shut = 9;
  private started = false;

  constructor(
    readonly figure: Figure,
    readonly made: Pick<Made, 'bones' | 'deep' | 'held'>,
    big: number,
    dye: [string, string],
  ) {
    super(0);
    this.size = this.grown = big;
    this.rig = new Rig(made.bones);
    this.skin = new Plush(figure, dye);
    this.last = figure.joints.length;
    this.marks = made.bones.slice(this.last).map(({ at }) => at);
    this.core = this.around();
    this.grip = this.first();
    this.arrange();
    this.home = this.x = 0.9;
  }

  // ---- what kind of body this is
  private get joints() {
    return this.figure.joints;
  }
  private parent(i: number) {
    return this.made.bones[i].parent;
  }
  /** The end of a piece that nothing else grows out of, a little on the side of Mo. */
  private end(i: number): V3 {
    const [a, b] = [this.made.bones[i].at, this.joints[i]];
    const way = i ? unit(sub([b.at[0], b.at[1], 0], a)) : ([-1, 0, 0] as V3);
    return along([b.at[0], b.at[1], 0], unit(add(way, [-0.7, 0, 0])), 0.55 * b.r);
  }
  private get leaves() {
    return this.joints.map((_, i) => i).filter((i) => !this.joints.some((b) => b.parent === i));
  }
  /** How far its legs can lift it. */
  private get lift() {
    const feet = this.chains.filter(({ foot }) => foot).map((leg) => leg.long);
    return feet.length ? 0.3 * Math.min(...feet) : 0;
  }
  private isFoot(i: number) {
    const b = this.joints[i];
    return (
      i > 0 &&
      b.at[1] - b.r < 0.05 + 0.05 * this.figure.box[2] &&
      b.at[1] < 0.4 * this.figure.box[2]
    );
  }
  /** The part that would greet by itself: the one that sticks out most towards Mo, and is not a foot. */
  private first() {
    const [left, right, top] = this.figure.box;
    let [best, bone] = [0.05, 0];
    for (const i of this.leaves) {
      if (this.core.has(i) || this.isFoot(i)) continue;
      const [x, y] = this.end(i);
      const score = -x / (right - left) - 0.22 * Math.abs(y - 0.8);
      if (score > best) [best, bone] = [score, i];
    }
    return { bone, tip: bone ? this.end(bone) : this.flank([0, 0.62 * top], 0) };
  }
  /** The side of a piece that faces Mo, at the height where somebody took hold of it. */
  private flank([, y]: [number, number], i: number): V3 {
    const b = this.joints[i];
    const high = b.at[1] + clamp(y - b.at[1], -0.7 * b.r, 0.7 * b.r);
    // A muzzle needs some room below its nose, so a waist does not count.
    const out = this.figure.balls.map(({ at: [u, v], r }) => {
      const off = Math.max(0, high - 0.3 - v, v - high - 0.12);
      return off < r && this.near(u, v, i) ? u - Math.sqrt(r * r - off * off) : 1e3;
    });
    return [Math.min(b.at[0], ...out) + 0.03, high, 0];
  }
  /** Whether a place belongs to the body, or to the piece that is held. */
  private near(x: number, y: number, held: number) {
    let [best, off] = [0, 1e3];
    this.joints.forEach(({ at, r }, i) => {
      const d = Math.hypot(at[0] - x, at[1] - y) - r;
      if (d < off) [best, off] = [i, d];
    });
    return best === held || this.core.has(best);
  }
  /** Cuts the body into chains, each hanging on one that comes before it. */
  private arrange() {
    const taken = new Set([0]);
    const chain = (end: number, tip: V3, at: Spring3, foot = false): Chain => {
      const bones: number[] = [];
      for (let i = end; i > 0 && !taken.has(i); i = this.parent(i)) bones.unshift(i);
      bones.forEach((i) => taken.add(i));
      const points = [...bones.map((i) => this.made.bones[i].at), tip];
      const all = points.slice(1).reduce((sum, p, i) => sum + long(sub(p, points[i])), 0);
      return { bones, tip, at, long: all, foot };
    };
    const tail = (i: number) => {
      const at = this.tails.get(i) ?? new Spring3([0, 0, 0], 12, 0.3);
      this.tails.set(i, at);
      return chain(i, this.end(i), at, this.leaves.includes(i) && this.isFoot(i));
    };
    const { bone, tip } = this.grip;
    const shoulder = this.shoulder(bone);
    const trunk = shoulder ? [tail(shoulder)] : [];
    this.greeting = chain(bone, tip, this.paw_);
    const rest = this.leaves
      .filter((i) => i && !taken.has(i))
      .sort((a, b) => this.depth(b) - this.depth(a));
    this.chains = [...trunk, this.greeting, ...rest.map(tail)];
  }
  private depth(i: number): number {
    return i > 0 ? 1 + this.depth(this.parent(i)) : 0;
  }
  /** The body itself: the thickest piece, and everything around it that is almost as thick. The rest are limbs. */
  private readonly core: Set<number>;
  private around() {
    const { joints } = this;
    const all = new Set([0]);
    joints.forEach((b, i) => {
      const [body, thick] = [joints[0], Math.min(b.r, b.neck * 1.25)];
      if (!i || !all.has(b.parent) || thick < 0.62 * body.r) return;
      // Somebody who is equally thick everywhere has a body in the middle and two ends.
      if (Math.hypot(b.at[0] - body.at[0], b.at[1] - body.at[1]) < 1.25 * (body.r + b.r))
        all.add(i);
    });
    return all;
  }
  /** The first piece of the body on the way from a limb. */
  private shoulder(bone: number) {
    let i = bone;
    while (!this.core.has(i)) i = this.parent(i);
    return i;
  }
  /** How long the part is that greets. A whole body counts as its own height. */
  get arm() {
    const { greeting } = this;
    return greeting.bones.length ? greeting.long : 0.7 * this.figure.box[2];
  }
  /** How fast it can follow: twice the length, half the speed. */
  private get quick() {
    return clamp(9.5 / this.arm, 6.5, 44);
  }
  /** Seconds that the part stays behind a moving hand. */
  get late() {
    return (2 / this.quick) * Math.sqrt(this.size);
  }

  // ---- places in the world
  private at(p: V3): V3 {
    const { bones, weights } = this.skin.held([[p[0], p[1]]])[0];
    return bones.reduce<V3>((sum, b, i) => along(sum, this.rig.at(b, p), weights[i]), [0, 0, 0]);
  }
  override get reach() {
    const { bone, tip } = this.grip;
    return this.rig.at(bone, tip);
  }
  private get carrier() {
    const [a, b] = this.marks;
    return this.skin.held([[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]])[0].bones[0];
  }
  override get face() {
    return this.at(this.marks[2]);
  }
  override get head() {
    const b = this.joints[this.figure.face];
    return this.rig.at(this.figure.face, [b.at[0], b.at[1], 0]);
  }
  override get belly() {
    return this.rig.at(0, this.made.bones[0].at);
  }
  override get ear() {
    return this.head;
  }
  override get open() {
    return this.rig.scale[this.last][1];
  }
  override get hopping() {
    return this.leap !== null || this.risen < 1;
  }
  get standing() {
    return this.risen >= 1;
  }
  /** Every joint as a ball, where it is now. */
  get balls(): { at: V3; r: number; bone: number }[] {
    return this.joints.map(({ at, r }, bone) => ({
      at: this.rig.at(bone, [at[0], at[1], 0]),
      r,
      bone,
    }));
  }
  /** The eyes in the world, and how large they are. */
  get eyes(): { at: V3; r: number }[] {
    const r = EYE(this.joints[this.figure.face].r);
    return this.marks.slice(0, 2).map((p) => ({ at: this.at(p), r }));
  }
  get mouth() {
    return this.at(this.marks[2]);
  }
  /** A small jump on the spot, for a new coat. */
  shiver() {
    this.press.speed += 9;
  }
  /** The points of its edge, where they are now. */
  outline(): V3[] {
    return this.figure.rim.map(([x, y], i) => {
      const { bones, weights } = this.made.held[i];
      return bones.reduce<V3>(
        (sum, b, k) => along(sum, this.rig.at(b, [x, y, 0]), weights[k]),
        [0, 0, 0],
      );
    });
  }
  /** Where the greeting part is when it stands at home and nothing happens. */
  get rest(): V3 {
    const { tip } = this.grip;
    const [x, y, z] = spin(turn(Y, this.turned), tip);
    return [this.home + x, Math.max(0.08, y), z];
  }
  /** Goes to stand where the part at rest is `gap` away from Mo's nose. */
  settle(nose: V3, gap: number) {
    const { grip } = this;
    this.grip = this.first();
    this.home = 0;
    const [x] = this.rest;
    this.home = Math.max(nose[0] + gap - x, nose[0] + 0.62 - this.figure.box[0]);
    this.grip = grip;
  }
  /** Somebody who greets with a part on the far side turns around for it. */
  private get swung() {
    const [left, right] = this.figure.box;
    return this.turned - 0.9 * clamp((2 * this.grip.tip[0]) / (right - left), 0, 1);
  }
  /**
   * All the other pieces that could run into a face at this height: how far they are in front of the feet, and how high. A
   * whole body that says hello may touch wherever it likes.
   */
  private others(high: number) {
    const { bones } = this.greeting;
    const about = turn(Y, this.swung);
    return this.joints.flatMap(({ at: [x, y], r }, i) =>
      !bones.length || bones.includes(i) || y - r > high + 0.15 || y + r < high - 0.4
        ? []
        : [{ out: r - spin(about, [x, y, 0])[0], high: y }],
    );
  }
  /** Where to stand so that the part reaches `goal` with its arm almost straight, and nothing else gets there first. */
  stand(goal: V3) {
    const { greeting: first } = this;
    const about = turn(Y, this.swung);
    const [tx, ty] = spin(about, this.grip.tip);
    if (!first.bones.length) return goal[0] - tx;
    const [sx, sy, sz] = spin(about, this.made.bones[first.bones[0]].at);
    const off = Math.min(
      Math.hypot(goal[1] - Math.max(sy, ty * 0.5), goal[2] - sz),
      0.85 * first.long,
    );
    return Math.max(
      goal[0] + Math.sqrt(first.long ** 2 - off ** 2) * 0.82 - sx,
      ...this.others(goal[1]).map(({ out }) => goal[0] + out + 0.05),
    );
  }

  /** A part can only go as high and as low as it is long. */
  within([x, y, z]: V3): V3 {
    const { greeting, grip } = this;
    const tip = grip.tip[1];
    const [low, high] = greeting.bones.length
      ? [-0.92, 1.02].map((k) => this.made.bones[greeting.bones[0]].at[1] + k * greeting.long)
      : [0.7 * tip, 1.3 * tip];
    return [x, clamp(y, Math.max(0.1, Math.min(low, tip)), Math.max(high, tip)), z];
  }

  /** Takes hold of the piece at a place in the resting body. */
  hold(bone: number, [x, y]: [number, number]) {
    const was = this.greeting;
    const end = was.bones[was.bones.length - 1];
    if (this.leaves.includes(end)) {
      const spring = this.tails.get(end) ?? new Spring3([0, 0, 0], 12, 0.3);
      spring.shift(this.paw_.at);
      this.tails.set(end, spring);
    }
    const leaf = this.leaves.includes(bone) && !this.core.has(bone);
    const b = this.joints[bone];
    const a = this.made.bones[bone].at;
    const out =
      leaf && Math.hypot(x - a[0], y - a[1]) > 0.5 * Math.hypot(b.at[0] - a[0], b.at[1] - a[1]);
    this.grip = { bone, tip: out ? this.end(bone) : this.flank([x, y], bone) };
    this.arrange();
    this.paw_.shift(this.reach);
    this.paw_.parts.forEach((p) => (p.speed = 0));
  }
  /** Takes over a grip that another body has. */
  take(grip: { bone: number; tip: V3 }) {
    this.grip = grip;
    this.arrange();
  }
  /** The piece under a ray, and where in the resting body it was met. */
  touch(eye: V3, ray: V3, slack = 0): { bone: number; at: [number, number]; off: number } | null {
    let best: { bone: number; at: [number, number]; off: number } | null = null;
    this.joints.forEach((b, i) => {
      // Every piece reaches from its middle to the one it grows out of.
      const ends: V3[] = [
        this.rig.at(i, [b.at[0], b.at[1], 0]),
        i ? this.rig.place[i] : this.belly,
      ];
      for (let k = 0; k <= 4; k++) {
        const middle = between(ends[0], ends[1], k / 4);
        const to = sub(middle, eye);
        const d = dot(to, ray);
        const off = Math.sqrt(Math.max(0, dot(to, to) - d * d)) - b.r;
        if (off > slack || (best && off >= best.off)) continue;
        // Back into the resting body, on the plane of the drawing.
        const local = spin(
          [-this.rig.turn[i][0], -this.rig.turn[i][1], -this.rig.turn[i][2], this.rig.turn[i][3]],
          sub(along(eye, ray, d), this.rig.place[i]),
        );
        const from = this.made.bones[i].at;
        best = { bone: i, at: [from[0] + local[0], from[1] + local[1]], off };
      }
    });
    return best;
  }
  /** Moves an eye or the mouth over the skin until it is under a ray. */
  place(which: number, eye: V3, ray: V3) {
    const { skin, rig } = this;
    let [x, y] = this.marks[which];
    const lift = which < 2 ? 0.45 * EYE(this.joints[this.figure.face].r) : 0.012;
    for (let round = 0; round < 7; round++) {
      const p: V3 = [x, y, skin.front(x, y) + lift];
      const now = this.at(p);
      const miss = sub(along(eye, ray, dot(sub(now, eye), ray)), now);
      const [a, b, c, d] = rig.turn[skin.held([[x, y]])[0].bones[0]];
      const [dx, dy] = spin([-a, -b, -c, d], miss);
      // No farther than there is something behind it.
      let k = 1;
      while (k > 0.05 && skin.front(x + dx * k, y + dy * k) < 0.02) k *= 0.6;
      if (k <= 0.05) break;
      [x, y] = [x + dx * k, y + dy * k];
    }
    this.marks[which] = [x, y, skin.front(x, y) + lift];
  }

  // ---- how it moves
  override go(x: number, high = 0.11) {
    if (this.leap || Math.abs(x - this.x) < 0.02) return;
    this.leap = { from: this.x, to: x, t: 0, high };
  }

  override step(seconds: number, mood: Mood, paw: V3 | null, held: boolean) {
    const { rig, figure, made } = this;
    this.clock += seconds;
    const t = this.clock;
    const dt = seconds / Math.sqrt(this.size);
    this.fear = mood.fear;
    const top = figure.box[2];
    const landed = ease(0.94, 1, this.risen);

    let [up, crouch] = [0, 0];
    if (this.leap) {
      const { leap } = this;
      leap.t += dt / 0.36;
      const air = clamp((leap.t - 0.22) / 0.56, 0, 1);
      crouch = 0.9 * ease(0, 0.18, leap.t) * (1 - ease(0.2, 0.34, leap.t));
      up = 4 * leap.high * air * (1 - air);
      this.x = mix(leap.from, leap.to, ease(0.12, 0.88, leap.t));
      if (air >= 1 && this.press.speed > -20) this.press.speed += 16 * dt * 30;
      if (leap.t >= 1) this.leap = null;
    }

    const { greeting } = this;
    const about = turn(
      Y,
      this.face_.step((paw ? this.swung : this.turned) - 0.1 * mood.eager + 0.1 * mood.fear, dt),
    );
    // First the part stretches, then the body leans, and then it goes along, but not into a face.
    const root = made.bones[0].at;
    const shoulder = greeting.bones.length ? made.bones[greeting.bones[0]].at : this.grip.tip;
    const leant = (k: number) => then(turn(Z, k * 0.8), then(about, turn(X, k * 0.5)));
    const free = paw
      ? this.others(paw[1]).map((o) => ({ by: this.x - o.out - paw[0] - 0.02, high: o.high }))
      : [];
    const most = Math.min(
      greeting.bones.length ? 0.33 : 0.16,
      ...free.map(({ by, high }) => by / Math.max(0.16, 0.8 * high)),
    );
    let far = 0;
    // Somebody in the air leans for the place where they will land.
    const soon: V3 = [this.leap?.to ?? this.x, 0, 0];
    for (let i = 0; paw && i < 5; i++) {
      const over = long(sub(paw, add(soon, spin(leant(far), shoulder)))) - 0.86 * greeting.long;
      far = clamp(far + over / Math.max(0.35, shoulder[1]), 0, Math.max(0, most));
    }
    const lean = this.bow.step(far + 0.04 * mood.eager - 0.17 * mood.fear, dt);
    this.free = Math.max(0, Math.min(1, ...free.map(({ by, high }) => by - 0.8 * lean * high)));
    const press = this.press.step(crouch + 0.45 * mood.fear, dt);
    const breath = Math.sin(t * (2.3 / Math.sqrt(this.size))) * 0.5 + 0.5;
    const flat =
        (1 - 0.1 * press + 0.012 * breath) * (1 + (0.55 * this.high.step(this.tall_, dt)) / top),
      wide = 1 + 0.05 * press - 0.004 * breath;
    const tilt = leant(lean);
    const stand = add(
      add([this.x, up, 0], spin(tilt, [root[0], root[1] * flat, 0])),
      this.shift_.step(this.short_, dt),
    );
    // Between the paper and the clearing it is a bit of both.
    const e = ease(0, 1, this.risen);
    const arc = 4 * this.risen * (1 - this.risen);
    const { sheet } = this;
    rig.place[0] = add(between(add(sheet.at, spin(sheet.turn, root)), stand, e), [
      0,
      0.34 * arc,
      0.12 * arc,
    ]);
    rig.turn[0] = blend(sheet.turn, tilt, e);
    const thick = this.full;
    for (let i = 0; i < this.last; i++) rig.scale[i] = [1, 1, thick];
    rig.scale[0] = [mix(1, wide, e), mix(1, flat, e), mix(1, wide, e) * thick];
    rig.pull[0] = [Y, 1];

    for (const chain of this.chains)
      if (chain === greeting) this.greets(paw, held, mood, landed, dt);
      else this.follows(chain, mood, up, landed, dt);

    // ---- the face
    const carrier = this.carrier;
    const seen = this.look_.step(mood.look, dt);
    if (carrier && !greeting.bones.includes(carrier)) {
      const base = rig.turn[this.parent(carrier)];
      const ahead = facing(along(unit(sub(seen, rig.place[carrier])), mood.audience, 0.8));
      const d = Math.abs(
        ahead[0] * base[0] + ahead[1] * base[1] + ahead[2] * base[2] + ahead[3] * base[3],
      );
      const angle = 2 * Math.acos(clamp(d, 0, 1));
      const turned = then(blend(base, ahead, clamp(0.5 / Math.max(angle, 0.5), 0, 1) * landed), [
        -base[0],
        -base[1],
        -base[2],
        base[3],
      ]);
      this.twist(carrier, turned);
    }
    this.joy = this.smile_.step(mood.joy > 0.55 ? 1 : 0, dt);
    this.shut += dt;
    this.next -= dt;
    if (this.next < 0) [this.shut, this.next] = [0, 2 + 3.2 * Math.random()];
    const k = this.shut / 0.2;
    const blink = k > 1 ? 1 : 1 - ease(0, 0.35, k) * (1 - ease(0.5, 1, k));
    const lids = clamp(
      this.lids_.step(Math.min(blink, 1 - 0.8 * this.joy) * (1 + 0.16 * mood.fear), dt),
      0.12,
      1.25,
    );
    this.marks.forEach((p, i) => {
      const bone = this.last + i;
      const { bones } = this.skin.held([[p[0], p[1]]])[0];
      rig.place[bone] = this.at(p);
      // A face on a round body looks a little to its own side.
      rig.turn[bone] = rig.turn[bones[0]];
      const grown = this.awake;
      rig.scale[bone] =
        i < 2
          ? [(1 + 0.1 * mood.fear) * grown, lids * grown, thick * grown]
          : [
              (1 + 0.3 * mood.joy - 0.35 * mood.fear) * grown,
              (1 + 0.4 * mood.joy) * grown,
              thick * grown,
            ];
    });
    rig.settle(seconds, 1, [this.x, 0, 0], 17, 0.42);
    this.calmed();
    this.started = true;
  }
  /** Long limbs move so fast that their hair would be blown right into the skin. It lies flat at the most. */
  private calmed() {
    const { now, late } = this.rig;
    this.joints.forEach(({ at: [x, y] }, i) => {
      const o = i * 12;
      const off = [0, 4, 8].map((r) => {
        const [a, b, , d] = [0, 1, 2, 3].map((k) => late[o + r + k] - now[o + r + k]);
        return a * x + b * y + d;
      });
      const k = Math.min(1, 0.036 / Math.max(1e-6, Math.hypot(...off)));
      if (k < 1) for (let j = o; j < o + 12; j++) late[j] = now[j] + (late[j] - now[j]) * k;
    });
  }

  /** The part that says hello goes where the hand is, as fast as its length allows. */
  private greets(paw: V3 | null, held: boolean, mood: Mood, landed: number, dt: number) {
    const { rig, greeting, lift } = this;
    const { quick } = this;
    const { bones, tip } = greeting;
    const limb = bones.length ? this.row(greeting) : null;
    const wait = limb ? limb[limb.length - 1] : rig.at(this.grip.bone, tip);
    const want = paw ?? add(wait, [0, 0.03 * mood.eager * greeting.long, 0]);
    if (!this.started) this.paw_.shift(want);
    const at = this.paw_.step(
      want,
      dt,
      held ? quick : paw ? quick * 0.5 : Math.min(10, quick * 0.35),
    );
    const goal = between(wait, [at[0], Math.max(0.07, at[1]), at[2]], landed);
    if (paw && landed) {
      // When the part is too short, the body goes along.
      const from = limb ? limb[0] : wait;
      const missing = add(sub(paw, from), this.shift_.at);
      const reach = bones.length ? 1.12 * greeting.long : 0.06;
      const [x, y, z] = mul(unit(missing), clamp(long(missing) - reach, 0, 0.3 * this.size));
      // Only legs can lift a body off the ground. What they are too short for, the body stretches.
      this.short_ = [Math.max(-this.free, x), clamp(y, -0.04, lift), z];
      this.tall_ = Math.max(0, y - lift);
    } else {
      this.short_ = [0, 0, 0];
      this.tall_ = 0;
    }
    if (bones.length) return this.solve(greeting, goal, 1.3, true);
    // A whole body greets by growing towards the other one.
    const q = rig.turn[this.grip.bone];
    const off = sub(goal, wait);
    const top = this.figure.box[2];
    const far = clamp(long(off), 0, 0.5 * top);
    if (far > 1e-3)
      rig.pull[this.grip.bone] = [
        unit(spin([-q[0], -q[1], -q[2], q[3]], unit(off))),
        1 + 0.42 * (far / (0.5 * top + 0.2)),
      ];
  }
  /** Everything else keeps its foot on the ground, or swings behind. */
  private follows(chain: Chain, mood: Mood, up: number, landed: number, dt: number) {
    const { clock: t } = this;
    const [first] = chain.bones;
    const row = this.row(chain);
    const rest = row[row.length - 1];
    if (chain.foot) {
      const [dx, dy, dz] = spin(turn(Y, this.turned), chain.tip);
      const down = between(rest, [this.x + dx, dy + up, dz], landed);
      if (!this.started) chain.at.shift(down);
      const [x, y, z] = chain.at.step(down, dt, 32);
      return this.solve(chain, [x, landed ? Math.max(dy, y) : y, z], 1.35, false);
    }
    const { long: l } = chain;
    // Up when it is curious, down when it is afraid, and waving at its own pace when it is happy.
    const lift = (0.1 * mood.eager + 0.1 * mood.joy - 0.42 * mood.fear) * l;
    const wave = Math.sin(t * clamp(6 / l, 5, 17) + first) * 0.13 * mood.joy * l;
    const idle = Math.sin(t * clamp(1.4 / l, 0.9, 2.6) + first * 1.7) * 0.022 * l;
    const wished = add(rest, mul([wave + idle, lift + 0.4 * wave, -0.25 * mood.fear * l], landed));
    if (!this.started) chain.at.shift(wished);
    let lag = sub(chain.at.step(wished, dt, clamp(8.5 / l, 7, 32)), wished);
    const most = 0.5 * l;
    if (long(lag) > most) {
      lag = mul(lag, most / long(lag));
      chain.at.shift(add(wished, lag));
    }
    this.solve(chain, add(wished, lag), 1.12, false);
  }

  /** Turns one joint and everything that grows out of it. */
  private twist(bone: number, q: Quat) {
    const { rig } = this;
    const pivot = rig.place[bone];
    const all = new Set([bone]);
    for (let i = bone + 1; i < this.last; i++) if (all.has(this.parent(i))) all.add(i);
    for (const i of all) {
      rig.place[i] = add(pivot, spin(q, sub(rig.place[i], pivot)));
      rig.turn[i] = then(q, rig.turn[i]);
    }
  }
  /** Where a row of joints is if only the piece it hangs on has moved. A body that stretches does not stretch its limbs. */
  private row({ bones, tip }: Chain): V3[] {
    const { rig, made } = this;
    const base = this.parent(bones[0]);
    const [first, ...others] = [...bones.map((i) => made.bones[i].at), tip];
    const from = rig.at(base, first);
    return [from, ...others.map((p) => add(from, spin(rig.turn[base], sub(p, first))))];
  }
  private solve(chain: Chain, goal: V3, most: number, round: boolean) {
    const { rig, made } = this;
    const { bones, tip } = chain;
    const base = this.parent(bones[0]);
    const points = [...bones.map((i) => made.bones[i].at), tip];
    const rest = this.row(chain);
    const middle = this.belly,
      thick = this.joints[0].r;
    const clear = (p: V3, i: number): V3 => {
      const off = sub(p, middle);
      // Nothing has to be farther away than it is by itself.
      const room = Math.min(
        0.8 * thick + 0.6 * this.joints[bones[Math.min(i, bones.length - 1)]].r,
        long(sub(rest[i], middle)),
      );
      const d = long(off);
      // Around the body, on the side where everybody can see it.
      return d < room
        ? add(middle, mul(unit([off[0], off[1], Math.max(off[2], 0) + 0.06]), room))
        : p;
    };
    const at = bend(rest, goal, most, [0.1, -0.8, 0.5], round && base === 0 ? clear : undefined);
    let before = rig.turn[base];
    bones.forEach((b, i) => {
      const u = sub(points[i + 1], points[i]);
      const way = sub(at[i + 1], at[i]);
      const l = long(u);
      rig.place[b] = at[i];
      rig.turn[b] = l > 1e-4 ? then(swing(spin(before, u), way), before) : before;
      rig.pull[b] = l > 1e-4 ? [unit(u), clamp(long(way) / l, 0.75, 1.45)] : [Y, 1];
      before = rig.turn[b];
    });
  }
}
