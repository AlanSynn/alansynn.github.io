// A small wooden walker. Every leg hangs on a crank and slides over a pin below it, so its foot goes around in a loop.
// Nothing here knows how to walk. The feet push against the ground, and wherever that takes the body is its walk.
import { add, long, mul, spin, sub, unit, type Quat, type V3 } from '../stage/math';
import { U, type Pose } from '../after/shop';

/** A millimetre of a walker in the clearing. It is a little smaller than everything else that Bori builds. */
export const SIZE = 0.8,
  MM = U * SIZE;
/** The crank, how far below the shaft the pin sits, and how far a leg can be pushed in and pulled out, in millimetres. */
export const CRANK = 8,
  GUIDE = 24,
  SHORT = 64,
  LONG = 172;
/** Legs start this far from the middle and lean outwards by this angle. The shafts sit this far above the middle. */
export const SIDE = 33,
  SPLAY = 0.3,
  SHAFT = 12;
const [OUT, DOWN] = [Math.sin(SPLAY), Math.cos(SPLAY)];

export interface Leg {
  /** Where its shaft is along the body, on which side, and where in the turn it is ahead of the others. */
  x: number;
  side: number;
  ahead: number;
  /** From the crank to the foot, and how long somebody wants it to be. */
  long: number;
  goal: number;
}
/** How fast a leg slides in and out, in millimetres per second. */
const SLIDE = 420;
/** A pony, somebody longer, and somebody with six legs. The number is how far the outer shafts are from the middle. */
export const BUILDS = { pony: 52, dachs: 82, beetle: 62 } as const;
export type Build = keyof typeof BUILDS;
/** Legs across from each other, and one behind the other, always do the opposite. */
export function legsOf(build: Build, longs: number[]): Leg[] {
  const far = BUILDS[build];
  const rows = build === 'beetle' ? [far, 0, -far] : [far, -far];
  return rows.flatMap((x, i) =>
    [1, -1].map((side, k) => ({
      x,
      side,
      ahead: (i + k) % 2 ? Math.PI : 0,
      long: longs[(i * 2 + k) % longs.length],
      goal: longs[(i * 2 + k) % longs.length],
    })),
  );
}

/** Where the crank holds a leg, and which way the leg points from there, in its own flat plane. */
export function swing({ ahead }: Leg, angle: number) {
  const [x, y] = [CRANK * Math.cos(angle + ahead), CRANK * Math.sin(angle + ahead)];
  const l = Math.hypot(x, GUIDE + y);
  return { x, y, u: -x / l, v: -(GUIDE + y) / l };
}
/** From a leg's plane to the body, in millimetres. */
export const lean = ({ x, side }: Leg, u: number, v: number): V3 => [
  x + u,
  SHAFT + v * DOWN,
  side * (SIDE - v * OUT),
];
export function footOf(leg: Leg, angle: number): V3 {
  const { x, y, u, v } = swing(leg, angle);
  return lean(leg, x + u * leg.long, y + v * leg.long);
}

/** Something it can bump into: a round thing, or a log that lies along z and is this long to both sides. */
export interface Thing {
  at: V3;
  r: number;
  log?: number;
}

/** Everything falls as fast as it does for something of this size. */
const FALL = 49 * SIZE,
  STIFF = 2600,
  SOFT = 50,
  GRIP = 0.7,
  /** Slower than this, a foot holds on. */
  CREEP = 0.1 * SIZE;
/** How much of the whole weight is in the feet, which are pebbles. */
const PEBBLES = 0.72;
/** How hard a paw can push to turn it around: enough to drag its feet over the grass. */
const PAW = 22 * SIZE ** 2;
/** How hard it is to turn over, around its own length, upright and sideways. */
const ROUND = [0.06, 0.06, 0.07].map((r) => r * SIZE ** 2);
const STEP = 1 / 1800;
/** The hard corners of the body, in millimetres, for a body with its outer shafts this far out. */
const corners = (far: number): V3[] => [
  ...[-far - 10, far + 10].flatMap((x) =>
    [-20, 24].flatMap((y) => [-26, 26].map((z): V3 => [x, y, z])),
  ),
  [far + 40, 28, 0],
  [far + 16, 54, 0],
];

