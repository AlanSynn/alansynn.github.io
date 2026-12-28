// The two performers. Each one is told what it wants (reach there, look at that, be startled) and works out the rest of its
// body by itself: weight, breath, ears, blinks and the bag.
import * as B from './bori';
import * as M from './mo';
import {
  Spring,
  Spring3,
  add,
  along,
  between,
  blend,
  clamp,
  ease,
  facing,
  mix,
  mul,
  spin,
  sub,
  then,
  turn,
  unit,
  type Quat,
  type V3,
} from './math';
import { Rig } from './rig';

const X: V3 = [1, 0, 0],
  Y: V3 = [0, 1, 0],
  Z: V3 = [0, 0, 1];

/** Eyes that close now and then, by themselves. */
class Blink {
  private next = 1.4;
  private t = 9;
  constructor(
    private readonly slow: number,
    private readonly every: number,
  ) {}
  step(seconds: number) {
    this.t += seconds;
    this.next -= seconds;
    if (this.next < 0) {
      this.t = 0;
      this.next = Math.random() < 0.2 ? this.slow * 1.6 : this.every * (0.6 + 0.9 * Math.random());
    }
    const k = this.t / this.slow;
    return k > 1 ? 1 : 1 - ease(0, 0.35, k) * (1 - ease(0.5, 1, k));
  }
}

export interface Mood {
  /** Where to look. */
  look: V3;
  /** From 0 to 1: startled, delighted, curious. */
  fear: number;
  joy: number;
  eager: number;
  /** The direction of the audience. Actors half turn to it, so that their faces stay readable. */
  audience: V3;
}

/** How far the head can be turned away from the chest. */
const within = (chest: Quat, want: Quat, most: number): Quat => {
  const d = Math.abs(
    chest[0] * want[0] + chest[1] * want[1] + chest[2] * want[2] + chest[3] * want[3],
  );
  const angle = 2 * Math.acos(clamp(d, 0, 1));
  return angle > most ? blend(chest, want, most / angle) : want;
};

export class Bori {
  readonly rig = new Rig(B.joints);
  /** How big it is, and how big it is about to be. Everything it does by itself gets slower with its size. */
  size = 1;
  grown = 1;
  joy = 0;
  fear = 0;
  /** 1 while it hides behind the bag. */
  hidden = 0;
  protected hop: { from: number; to: number; t: number; high: number } | null = null;
  private time = 0;
  private readonly yaw = new Spring(-0.8, 7);
  private readonly lean = new Spring(0, 9, 0.8);
  private readonly squash = new Spring(0, 24, 0.34);
  protected readonly look = new Spring3([0, 0.9, 6], 9);
  private readonly tilt = new Spring(0, 7, 0.8);
  private readonly ears = new Spring(0, 11, 0.6);
  private readonly shield = new Spring(0, 11, 0.85);
  private readonly lids = new Spring(1, 26);
  private readonly smile = new Spring(0, 14);
  protected readonly paw = new Spring3([0.5, 0.4, 0.3], 40);
  protected readonly tips = [new Spring3([0, 1.5, 0], 20, 0.26), new Spring3([0, 1, 0], 21, 0.36)];
  protected readonly bag = new Spring3([0, 0.2, 0], 13, 0.22);
  protected readonly body = new Spring(1, 13, 0.32);
  private readonly step_ = new Spring3([0, 0, 0], 11);
  private short: V3 = [0, 0, 0];
  private readonly blink = new Blink(0.2, 3.4);
  private fresh = true;

  constructor(public x: number) {}

