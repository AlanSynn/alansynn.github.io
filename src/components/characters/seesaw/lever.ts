// One plank on one round log. Everybody on it is a weight that can push and never pull, so nothing here knows who will win.
//
// The unit of weight is one little rabbit. Everybody else is weighed by volume.

/** The log's radius, the plank, and the notches in it: where the first one is and how far one step is. */
export const ROUND = 0.22,
  LONG = 2.7,
  THICK = 0.06;
const FIRST = 0.21,
  STEP = 0.26;
export const notch = (k: number) => FIRST + STEP * k;
export const stepsTo = (s: number) => (s - FIRST) / STEP;
/** Mo's chin lies on the first notch, and nobody can stand farther out than on the last one. */
export const CHIN = 1,
  LAST = 9;
/** How big a little one is. Bori, twice as tall in every direction, weighs as much as six of them. */
export const LITTLE = 0.55;
export const WEIGHT = { little: 1, bori: 1 / LITTLE ** 3, mo: 10 };
const PLANK = 0.6;
export const FALL = 16;
const TICK = 1 / 2000;

/** Somebody who may stand on the plank. */
export interface Load {
  weight: number;
  /** How far from the plank's end next to Mo, how high, and how fast. */
  s: number;
  y: number;
  v: number;
  /** How stiffly the legs give way, and how much of the bounce they take out. */
  spring: number;
  calm: number;
  /** What holds it up besides the plank: somebody's neck, or a hand. */
  lift?: (y: number, v: number) => number;
  /** Whether it can reach the plank at all. */
  over: boolean;
  /** Whether it stands on the plank now, and how hard it came down since somebody last asked. */
  on: boolean;
  hit: number;
}

export class Lever {
  /** The middle of the log, and where the plank's end next to Mo would be if it lay flat. */
  x = 0;
  left = 0;
  /** Above zero when the end next to Mo is down. */
  angle = 0;
  turning = 0;
  readonly loads: Load[] = [];
  /** How hard each end hit the ground since somebody last asked. */
  readonly thud = [0, 0];

  /** Where the log is, measured along the plank. */
  get place() {
    return this.x - this.left;
  }
  /** The log is round: the plank rolls on it, and the point where it rests moves towards the end that goes down. */
  private rest(angle = this.angle) {
    const { x } = this;
    const [c, s] = [Math.cos(angle), Math.sin(angle)];
    return { c, s, at: this.place - ROUND * angle, x: x - ROUND * s, y: ROUND + ROUND * c };
  }
  /** A place on the plank: along it and above its upper side, as it lies now or with another tilt. */
  on(along: number, above = 0, angle = this.angle): [number, number] {
    const { c, s, at, x, y } = this.rest(angle);
    const [u, n] = [along - at, THICK + above];
    return [x + u * c - n * s, y + u * s + n * c];
  }
  /** Which part of the plank is right below or above this place. */
  under(place: number) {
    const { c, s, at, x } = this.rest();
    return at + (place - x + THICK * s) / c;
  }

  /** How far the plank is tilted when one of its ends lies on the ground: the one next to Mo, or the far one. */
  tilt(far: boolean) {
    const way = far ? -1 : 1;
    const reach = far ? LONG - this.place : this.place;
    let [low, high] = [0, 1.4];
    for (let i = 0; i < 22; i++) {
      const a = (low + high) / 2;
      if ((reach - ROUND * a) * Math.tan(a / 2) < ROUND) low = a;
      else high = a;
    }
    return way * low;
  }

  step(seconds: number) {
    for (let left = Math.min(seconds, 0.05); left > 1e-6; left -= TICK)
      this.tick(Math.min(TICK, left));
  }
  private tick(h: number) {
    const { c, s, at, y } = this.rest();
    const { turning } = this;
    let push = -PLANK * FALL * (LONG / 2 - at) * c;
    const inertia = PLANK * (LONG ** 2 / 12 + (LONG / 2 - at) ** 2);
    for (const one of this.loads) {
      const arm = (one.s - at) * c - THICK * s;
      const [high, speed] = [y + (one.s - at) * s + THICK * c, turning * arm];
      let force = one.lift?.(one.y, one.v) ?? 0;
      const deep = high - one.y;
      if (deep > 0 && one.over) {
        const { spring, calm, weight } = one;
        const up = Math.max(
          0,
          weight * (spring * spring * deep + 2 * calm * spring * (speed - one.v)),
        );
        if (!one.on) one.hit = Math.max(one.hit, speed - one.v);
        one.on = true;
        force += up;
        push -= up * arm;
      } else one.on = false;
      one.v += (force / one.weight - FALL) * h;
      one.y += one.v * h;
    }
    [0, LONG].forEach((end, i) => {
      const arm = (end - at) * c;
      const [low, speed] = [y + (end - at) * s, turning * arm];
      if (low > 0) return;
      this.thud[i] = Math.max(this.thud[i], -speed);
      push += Math.max(0, -9000 * low - 130 * speed) * arm;
    });
    this.turning = (turning + (push / inertia) * h) * (1 - 0.45 * h);
    this.angle += this.turning * h;
  }
}
