// What a hand does to the sock, and what happens when the hand leaves.
// The hand gives a point, an open mouth and a tilt. Springs with different speeds
// carry them to the head, the neck, the jaw, the buttons and the hair.
import { Cloth, LENGTH, NODES, SPACING, STRANDS, WRIST_AT, newPose, type Pose } from './sock';

export interface Hand {
  in: boolean;
  /** Where the head should be, in the plane of the drawer front. */
  x: number;
  y: number;
  /** 0 closed, 1 wide open. */
  open: number;
  tilt: number;
}

const STEP = 1 / 120;
/** The arm comes up through the gap behind the drawer front. */
const GAP = -0.5;
const BOARD = { z: -0.08, half: 0.08, round: 0.05 };
/** How much of an empty sock lies outside the drawer. */
const OUTSIDE = 2.32;
const GRAVITY = 26;

const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => t * t * (3 - 2 * t);

class Spring {
  speed = 0;
  constructor(public value: number) {}
  step(goal: number, stiffness: number, damping: number, push = 0) {
    this.speed +=
      ((goal - this.value) * stiffness * stiffness - 2 * damping * stiffness * this.speed + push) *
      STEP;
    this.value += this.speed * STEP;
    return this.value;
  }
  set(value: number) {
    this.value = value;
    this.speed = 0;
  }
}

export class Puppet {
  readonly pose: Pose = newPose();
  readonly cloth: Cloth;
  readonly hand: Hand = { in: false, x: 0, y: 1.3, open: 0, tilt: 0 };
  /** Where the sock lies over the drawer when nobody is in it. */
  home = 0;
  /** Which way the head faces at rest: negative is towards the left of the page. */
  facing = -0.42;
  /** How far the hand is into the sock, measured from the cuff. */
  reach = 0;

  private readonly at = new Float32Array(NODES * 3);
  private readonly before = new Float32Array(NODES * 3);
  private readonly goal = new Float32Array(NODES * 3);
  private readonly side = new Float32Array(NODES * 3);
  private readonly held = new Float32Array(NODES);
  private readonly tips = new Float32Array(STRANDS * 6);
  private readonly root = new Float32Array(3);
  private readonly way = new Float32Array(3);
  private readonly arc = new Float32Array(33);
  private readonly curve = new Float32Array(33 * 3);

  private x = new Spring(0);
  private y = new Spring(1);
  private z = new Spring(0.1);
  private base = new Spring(0);
  private yaw = new Spring(0);
  private pitch = new Spring(0);
  private roll = new Spring(0);
  private jaw = new Spring(0);
  private feed = new Spring(LENGTH - OUTSIDE);
  private lean = [0, 1, 2, 3].map(() => new Spring(0));
  private rise = 0;
  private spare = 0;
  private awake = false;

  constructor(private readonly odd = false) {
    this.cloth = new Cloth(odd);
    this.rest();
  }

  get head() {
    const i = 20 * 3;
    return { x: this.at[i], y: this.at[i + 1], z: this.at[i + 2] };
  }
  get foot() {
    return this.base.value;
  }

  /** Lay the sock over the drawer and let it settle before anyone sees it. */
  rest() {
    this.hand.in = false;
    this.reach = 0;
    this.awake = false;
    this.base.set(this.home);
    this.feed.set(LENGTH - OUTSIDE);
    this.jaw.set(0);
    for (let i = 0; i < NODES; i++) {
      const out = i * SPACING - this.feed.value;
      const over = clamp(out, 0, 0.75);
      const hang = Math.max(0, out - 0.75);
      const p = [
        this.home,
        out < 0 ? out : 0.24 - hang,
        out < 0 ? GAP : mix(GAP, 0.2, over / 0.75),
      ];
      for (let k = 0; k < 3; k++) this.at[i * 3 + k] = this.before[i * 3 + k] = p[k];
      this.held[i] = 0;
      this.pose.fill[i] = 0;
    }
    for (let i = 0; i < 700; i++) this.step();
    this.show();
  }

  update(seconds: number) {
    this.spare = Math.min(this.spare + seconds, 0.1);
    while (this.spare >= STEP) {
      this.step();
      this.spare -= STEP;
    }
    this.show();
  }