  get hopping() {
    return this.hop !== null;
  }
  /** Hops to another place, if it stands still. */
  go(x: number, high = 0.11) {
    if (this.hop || Math.abs(x - this.x) < 0.02) return;
    this.hop = { from: this.x, to: x, t: 0, high };
  }
  /** From its own scale to the world, and back. */
  protected out = (p: V3): V3 => [
    this.x + (p[0] - this.x) * this.size,
    p[1] * this.size,
    p[2] * this.size,
  ];
  protected own = (p: V3): V3 => [
    this.x + (p[0] - this.x) / this.size,
    p[1] / this.size,
    p[2] / this.size,
  ];
  /** Places in the world: the tip of the greeting paw, the paw at rest, the nose, the middle of the head. */
  get reach() {
    return this.out(this.rig.at(B.ARM_FAR + 1, B.PAW[0]));
  }
  get face() {
    return this.out(this.rig.at(B.HEAD, [0, 0.77, 0.34]));
  }
  get head() {
    return this.out(this.rig.at(B.HEAD, [0, 0.82, 0.02]));
  }
  get belly() {
    return this.out(this.rig.at(B.HIPS, [0, 0.36, 0]));
  }
  get ear() {
    return this.out(this.rig.at(B.EAR_UP + 2, B.EAR_TIPS[0]));
  }