export class Machine {
  speed: V3 = [0, 0, 0];
  spin: V3 = [0, 0, 0];
  /** The turn of its cranks, how fast they go, and how fast they are meant to go. */
  angle = 0;
  rate = 0;
  wants = 0;
  /** Somebody carries it. */
  held = false;
  /** Seconds that it has been lying on its side or its back. */
  down = 0;
  /** Somebody's paw turns it around, this fast. */
  steer = 0;
  /** How fast its feet move. */
  restless = 0;
  /** How far its front shaft is from the middle, in millimetres. */
  readonly far: number;
  private readonly before: Float64Array;
  private readonly corners: V3[];

  constructor(
    readonly legs: Leg[],
    public at: V3 = [0, 0, 0],
    public turn: Quat = [0, 0, 0, 1],
  ) {
    this.before = new Float64Array(legs.length * 3).fill(NaN);
    this.far = Math.max(...legs.map(({ x }) => x));
    this.corners = corners(this.far);
  }
  get pose(): Pose {
    return { at: this.at, turn: this.turn };
  }
  /** From the body's millimetres to the clearing. */
  place = (p: V3): V3 => add(this.at, spin(this.turn, mul(p, MM)));
  foot = (i: number): V3 => this.place(footOf(this.legs[i], this.angle));
  /** The direction it looks in. */
  get ahead(): V3 {
    return spin(this.turn, [1, 0, 0]);
  }
  get up(): V3 {
    return spin(this.turn, [0, 1, 0]);
  }
  /** The tip of its nose. */
  get nose(): V3 {
    return this.place([this.far + 47, 32, 0]);
  }
  /** Where somebody can touch it whose paw is this high: at the nose, or else at the front leg closest to them. */
  touch(high: number, them: V3): V3 {
    const { nose, legs, far } = this;
    if (Math.abs(nose[1] - high) < 0.13) return nose;
    const [a, b] = legs
      .flatMap((leg, i) => (leg.x === far ? [i] : []))
      .map((i) => {
        const [hip, foot] = [this.place(lean(legs[i], 0, 0)), this.foot(i)];
        const k = (hip[1] - high) / Math.max(0.01, hip[1] - foot[1]);
        return add(hip, mul(sub(foot, hip), Math.min(1, Math.max(0, k))));
      });
    return long(sub(a, them)) < long(sub(b, them)) ? a : b;
  }
  /** How high the body is when it stands on its feet. */
  get stand() {
    return -MM * Math.min(...this.legs.map((leg) => footOf(leg, this.angle)[1]));
  }

  /** Somebody carries it to here. */
  carry(at: V3, turn: Quat, seconds: number) {
    this.speed = mul(sub(at, this.at), 1 / Math.max(seconds, 1e-3));
    [this.at, this.turn, this.spin] = [at, turn, [0, 0, 0]];
    this.held = true;
    this.down = 0;
  }
  /** And lets go of it. */
  drop() {
    this.held = false;
    this.speed = mul(this.speed, 0.3);
    this.before.fill(NaN);
  }

  step(seconds: number, things: Thing[]) {
    const from = this.legs.map((leg) => footOf(leg, this.angle));
    this.rate += (this.wants - this.rate) * (1 - Math.exp(-seconds * 7));
    if (this.held) {
      this.angle += this.rate * seconds;
      this.slide(seconds);
    } else {
      for (let left = Math.min(seconds, 0.05); left > 1e-6; left -= STEP)
        this.tick(Math.min(left, STEP), things);
      this.down = this.up[1] < 0.5 ? this.down + seconds : 0;
    }
    this.restless = Math.max(
      ...this.legs.map((leg, i) => long(sub(footOf(leg, this.angle), from[i])) * MM),
    );
    this.restless /= Math.max(seconds, 1e-3);
  }