  private step() {
    const { hand, at, before, goal, held } = this;
    if (hand.in && !this.awake) this.wake();
    this.awake = hand.in;
    // However far the hand went, it carries the sock home before it slips out.
    const away = !hand.in && this.reach > LENGTH && Math.abs(this.x.value - this.home) > 0.12;
    this.reach = clamp(
      this.reach + (hand.in ? LENGTH / 0.2 : away ? 0 : -LENGTH / 0.34) * STEP,
      0,
      LENGTH + 0.6,
    );

    this.aim();
    if (!hand.in) {
      this.x.step(this.home, 13, 1);
      this.base.step(this.home, 13, 1);
      this.feed.step(LENGTH - OUTSIDE, 7, 1);
    }

    for (let i = 0; i < NODES; i++) {
      const m = i * SPACING;
      const w = ease(clamp((this.reach - m) / 0.6, 0, 1));
      held[i] = w;
      this.pose.fill[i] += (w - this.pose.fill[i]) * 0.16;
      const o = i * 3;
      const inside = m < this.feed.value;
      for (let k = 0; k < 3; k++) {
        const v = (at[o + k] - before[o + k]) * mix(0.99, 0.5, w);
        before[o + k] = at[o + k];
        at[o + k] += v;
      }
      at[o + 1] -= GRAVITY * STEP * STEP * (1 - w);
      // It always falls out of the drawer rather than into it.
      if (at[o + 1] > 0) at[o + 2] += 9 * STEP * STEP * (1 - w);
      at[o] +=
        (this.base.value + (this.odd ? -0.06 : 0.045) * Math.sin(m * 2.1) - at[o]) * 0.02 * (1 - w);
      if (inside && !hand.in) {
        at[o] = this.base.value;
        at[o + 1] = m - this.feed.value;
        at[o + 2] = GAP;
      }
    }
    for (let round = 0; round < 7; round++) {
      for (let i = 0; i < NODES - 1; i++) this.link(i, i + 1, SPACING, 1);
      for (let i = 0; i < NODES - 2; i++) this.link(i, i + 2, SPACING * 1.62, 0.5, true);
      for (let i = 0; i < NODES; i++) if (held[i] < 0.95) this.collide(i);
    }
    for (let i = 0; i < NODES; i++) {
      const w = held[i];
      if (!w) continue;
      const m = i * SPACING;
      // The middle of the neck follows a little later than the head.
      const loose = Math.sin(Math.PI * clamp(m / WRIST_AT, 0, 1)) * 0.32;
      const k = w * w * (0.62 - loose);
      for (let c = 0; c < 3; c++) at[i * 3 + c] += (goal[i * 3 + c] - at[i * 3 + c]) * k;
    }
    this.trail();
  }

  private link(i: number, j: number, length: number, strength: number, least = false) {
    const { at, held } = this;
    const a = i * 3,
      b = j * 3;
    const dx = at[b] - at[a],
      dy = at[b + 1] - at[a + 1],
      dz = at[b + 2] - at[a + 2];
    const d = Math.hypot(dx, dy, dz) || 1e-6;
    if (least && d > length) return;
    const pinned = (n: number) =>
      !this.hand.in && n * SPACING < this.feed.value ? 0 : 1 - held[n] * 0.7;
    const wa = pinned(i),
      wb = pinned(j);
    if (wa + wb === 0) return;
    const c = (((d - length) / d) * strength) / (wa + wb);
    at[a] += dx * c * wa;
    at[a + 1] += dy * c * wa;
    at[a + 2] += dz * c * wa;
    at[b] -= dx * c * wb;
    at[b + 1] -= dy * c * wb;
    at[b + 2] -= dz * c * wb;
  }

  /** Keep the cloth outside the drawer front. */
  private collide(i: number) {
    if (!this.hand.in && i * SPACING < this.feed.value) return;
    const { at, before } = this;
    const o = i * 3;
    const thick = i * SPACING > WRIST_AT ? 0.215 : 0.165;
    const z = at[o + 2] - BOARD.z,
      y = at[o + 1];
    const sz = z < 0 ? -1 : 1;
    const dz = Math.abs(z) - (BOARD.half - BOARD.round),
      dy = y + BOARD.round;
    const ox = Math.max(dz, 0),
      oy = Math.max(dy, 0);
    const outside = Math.hypot(ox, oy);
    const d = outside + Math.min(Math.max(dz, dy), 0) - BOARD.round - thick;
    if (d >= 0) return;
    let nz = 0,
      ny = 0;
    if (outside > 1e-5) {
      nz = (ox / outside) * sz;
      ny = oy / outside;
    } else if (dz > dy) nz = sz;
    else ny = 1;
    at[o + 2] -= nz * d;
    at[o + 1] -= ny * d;
    for (let k = 0; k < 3; k++) before[o + k] += (at[o + k] - before[o + k]) * 0.09;
  }

  /** The hand starts from wherever the sock is lying. */
  private wake() {
    const { at } = this;
    const i = 20 * 3,
      j = 23 * 3;
    this.x.set(at[i]);
    this.y.set(Math.max(at[i + 1], -0.55));
    this.z.set(Math.max(at[i + 2], 0.3));
    const dx = at[j] - at[i],
      dy = at[j + 1] - at[i + 1],
      dz = at[j + 2] - at[i + 2];
    this.yaw.set(clamp(Math.atan2(dx, Math.max(0.2, dz)), -0.6, 0.6));
    this.pitch.set(clamp(Math.atan2(dy, Math.hypot(dx, dz)), -1.25, 0.9));
    this.roll.set(0);
    this.jaw.set(0.1);
  }