  step(seconds: number, mood: Mood, paw: V3 | null, held: boolean, hide: number) {
    const { rig } = this;
    this.time += seconds;
    // It grows like something soft. A bigger body needs longer for the same move.
    this.size = this.body.step(this.grown, seconds);
    const dt = seconds / Math.sqrt(this.size);
    const t = this.time;
    this.fear = mood.fear;
    this.hidden = this.shield.step(hide, dt);

    // Hopping: down, up and over, down again.
    let [up, feet] = [0, 0];
    let crouch = 0;
    if (this.hop) {
      const { hop } = this;
      hop.t += dt / 0.36;
      const air = clamp((hop.t - 0.22) / 0.56, 0, 1);
      crouch = 0.9 * ease(0, 0.18, hop.t) * (1 - ease(0.2, 0.34, hop.t));
      up = 4 * hop.high * air * (1 - air);
      feet = up;
      this.x = mix(hop.from, hop.to, ease(0.12, 0.88, hop.t));
      if (air >= 1 && this.squash.speed > -20) this.squash.speed += 16 * dt * 30;
      if (hop.t >= 1) this.hop = null;
    }
    const goal = paw && this.own(paw);
    const far = goal ? Math.hypot(goal[0] - (this.x - 0.2), goal[1] - 0.5) : 0;
    const lean = this.lean.step(
      clamp((far - 0.27) * 1.5, 0, 0.55) + 0.05 * mood.eager - 0.2 * mood.fear + 0.1 * this.hidden,
      dt,
    );
    const press = this.squash.step(
      crouch + 0.35 * mood.fear * (1 - this.hidden) + 0.5 * this.hidden,
      dt,
    );
    const yaw = this.yaw.step(-0.62 - 0.12 * mood.eager + 0.1 * mood.fear, dt);

    const breath = Math.sin(t * 2.3) * 0.5 + 0.5;
    const flat = 1 - 0.1 * press,
      wide = 1 + 0.05 * press;
    rig.scale[B.HIPS] = [wide, flat, wide];
    rig.scale[B.CHEST] = [
      wide * (1 + 0.012 * breath),
      flat * (1 + 0.012 * breath),
      wide * (1 + 0.02 * breath),
    ];
    const about = turn(Y, yaw);
    rig.turn[B.HIPS] = then(about, turn(X, lean * 0.42));
    // The whole body goes along when the arm alone is too short.
    const shift = add(spin(about, [0, 0, lean * 0.12]), this.step_.step(this.short, dt));
    rig.place[B.HIPS] = [
      this.x + shift[0],
      0.2 * flat + up + 0.002 * breath + Math.max(0, shift[1]) * 0.5,
      shift[2],
    ];
    rig.local[B.CHEST] = then(
      turn(X, lean * 0.6 - 0.05 * this.hidden),
      turn(Z, 0.02 * Math.sin(t * 0.9)),
    );
    rig.follow(B.CHEST);

    // The head arrives a little later than the body, and keeps looking where it looked.
    rig.follow(B.HEAD);
    const head = rig.at(B.HEAD, [0, 0.82, 0]);
    const seen = this.look.step(this.own(mood.look), dt);
    const tilt = this.tilt.step(0.13 * mood.eager * (1 - mood.fear) - 0.05 + 0.12 * mood.joy, dt);
    const ahead = facing(along(unit(sub(seen, head)), mood.audience, 0.72));
    rig.turn[B.HEAD] = then(
      within(rig.turn[B.CHEST], ahead, 0.95),
      then(turn(Z, tilt), turn(X, 0.16 * this.hidden + 0.05 * press)),
    );
    rig.scale[B.HEAD] = [1 + 0.02 * press, 1 - 0.03 * press, 1 + 0.02 * press];

    // Ears: forward when curious, flat when startled. Whoever pulls at one gets the ear first and then the rabbit.
    const pulled = clamp(this.grown / this.size, 0.85, 1.3);
    for (let k = 0; k < 3; k++) rig.pull[B.EAR_UP + k] = [Y, pulled];
    const ears = this.ears.step(
      0.55 * mood.eager + 0.45 * mood.joy - 1.25 * mood.fear - 0.5 * this.hidden,
      dt,
    );
    const [open, shut] = [Math.max(0, ears), Math.max(0, -ears)];
    const flick = Math.max(0, Math.sin(t * 0.77) - 0.985) * 24 * Math.sin(t * 40);
    rig.local[B.EAR_UP] = then(
      turn(X, 0.24 * open - 0.62 * shut),
      turn(Z, 0.1 * shut + 0.12 * flick),
    );
    rig.local[B.EAR_UP + 1] = turn(X, 0.1 * open - 0.42 * shut);
    rig.local[B.EAR_UP + 2] = turn(X, 0.08 * open - 0.34 * shut);
    // This one never stands up, however happy its owner is.
    rig.local[B.EAR_DOWN] = then(turn(Z, 0.1 * open - 0.2 * shut), turn(X, -0.5 * shut));
    rig.local[B.EAR_DOWN + 1] = turn(Z, 0.05 * open - 0.12 * shut);
    for (const [k, ear, tip] of [
      [0, B.EAR_UP, B.EAR_TIPS[0]],
      [1, B.EAR_DOWN, B.EAR_TIPS[1]],
    ] as [number, number, V3][]) {
      const bones = [ear, ear + 1, ear + 2];
      for (const bone of bones) rig.follow(bone);
      if (this.fresh) this.tips[k].shift(rig.at(ear + 2, tip));
      rig.sway(bones, tip, this.tips[k], dt, k ? 0.13 : 0.24);
    }

    // The bag hangs from the hip on its strap, or both paws hold it up in front of the face.
    const h = this.hidden;
    const hip = rig.at(B.HIPS, B.joints[B.BAG].at),
      shield = rig.at(B.CHEST, [0.0, 0.885, 0.4]);
    const low = add(hip, [0, -0.2, 0]);
    if (this.fresh) this.bag.shift(low);
    const swung = this.bag.step(low, dt);
    rig.place[B.BAG] = between(hip, shield, ease(0, 1, h));
    const upright = then(about, turn(Y, B.BAG_TURN));
    const tipped = sub(swung, low);
    const sway = then(
      turn(Z, clamp(tipped[0] * 3.2, -0.7, 0.7)),
      turn(X, clamp(-tipped[2] * 3.2, -0.7, 0.7)),
    );
    rig.turn[B.BAG] = blend(
      then(sway, upright),
      then(rig.turn[B.CHEST], turn(X, -0.15)),
      ease(0, 1, h),
    );

    // Arms. The far one greets, the near one holds on to the strap.
    rig.follow(B.ARM_FAR);
    rig.follow(B.ARM_NEAR);
    const rest = rig.at(B.CHEST, [
      -0.33,
      0.335 + 0.05 * mood.eager + 0.1 * mood.fear,
      0.2 + 0.06 * mood.eager,
    ]);
    const cover = (side: number): V3 =>
      add(rig.place[B.BAG], spin(rig.turn[B.BAG], [side * 0.15, -0.16, 0.015]));
    const want = between(goal ?? rest, cover(-1), ease(0.1, 0.9, h));
    if (this.fresh) this.paw.shift(want);
    const at = this.paw.step(want, dt, held ? 44 : goal ? 20 : 9);
    const left = goal && add(sub(goal, rig.place[B.ARM_FAR]), this.step_.at);
    this.short = left ? mul(unit(left), clamp(Math.hypot(...left) - 0.33, 0, 0.24)) : [0, 0, 0];
    // Paws do not go through the ground.
    rig.bend(
      B.ARM_FAR,
      B.PAW[0],
      [at[0], Math.max(0.1, at[1]), at[2]],
      spin(rig.turn[B.CHEST], [-0.8, -0.7, -0.35]),
      1.3,
    );
    const hold = add(rig.at(B.CHEST, B.HOLD), spin(rig.turn[B.CHEST], [0.03, 0.01, 0.055]));
    rig.bend(
      B.ARM_NEAR,
      B.PAW[1],
      between(hold, cover(1), ease(0.1, 0.9, h)),
      spin(rig.turn[B.CHEST], [0.9, -0.55, -0.1]),
      1.3,
    );

    for (const [k, foot] of [B.FOOT_FAR, B.FOOT_NEAR].entries()) {
      const { at } = B.joints[foot];
      const lift = Math.max(0, feet - 0.012 * k);
      const [dx, , dz] = spin(about, at);
      rig.place[foot] = [this.x + dx, at[1] + lift, dz];
      rig.turn[foot] = then(
        about,
        turn(X, this.hop ? 0.5 * Math.sin(clamp(this.hop.t, 0, 1) * Math.PI) : 0),
      );
    }
    rig.local[B.TAIL] = turn(Y, 0.35 * Math.sin(t * 19) * mood.joy);
    rig.follow(B.TAIL);

    this.joy = this.smile.step(mood.joy > 0.55 ? 1 : 0, dt);
    const lids = this.lids.step(
      Math.min(this.blink.step(dt), 1 - 0.8 * this.joy) * (1 + 0.16 * mood.fear),
      dt,
    );
    for (const eye of [B.EYE_FAR, B.EYE_NEAR]) {
      rig.scale[eye] = [1 + 0.1 * mood.fear, clamp(lids, 0.12, 1.25), 1];
      rig.follow(eye);
    }
    rig.scale[B.MOUTH] = [1 + 0.35 * mood.joy - 0.4 * mood.fear, 1 + 0.5 * mood.joy, 1];
    rig.follow(B.MOUTH);
    rig.settle(seconds, this.size, [this.x, 0, 0], 17, 0.42);
    this.fresh = false;
  }
  get open() {
    return this.rig.scale[B.EYE_NEAR][1];
  }
}

