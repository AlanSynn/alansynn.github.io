// A little one that hides from the giant. It takes a walker the way Mo took Bori's paw: whatever comes too fast sends it
// back behind the log, and whatever stays still for long enough brings it out.
import { along, clamp, dot, ease, long, sub, unit, type V3 } from '../stage/math';
import { Nerve } from '../stage/nerve';
import type { Mood } from '../stage/acts';
import type { Walker } from '../after/walker';
import type { Machine, Thing } from './machine';

/** Where the log lies. It runs away from us, so that we can see both sides of it and Mo cannot. */
export const LOG = { x: 2.3, r: 0.23, z: 0.02, half: 0.56 };
/** Where the little ones and their log come from. */
export const AWAY = 2.4;
/** How much room a foot needs next to it. */
const EDGE = LOG.r + 0.17;
const flat = (p: V3): V3 => [p[0], 0, p[2]];

export class Shy {
  readonly nerve: Nerve;
  /** It is not afraid any more. */
  friend = false;
  /** Seconds that they have been together, and how far away the walker is: 1 is too far to care. */
  met = 0;
  gap = 9;
  paw: V3 | null = null;
  hide = 0;
  look: V3 = [0, 0.5, 0];
  mood: Partial<Mood> = {};
  /** Where it stands to say hello, and where the walker was when it chose that place. */
  private spot: V3 | null = null;
  private chosen: V3 = [0, 0, 0];
  private was: V3 | null = null;
  private pace: V3 = [0, 0, 0];

  constructor(
    readonly who: Walker,
    readonly home: V3,
    body: { pace: number; patience: number; slow: number },
    private readonly log: Thing,
  ) {
    this.nerve = new Nerve(body);
  }