  private aim() {
    const { hand, goal, side, curve, arc } = this;
    const speedBefore = this.y.speed;
    if (hand.in) {
      this.x.step(hand.x, 26, 0.86);
      this.y.step(hand.y, 26, 0.8);
      this.z.step(0.16, 15, 1);
      this.base.step(hand.x, 5.5, 1);
    }
    const lead = this.x.value - this.base.value;
    if (hand.in || this.reach > LENGTH) {
      this.yaw.step(clamp(this.facing + lead * 1.25 + this.x.speed * 0.05, -1.25, 1.25), 15, 0.72);
      this.pitch.step(
        clamp(0.3 - (this.y.value - 0.7) * 0.32 + this.y.speed * 0.1, -0.75, 0.95),
        17,
        0.62,
      );
      this.roll.step(clamp(lead * 0.42, -0.5, 0.5) + hand.tilt, 14, 0.6);
    }
    const lifted = clamp((this.y.speed - speedBefore) / STEP, -260, 260);
    const push = hand.in ? lifted * 2.6 : 0;
    this.jaw.step(hand.in ? hand.open * 1.1 : 0.03, 31, 0.62, push);
    if (this.jaw.value < 0) this.jaw.set(0);
    if (this.jaw.value > 1.5) this.jaw.set(1.5);

    const cp = Math.cos(this.pitch.value),
      sp = Math.sin(this.pitch.value),
      cy = Math.cos(this.yaw.value),
      sy = Math.sin(this.yaw.value),
      cr = Math.cos(this.roll.value),
      sr = Math.sin(this.roll.value);
    // Forward, and the side and top of the head before it tilts.
    const f = [sy * cp, sp, cy * cp];
    const b0 = [-cy, 0, sy];
    const u0 = [-sy * sp, cp, -cy * sp];
    const b = [0, 1, 2].map((k) => b0[k] * cr + u0[k] * sr);
    const u = [0, 1, 2].map((k) => u0[k] * cr - b0[k] * sr);
    const head = [this.x.value, this.y.value, this.z.value];
    const wrist = head.map((v, k) => v - f[k] * 0.42 - u[k] * 0.08);

    const from = [this.base.value, 0, GAP];
    const reach = Math.hypot(wrist[0] - from[0], wrist[1] - from[1], wrist[2] - from[2]);
    const into = u.map(
      (v, k) => v * 0.95 + ((wrist[k] - from[k]) / (reach || 1)) * 0.45 - f[k] * 0.12,
    );
    const il = Math.hypot(into[0], into[1], into[2]) || 1;
    const t0 = reach * 1.1,
      t1 = (reach * 1.05) / il;
    for (let i = 0; i <= 32; i++) {
      const t = i / 32,
        t2 = t * t,
        t3 = t2 * t;
      const h1 = 2 * t3 - 3 * t2 + 1,
        h2 = t3 - 2 * t2 + t,
        h3 = 3 * t2 - 2 * t3,
        h4 = t3 - t2;
      for (let k = 0; k < 3; k++)
        curve[i * 3 + k] =
          from[k] * h1 + (k === 1 ? t0 : 0) * h2 + wrist[k] * h3 + into[k] * t1 * h4;
      arc[i] = i
        ? arc[i - 1] +
          Math.hypot(
            curve[i * 3] - curve[i * 3 - 3],
            curve[i * 3 + 1] - curve[i * 3 - 2],
            curve[i * 3 + 2] - curve[i * 3 - 1],
          )
        : 0;
    }
    const start = WRIST_AT - arc[32];
    if (hand.in) this.feed.set(start);
    let seg = 0;
    for (let i = 0; i < NODES; i++) {
      const m = i * SPACING;
      const o = i * 3;
      if (m <= start) {
        goal[o] = from[0];
        goal[o + 1] = m - start;
        goal[o + 2] = GAP;
      } else if (m >= WRIST_AT) {
        for (let k = 0; k < 3; k++) goal[o + k] = wrist[k] + f[k] * (m - WRIST_AT);
      } else {
        const s = m - start;
        while (seg < 31 && arc[seg + 1] < s) seg++;
        const t = (s - arc[seg]) / (arc[seg + 1] - arc[seg] || 1);
        for (let k = 0; k < 3; k++)
          goal[o + k] = mix(curve[seg * 3 + k], curve[seg * 3 + 3 + k], t);
      }
      // The twist of the forearm fades out on the way down.
      const turn = ease(clamp((m - start) / Math.max(0.3, WRIST_AT - start), 0, 1));
      for (let k = 0; k < 3; k++) side[o + k] = mix(k ? 0 : -1, b[k], turn);
    }
  }