  private slide(seconds: number) {
    const most = SLIDE * seconds;
    for (const leg of this.legs) leg.long += Math.min(most, Math.max(-most, leg.goal - leg.long));
  }
  /** Plain numbers from here on, because this also has to look far ahead while somebody pulls a leg. */
  private tick(dt: number, things: Thing[]) {
    this.angle += this.rate * dt;
    this.slide(dt);
    const { legs, before, angle } = this;
    const n = legs.length;
    const [qx, qy, qz, qw] = this.turn;
    // The turn as three columns.
    const [ax, ay, az] = [1 - 2 * (qy * qy + qz * qz), 2 * (qx * qy + qz * qw), 2 * (qx * qz - qy * qw)]; // prettier-ignore
    const [bx, by, bz] = [2 * (qx * qy - qz * qw), 1 - 2 * (qx * qx + qz * qz), 2 * (qy * qz + qx * qw)]; // prettier-ignore
    const [cx, cy, cz] = [2 * (qx * qz + qy * qw), 2 * (qy * qz - qx * qw), 1 - 2 * (qx * qx + qy * qy)]; // prettier-ignore
    // Everything turns around the middle of the weight.
    let [mx, my, mz] = [0, 0, 0];
    const feet = new Array<number>(n * 3);
    for (let i = 0; i < n; i++) {
      const [x, y, z] = footOf(legs[i], angle);
      feet[i * 3] = x * MM;
      feet[i * 3 + 1] = y * MM;
      feet[i * 3 + 2] = z * MM;
      mx += (x * MM * PEBBLES) / n;
      my += (y * MM * PEBBLES) / n;
      mz += (z * MM * PEBBLES) / n;
    }
    const px = this.at[0] + ax * mx + bx * my + cx * mz,
      py = this.at[1] + ay * mx + by * my + cy * mz,
      pz = this.at[2] + az * mx + bz * my + cz * mz;
    let [vx, vy, vz] = this.speed;
    const [wx, wy, wz] = this.spin;
    let [fx, fy, fz] = [0, -FALL, 0];
    let [tx, ty, tz] = [0, this.steer && PAW * Math.min(1, Math.max(-1, 2 * (this.steer - wy))), 0];
    const touch = (
      rx: number,
      ry: number,
      rz: number,
      ux: number,
      uy: number,
      uz: number,
      nx: number,
      ny: number,
      nz: number,
      deep: number,
      grip: number,
    ) => {
      // prettier-ignore
      const into = ux * nx + uy * ny + uz * nz;
      const press = Math.max(0, STIFF * deep - SOFT * into);
      const [sx, sy, sz] = [ux - nx * into, uy - ny * into, uz - nz * into];
      const k = (grip * press) / Math.max(CREEP, Math.sqrt(sx * sx + sy * sy + sz * sz));
      const [gx, gy, gz] = [nx * press - sx * k, ny * press - sy * k, nz * press - sz * k];
      fx += gx;
      fy += gy;
      fz += gz;
      tx += ry * gz - rz * gy;
      ty += rz * gx - rx * gz;
      tz += rx * gy - ry * gx;
    };
    const push = (
      x: number,
      y: number,
      z: number,
      dx: number,
      dy: number,
      dz: number,
      grip: number,
    ) => {
      // prettier-ignore
      const [ox, oy, oz] = [x - mx, y - my, z - mz];
      const rx = ax * ox + bx * oy + cx * oz,
        ry = ay * ox + by * oy + cy * oz,
        rz = az * ox + bz * oy + cz * oz;
      const low = py + ry;
      if (low >= 0 && !things.length) return;
      const ux = vx + wy * rz - wz * ry + ax * dx + bx * dy + cx * dz,
        uy = vy + wz * rx - wx * rz + ay * dx + by * dy + cy * dz,
        uz = vz + wx * ry - wy * rx + az * dx + bz * dy + cz * dz;
      if (low < 0) touch(rx, ry, rz, ux, uy, uz, 0, 1, 0, -low, grip);
      for (const { at, r, log } of things) {
        const [ex, ey, z_] = [px + rx - at[0], low - at[1], pz + rz - at[2]];
        if (log !== undefined && Math.abs(z_) > log) continue;
        const ez = log === undefined ? z_ : 0;
        const far = Math.sqrt(ex * ex + ey * ey + ez * ez) || 1;
        if (far < r) touch(rx, ry, rz, ux, uy, uz, ex / far, ey / far, ez / far, r - far, 0.3);
      }
    };
    for (let i = 0; i < n * 3; i += 3) {
      const [x, y, z] = [feet[i], feet[i + 1], feet[i + 2]];
      const still = before[i] !== before[i];
      push(
        x,
        y,
        z,
        still ? 0 : (x - before[i]) / dt,
        still ? 0 : (y - before[i + 1]) / dt,
        still ? 0 : (z - before[i + 2]) / dt,
        GRIP,
      );
      [before[i], before[i + 1], before[i + 2]] = [x, y, z];
    }
    if (by < 0.75 || things.length)
      for (const [x, y, z] of this.corners) push(x * MM, y * MM, z * MM, 0, 0, 0, 0.4);

    const calm = 1 - 0.25 * dt;
    vx = (vx + fx * dt) * calm;
    vy = (vy + fy * dt) * calm;
    vz = (vz + fz * dt) * calm;
    this.speed = [vx, vy, vz];
    // It turns around its own axes, and longer legs make that harder.
    let [hx, hy, hz] = ROUND;
    for (let i = 0; i < n * 3; i += 3) {
      const [x, y, z] = [(feet[i] - mx) ** 2, (feet[i + 1] - my) ** 2, (feet[i + 2] - mz) ** 2];
      hx += (PEBBLES / n) * (y + z);
      hy += (PEBBLES / n) * (x + z);
      hz += (PEBBLES / n) * (x + y);
    }
    const [w1, w2, w3] = [wx * ax + wy * ay + wz * az, wx * bx + wy * by + wz * bz, wx * cx + wy * cy + wz * cz]; // prettier-ignore
    const [t1, t2, t3] = [tx * ax + ty * ay + tz * az, tx * bx + ty * by + tz * bz, tx * cx + ty * cy + tz * cz]; // prettier-ignore
    const damp = 1 - 1.2 * dt;
    const s1 = limit((w1 + ((t1 - w2 * w3 * (hz - hy)) / hx) * dt) * damp),
      s2 = limit((w2 + ((t2 - w3 * w1 * (hx - hz)) / hy) * dt) * damp),
      s3 = limit((w3 + ((t3 - w1 * w2 * (hy - hx)) / hz) * dt) * damp);
    const ox = ax * s1 + bx * s2 + cx * s3,
      oy = ay * s1 + by * s2 + cy * s3,
      oz = az * s1 + bz * s2 + cz * s3;
    this.spin = [ox, oy, oz];
    const [a, b, c] = [(ox * dt) / 2, (oy * dt) / 2, (oz * dt) / 2];
    const q: Quat = [
      qx + a * qw + b * qz - c * qy,
      qy + b * qw + c * qx - a * qz,
      qz + c * qw + a * qy - b * qx,
      qw - a * qx - b * qy - c * qz,
    ];
    const l = Math.sqrt(q[0] * q[0] + q[1] * q[1] + q[2] * q[2] + q[3] * q[3]);
    this.turn = [q[0] / l, q[1] / l, q[2] / l, q[3] / l];
    const o = spin(this.turn, [mx, my, mz]);
    this.at = [px + vx * dt - o[0], py + vy * dt - o[1], pz + vz * dt - o[2]];
  }
}
const limit = (x: number) => Math.min(30, Math.max(-30, x));

/** Looks ahead: where it would go from here, a little further with every call. */
export class Forecast {
  /** Every tenth of a second a place on the ground, and whether it has fallen over by then. */
  path: { at: V3; ahead: V3; down: boolean }[] = [];
  private next: Forecast['path'] = [];
  private machine: Machine | null = null;
  constructor(
    private readonly rate: number,
    readonly seconds: number,
  ) {}
  /** Works for one more simulated `part` of a second. `legs` and `start` count from the next beginning on. */
  think(legs: Leg[], start: Pose, part: number, things: Thing[]) {
    this.machine ??= new Machine(
      legs.map((leg) => ({ ...leg, long: leg.goal })),
      start.at,
      start.turn,
    );
    const { machine, next } = this;
    machine.wants = this.rate;
    for (let t = 0; t < part - 1e-6; t += 0.1) {
      for (let k = 0; k < 2; k++) machine.step(0.05, things);
      next.push({ at: machine.at, ahead: unit(machine.ahead), down: machine.down > 0.15 });
      if (next.length < this.seconds * 10 && !next[next.length - 1].down) continue;
      [this.path, this.next, this.machine] = [next, [], null];
      return;
    }
  }
}