export class Mo {
  readonly rig = new Rig(M.joints);
  fear = 0;
  joy = 0;
  private time = 0;
  protected readonly point: Spring3;
  private readonly look = new Spring3([4, 0.6, 1.8], 6);
  private readonly tilt = new Spring(0, 4, 0.8);
  private readonly ears = new Spring(0, 9, 0.7);
  private readonly lean = new Spring(0, 4, 0.9);
  private readonly lids = new Spring(1, 20);
  private readonly smile = new Spring(0, 8);
  private readonly tips = [new Spring3([0, 1, 0], 13, 0.3), new Spring3([0, 1, 0], 13, 0.3)];
  private readonly blink = new Blink(0.42, 5);
  private fresh = true;

  constructor(public home: V3) {
    this.point = new Spring3(home, 5);
  }
  get nose() {
    return this.point.at;
  }
  get speed() {
    return this.point.speed;
  }
  get head() {
    return this.rig.at(M.HEAD, [0, 0.02, M.NECK_LONG + 0.28]);
  }
  get crown() {
    return this.rig.at(M.HEAD, [0, 0.36, M.NECK_LONG + 0.28]);
  }
  get throat() {
    return this.rig.place[M.HEAD - 1];
  }

  /** `heavy` is how quickly the nose follows `goal`: small numbers for a head that weighs a ton. */
  step(seconds: number, mood: Mood, goal: V3, heavy: number, calm = 1) {
    const { rig } = this;
    this.time += seconds;
    const t = this.time;
    const breath = Math.sin(t * 1.15);
    this.fear = mood.fear;
    const nose = this.point.step(
      [goal[0] + 0.004 * breath, goal[1] + 0.012 * breath, goal[2]],
      seconds,
      heavy,
    );

    const seen = this.look.step(mood.look, seconds);
    const way = unit(along(unit(sub(seen, add(nose, [-0.6, 0.05, 0]))), mood.audience, 0.46));
    const tilt = this.tilt.step(-0.17 * mood.eager * (1 - mood.fear) - 0.1 * mood.joy, seconds);
    const face = then(facing(way), turn(Z, tilt));
    const head = sub(nose, spin(face, [0, 0.03, M.NOSE]));
    const lean = this.lean.step(
      clamp((nose[0] - this.home[0]) * 0.32, -0.16, 0.3) - 0.12 * mood.fear,
      seconds,
    );
    // Its shoulders are behind and above the place where the nose rests.
    const base = add(this.home, [lean - 1.53, 0.62 + 0.018 * breath - 0.12 * lean, -0.4]);
    const chord = unit(sub(head, base));
    const last = unit(add(add(mul(chord, 0.75), mul(way, 0.45)), [0, -0.42 * (1 - mood.fear), 0]));
    M.reach(
      rig,
      base,
      then(turn(Z, -0.1 * lean), turn(Y, Math.PI / 2)),
      unit([0.75 - 0.55 * mood.fear, 0.66, 0.1]),
      head,
      face,
      last,
    );
    rig.scale[M.BODY] = [1 + 0.012 * breath, 1 + 0.016 * breath, 1 + 0.008 * breath];

    const ears = this.ears.step(0.8 * mood.eager - 1.1 * mood.fear - 0.25 * mood.joy, seconds);
    const [open, shut] = [Math.max(0, ears), Math.max(0, -ears)];
    const flick = Math.max(0, Math.sin(t * 0.53 + 1) - 0.98) * 20 * Math.sin(t * 31);
    for (const [k, ear] of [M.EAR_FAR, M.EAR_NEAR].entries()) {
      const side = k ? -1 : 1;
      rig.local[ear] = then(
        turn(X, 0.45 * open - 0.75 * shut),
        turn(Z, side * (-0.42 + 0.5 * open - 0.25 * shut + (k ? 0.2 * flick : 0))),
      );
      rig.local[ear + 1] = then(
        turn(X, 0.2 * open - 0.4 * shut),
        turn(Z, side * (-0.2 + 0.2 * open)),
      );
      rig.follow(ear);
      rig.follow(ear + 1);
      const tip: V3 = [side * 0.52, 0.48, M.NECK_LONG - 0.06];
      if (this.fresh) this.tips[k].shift(rig.at(ear + 1, tip));
      rig.sway([ear, ear + 1], tip, this.tips[k], seconds, 0.24);
    }
    this.joy = this.smile.step(mood.joy > 0.55 ? 1 : 0, seconds);
    const lids = this.lids.step(
      Math.min(this.blink.step(seconds), 1 - 0.8 * this.joy) *
        mix(0.9, 1, Math.max(mood.eager, mood.fear)) *
        (1 + 0.25 * mood.fear),
      seconds,
    );
    for (const eye of [M.EYE_FAR, M.EYE_NEAR]) {
      rig.scale[eye] = [1 + 0.12 * mood.fear, clamp(lids, 0.12, 1.3), 1];
      rig.follow(eye);
    }
    rig.settle(seconds, 1, [0, 0, 0], 8.5 * calm, 0.3);
    this.fresh = false;
  }
  get open() {
    return this.rig.scale[M.EYE_NEAR][1];
  }
}