  forget() {
    this.nerve.reset();
    this.friend = false;
    this.met = 0;
    this.was = this.spot = null;
  }
  scare() {
    this.nerve.recall({ state: 'startled', since: 0, fear: 0.6, courage: 0, came: 0 });
  }
  /** Its place behind the log, wherever that is now. */
  get den(): V3 {
    return [this.home[0] + this.log.at[0] - LOG.x, 0, this.home[2]];
  }
  /** `calmer` is what it does to see that somebody else has dared already, `taken` is where the others are. */
  step(seconds: number, machine: Machine, calmer: number, taken: V3[]) {
    const { who, nerve, den, log } = this;
    // They roll their hiding place along until it lies where they want it.
    const pushes = log.at[0] - LOG.x > 0.08;
    const there = !machine.held && machine.down < 0.3 && !pushes;
    const { at } = machine;
    const speed = sub(at, this.was ?? at).map((v) => v / Math.max(seconds, 1e-3)) as V3;
    this.was = at;
    // Slowly enough to see the walk and not every step of it.
    this.pace = along(this.pace, sub(speed, this.pace), 1 - Math.exp(-seconds * 3));
    const goal = this.goal(machine, this.spot ?? den);
    const out = nerve.state === 'coming' || nerve.state === 'meeting';
    const tip = out ? who.reach : along(who.face, unit(sub(goal, who.face)), 0.2);
    const way = sub(tip, goal);
    // A small body measures everything against itself.
    this.gap = Math.max(0, long(way) - 0.05) / (0.5 + 1.1 * who.size);
    const moving = Math.max(long(this.pace), 0.6 * machine.restless);
    nerve.step(seconds, this.gap, dot(this.pace, unit(way)), moving, there, calmer);
    const { state, came, courage, fear, t } = nerve;
    this.met = state === 'meeting' ? this.met + seconds : 0;
    if (this.met > 1.1) this.friend = true;

    const comes = (state === 'coming' && came > 0.12) || state === 'meeting';
    if (!comes) this.spot = null;
    else if (!this.spot || long(sub(machine.nose, this.chosen)) > 0.2) {
      this.chosen = machine.nose;
      this.spot = this.beside(machine, taken);
    }
    const arrived = this.go(this.spot ?? den, this.spot ? 0.08 : 0.14, taken);
    if (this.spot) who.facing = goal;
    this.paw = pushes ? [log.at[0] + 0.7 * LOG.r, 1.7 * LOG.r, who.at[2]] : this.spot && arrived ? goal : null; // prettier-ignore
    this.look = there ? machine.nose : [0, 0.8, 0];
    this.hide = state === 'startled' ? 1 : clamp(0.75 - 0.9 * courage - came, 0, 1) * (there && this.gap < 1.1 ? 0.7 : 0.35); // prettier-ignore
    this.mood = {
      fear: state === 'startled' ? fear : 0.4 * fear,
      joy: state === 'meeting' ? ease(0.1, 0.5, t) : 0,
      eager: state === 'startled' ? 0 : 0.35 + 0.65 * courage,
    };
  }
  /** What it can reach from a place. */
  private goal(machine: Machine, from: V3) {
    return machine.touch(this.ground(from) + 0.66 * this.who.size, from);
  }
  /** A free place to say hello from: on the grass, or on top of the log if the walker has come that close. */
  private beside(machine: Machine, taken: V3[]) {
    const { home, who, log } = this;
    const room = 0.1 + 0.27 * who.size;
    let [best, least] = [home, Infinity];
    for (const onto of [false, true])
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * 2 * Math.PI;
        const way: V3 = [Math.cos(a), 0, Math.sin(a)];
        const high = (onto ? 2 * LOG.r : 0) + 0.66 * who.size;
        const p = along(flat(machine.touch(high, home)), way, room);
        const off = Math.abs(p[0] - log.at[0]);
        const over = off < EDGE && Math.abs(p[2] - LOG.z) < LOG.half + 0.08;
        if (onto ? !over || off > 0.1 : over) continue;
        if (dot(way, machine.ahead) < -0.3) continue;
        if (taken.some((other) => long(sub(flat(other), p)) < 0.27)) continue;
        // Not between us and the walker, where we would only see its back.
        const cost = long(sub(p, home)) + 2 * Math.max(0, p[2] - machine.nose[2]);
        if (cost < least) [best, least] = [p, cost];
      }
    return best;
  }
  /** How high the ground is. The log is part of it. */
  private ground([x, , z]: V3) {
    if (Math.abs(z - LOG.z) > LOG.half + 0.06) return 0;
    return 2 * LOG.r * ease(EDGE, 0.1, Math.abs(x - this.log.at[0]));
  }
  /** Stands on whatever is below it. */
  stand() {
    this.who.at[1] = this.ground(this.who.at);
  }
  /** Hops to a place: over the log if it lies in between, and around everybody else. Says whether it is there. */
  go(to: V3, high: number, others: V3[] = []) {
    const { who, log } = this;
    const { at } = who;
    if (long(sub(flat(to), flat(at))) < 0.03) return !who.hopping;
    if (who.hopping) return false;
    let [x, z] = [to[0], to[2]];
    const [middle, off] = [log.at[0], at[0] - log.at[0]];
    // On its left side, on top of it, or on its right side.
    const zone = (d: number) => (Math.abs(d) < EDGE - 0.02 ? 0 : Math.sign(d));
    const [from, goal] = [zone(off), zone(x - middle)];
    if (from !== goal && Math.abs(at[2] - LOG.z) < LOG.half + 0.15) {
      if (!from || Math.abs(off) < EDGE + 0.2) {
        // Up, down, or over all of it in one go.
        who.leap(goal ? middle + goal * (EDGE + 0.02) : x, at[2] + 0.4 * (z - at[2]), 0.14);
        return false;
      }
      [x, z] = [middle + from * (EDGE + 0.02), at[2]];
    }
    const [u, v] = [x - at[0], z - at[2]];
    const far = Math.hypot(u, v);
    const k = Math.min(1, (0.4 * Math.sqrt(who.size)) / far);
    let next: V3 = [at[0] + u * k, 0, at[2] + v * k];
    if (far > 0.3)
      for (const other of others) {
        const near = long(sub(next, flat(other)));
        // It lands beside them, on the side where it is already.
        if (near > 0.3) continue;
        const side = Math.sign(u * (at[2] - other[2]) - v * (at[0] - other[0])) || 1;
        next = along(next, [(-v / far) * side, 0, (u / far) * side], 0.38 - near);
      }
    who.leap(next[0], next[2], high);
    return false;
  }
}
