// The same bodies as before, with a few moves that nobody needed for a hello.
import { Mo, type Mood } from '../stage/acts';
import { add, clamp, ease, mul, spin, sub, swing, then, turn, unit, type V3 } from '../stage/math';
import { EAR_FAR, EAR_NEAR, EYE_FAR, EYE_NEAR, HEAD } from '../stage/mo';
import { Walker } from '../after/walker';

export type Move = 'hop' | 'ears' | 'paw' | 'spin' | 'paws';

export class Dancer extends Walker {
  /** Seconds since each move began. */
  private readonly since: Record<Move, number> = { hop: 9, ears: 9, paw: 9, spin: 9, paws: 9 };
  /** How far what it holds has gone. An arm alone is too short to follow a crank, so the whole body rocks along. */
  goes: V3 | null = null;
  private went: V3 = [0, 0, 0];
  private along = 0;

  dance(move: Move) {
    this.since[move] = 0;
    // The smaller somebody is, the higher it jumps.
    if (move === 'hop') this.leap(undefined, undefined, 0.17 / this.size);
    if (move === 'spin') this.leap(undefined, undefined, 0.12);
    if (move === 'paws') this.leap(undefined, undefined, 0.07);
    if (move === 'ears')
      for (const { parts } of this.tips) {
        parts[1].speed += 3.4;
        parts[2].speed -= 2.6;
      }
  }
  /** Up, held for a moment, and down again: from 0 to 1. */
  private lift(move: Move, long: number) {
    const t = this.since[move];
    return ease(0, 0.09, t) * (1 - ease(long, long + 0.22, t));
  }
  override step(seconds: number, mood: Mood, paw: V3 | null, held: boolean, hide: number) {
    if (this.goes) this.went = this.goes;
    this.along += (+!!this.goes - this.along) * (1 - Math.exp(-seconds / 0.12));
    const [x, , z] = mul(this.went, this.along);
    const round = ease(0, 0.52, this.since.spin) * Math.PI * 2;
    this.slope = then(swing([0, 1, 0], unit([x, 1, z])), turn([0, 1, 0], round));
    super.step(seconds, mood, paw, held, hide);
  }
  /** Where the paws are while it dances, or nothing if they have nothing to do. */
  perform(seconds: number, mood: Mood, paw: V3 | null) {
    for (const move of Object.keys(this.since) as Move[]) this.since[move] += seconds;
    const [one, both] = [this.lift('paw', 0.3), this.lift('paws', 0.34)];
    const up = Math.max(one, both);
    this.near = up > 0.02 ? this.before(0.62, 0.4 + 0.7 * up, 0.16) : null;
    const wave = both > 0.02 ? this.before(-0.62, 0.4 + 0.7 * both, 0.16) : paw;
    const glad = Math.max(up, 1 - ease(0.25, 0.5, Math.min(this.since.hop, this.since.spin)));
    this.step(seconds, { ...mood, joy: Math.max(mood.joy, glad) }, wave, paw !== null, 0);
  }
}

/** Mo's head weighs a ton. It can do whatever it is asked, only not as fast as it is asked. */
export class Giant extends Mo {
  /** How far it has fallen behind the music, from 0 to 1. */
  dizzy = 0;
  private readonly nods: number[] = [];
  private flaps = 9;
  private clock = 0;

  nod() {
    // Whoever is still down when the next one comes does not get up for that one.
    this.dizzy = Math.min(
      1.25,
      this.dizzy + 0.42 * clamp((this.home[1] - this.nose[1]) / 0.3, 0, 1),
    );
    this.nods.push(0);
  }
  flap() {
    this.flaps = 0;
  }
  perform(seconds: number, mood: Mood) {
    this.clock += seconds;
    this.flaps += seconds;
    this.dizzy *= Math.exp(-seconds / 3);
    // Up, down on the beat, and back. What comes of it is up to the weight of the head.
    let [up, down] = [0, 0];
    this.nods.forEach((t, i) => {
      this.nods[i] = t + seconds;
      up += ease(0, 0.12, t) * (1 - ease(0.14, 0.24, t));
      down += ease(0.14, 0.26, t) * (1 - ease(0.5, 0.7, t));
    });
    while (this.nods[0] > 0.8) this.nods.shift();
    down = Math.min(1, down);
    const giddy = ease(0.35, 1, this.dizzy);
    const [c, s] = [Math.cos(this.clock * 4.6), Math.sin(this.clock * 4.6)];
    const goal = add(this.home, [
      0.1 * down + 0.09 * giddy * c,
      0.16 * Math.min(1, up) * (1 - down) - 0.66 * down + 0.05 * giddy * s,
      0.06 * giddy * s,
    ]);
    const look = add(mood.look, [0, 1.1 * giddy * s, 1.6 * giddy * c]);
    // With closed eyes one hears more.
    const joy = Math.max(mood.joy, down * (1 - giddy));
    this.step(seconds, { ...mood, look, joy, eager: mood.eager * (1 - 0.8 * giddy) }, goal, 7.5);
    this.finish(giddy);
  }
  /** Ears that shake, and lids that get heavy. */
  private finish(giddy: number) {
    const { rig, flaps } = this;
    const shake = 0.75 * Math.exp(-flaps / 0.2) * Math.sin(flaps * 27);
    if (Math.abs(shake) < 0.004 && giddy < 0.01) return;
    const way = spin(rig.turn[HEAD], [0, 0, 1]);
    for (const [k, ear] of [EAR_FAR, EAR_NEAR].entries()) {
      const q = turn(way, (k ? -1 : 1) * shake);
      rig.turn[ear] = then(q, rig.turn[ear]);
      rig.place[ear + 1] = add(rig.place[ear], spin(q, sub(rig.place[ear + 1], rig.place[ear])));
      rig.turn[ear + 1] = then(q, rig.turn[ear + 1]);
    }
    for (const eye of [EYE_FAR, EYE_NEAR]) {
      const [x, y, z] = rig.scale[eye];
      rig.scale[eye] = [x, Math.max(0.12, y * (1 - 0.5 * giddy)), z];
      rig.follow(eye);
    }
    rig.settle(0, 1, [0, 0, 0], 8.5, 0.3);
  }
}