  private trail() {
    const { pose, at } = this;
    // The head's acceleration, seen by things that hang from it.
    const i = 20 * 3;
    const a = [0, 1, 2].map((k) => {
      const v = at[i + k] - this.before[i + k];
      const change = (v - this.last[k]) / (STEP * STEP);
      this.last[k] = v;
      return clamp(change, -160, 160);
    });
    const loose = 1 - this.held[20];
    this.lean.forEach((s, n) => {
      const along = n % 2;
      const droop = along ? 0.3 * loose : 0.08 * loose;
      s.step(droop, n < 2 ? 34 : 41, 0.16, (along ? a[1] : a[0]) * (n < 2 ? 1.8 : -2.1));
      s.value = clamp(s.value, -0.6, 0.6);
    });
    const flap = Math.abs(this.jaw.speed) * 0.016 + this.jaw.value * 0.05;
    this.rise += (flap - this.rise) * 0.1;
    pose.tongue = clamp(this.rise, 0, 0.22);
  }
  private readonly last = [0, 0, 0];

  /** Hand the current shape to the painters. */
  private show() {
    const { pose, at, side, held, cloth, tips, root, way } = this;
    pose.at.set(at);
    for (let i = 0; i < NODES; i++) {
      const o = i * 3;
      const a = Math.max(0, i - 1) * 3,
        b = Math.min(NODES - 1, i + 1) * 3;
      let t = [at[b] - at[a], at[b + 1] - at[a + 1], at[b + 2] - at[a + 2]];
      const tl = Math.hypot(t[0], t[1], t[2]) || 1;
      t = t.map((v) => v / tl);
      // An empty sock hangs with a small twist.
      const w = held[i];
      const twist = (this.odd ? -0.5 : 0.34) * clamp((i * SPACING - 2.2) / 1.6, 0, 1);
      let s = [
        mix(-Math.cos(twist), side[o], w),
        mix(0, side[o + 1], w),
        mix(Math.sin(twist), side[o + 2], w),
      ];
      const d = s[0] * t[0] + s[1] * t[1] + s[2] * t[2];
      s = s.map((v, k) => v - t[k] * d);
      const sl = Math.hypot(s[0], s[1], s[2]) || 1;
      for (let k = 0; k < 3; k++) pose.side[o + k] = s[k] / sl;
      const [bx, by, bz] = [pose.side[o], pose.side[o + 1], pose.side[o + 2]];
      pose.back[o] = by * t[2] - bz * t[1];
      pose.back[o + 1] = bz * t[0] - bx * t[2];
      pose.back[o + 2] = bx * t[1] - by * t[0];
    }
    // People drop the thumb to speak; the fingers hardly move.
    pose.upper = this.jaw.value * 0.36;
    pose.lower = this.jaw.value * 0.66;
    this.lean.forEach((s, n) => (pose.lean[n] = s.value));
    cloth.shape(pose);

    for (let i = 0; i < STRANDS; i++) {
      cloth.root(i, root, way);
      const o = i * 9,
        q = i * 6;
      const length = (this.odd ? 0.5 : 0.36) + 0.11 * Math.sin(i * 2.4);
      const fresh = !this.combed;
      for (let k = 0; k < 3; k++) {
        const goal = root[k] + way[k] * length - (k === 1 ? 0.05 : 0);
        if (fresh) {
          tips[q + k] = goal;
          tips[q + 3 + k] = 0;
        }
        this.goalTip[k] = goal;
      }
      // Two small steps are enough: a strand only has to arrive late.
      for (let n = 0; n < 2; n++)
        for (let k = 0; k < 3; k++) {
          const h = 1 / 120;
          const pull =
            (this.goalTip[k] - tips[q + k]) * 190 -
            tips[q + 3 + k] * (5 + (i % 3) * 1.5) -
            (k === 1 ? 24 : 0);
          tips[q + 3 + k] += pull * h;
          tips[q + k] += tips[q + 3 + k] * h;
        }
      let l = 0;
      for (let k = 0; k < 3; k++) l += (tips[q + k] - root[k]) ** 2;
      const keep =
        Math.min(1.12, Math.max(0.8, Math.sqrt(l) / length)) / (Math.sqrt(l) / length || 1);
      for (let k = 0; k < 3; k++) {
        tips[q + k] = root[k] + (tips[q + k] - root[k]) * keep;
        pose.hair[o + k] = root[k] - way[k] * 0.03;
        pose.hair[o + 3 + k] = root[k] + way[k] * length * 0.55;
        pose.hair[o + 6 + k] = tips[q + k];
      }
    }
    this.combed = true;
  }
  private combed = false;
  private readonly goalTip = [0, 0, 0];
}
