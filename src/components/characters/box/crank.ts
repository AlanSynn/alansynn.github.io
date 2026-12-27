// One crank for the whole page. The box turns it in three dimensions and the drawing below it on paper, and both of them
// show the same moment. It is heavy enough to go on for a while when the hand lets go.
import { clamp } from '../stage/math';
import { plain } from '../stage/take';
import { rehearse, type Meeting } from '../meeting/tape';
import { TURNS, pair, wait, type Pair, type Wait } from './cams';

const TURN = Math.PI * 2,
  /** Radians for one meeting. */
  ONCE = TURN * TURNS,
  FAST = 26;
/** An easy pace for a hand: one turn in this many seconds. */
export const PACE = 1.6;

interface Course {
  to: number;
  rate: number;
  done?: () => void;
}
export const crank = {
  pair: null as unknown as Pair,
  round: null as unknown as Wait,
  turned: 0,
  /** Radians a second. */
  speed: 0,
  held: false,
  /** Turns by itself at this speed for as long as a key is down. */
  motor: 0,
  /** Whether it stops with the hand. */
  still: false,
  course: null as Course | null,
  heard: [] as (() => void)[],
  last: 0,
  moved: 0,

  /** Two new discs on the same shaft. */
  lay(meeting: Meeting) {
    this.pair = pair(meeting);
    this.round = wait(this.pair);
    this.heard.forEach((tell) => tell());
  },
  /** How far around the shaft is, from 0 to 1, and which second of the meeting that is. */
  get share() {
    const x = this.turned / ONCE;
    return x - Math.floor(x);
  },
  get now() {
    return this.share * this.pair.long;
  },
  /** Radians for one second of the meeting. */
  get real() {
    return ONCE / this.pair.long;
  },
  /** The angle nearest to where it stands now that shows this second. */
  angle(second: number) {
    const share = second / this.pair.long;
    return (share + Math.round(this.turned / ONCE - share)) * ONCE;
  },
  /** The same hello with another wait. */
  stretch(seconds: number) {
    const { hello } = this.pair.meeting;
    const next = rehearse({ ...hello, wait: clamp(seconds, 0, 6) });
    this.lay(next);
    return next;
  },
  /** The same hello with a wait that ends at this share of the way around. */
  until(share: number) {
    // A longer wait makes the whole way around longer, so the second guess is the right one.
    const { long, meeting } = this.pair;
    const first = this.stretch(share * long - meeting.stop);
    return this.stretch(share * this.pair.long - first.stop);
  },
  /** The next angle that shows it if the crank only goes forwards. */
  ahead(second: number) {
    const share = second / this.pair.long;
    return (share + Math.ceil(this.turned / ONCE - share)) * ONCE;
  },
  hold() {
    this.course = null;
    this.speed = this.motor = 0;
    this.held = true;
    this.moved = performance.now();
  },
  by(angle: number) {
    this.turned += angle;
    const now = performance.now(),
      seconds = clamp((now - this.moved) / 1000, 0.004, 0.1);
    this.moved = now;
    this.speed += (angle / seconds - this.speed) * (1 - Math.exp(-seconds / 0.05));
  },
  let() {
    this.held = false;
    this.speed = this.still ? 0 : clamp(this.speed, -FAST, FAST);
  },
  stop() {
    this.course = null;
    this.speed = this.motor = 0;
  },
  /** Turns by itself to an angle, at most this fast. */
  run(to: number, rate: number, done?: () => void) {
    this.held = false;
    this.course = { to, rate, done };
  },
  /** Whoever draws the next picture moves it along. In one picture it only moves once. */
  step(now: number) {
    const seconds = this.last ? Math.min((now - this.last) / 1000, 0.05) : 0;
    this.last = Math.max(this.last, now);
    if (seconds <= 0) return;
    const { course } = this;
    if (this.held) {
      // The hand rests.
      if (now - this.moved > 70) this.speed *= Math.exp(-seconds / 0.05);
      return;
    }
    if (course) {
      const left = course.to - this.turned;
      const want = Math.sign(left) * Math.min(course.rate, Math.abs(left) * 5 + 0.25);
      this.speed += (want - this.speed) * (1 - Math.exp(-seconds / 0.09));
      const by = this.speed * seconds;
      if (Math.abs(left) < 0.012 || (Math.abs(by) >= Math.abs(left) && by * left > 0)) {
        this.turned = course.to;
        this.speed = 0;
        this.course = null;
        course.done?.();
      } else this.turned += by;
      return;
    }
    if (this.motor) this.speed += (this.motor - this.speed) * (1 - Math.exp(-seconds / 0.12));
    else {
      this.speed *= Math.exp(-seconds / 0.62);
      this.speed -= Math.sign(this.speed) * Math.min(Math.abs(this.speed), 0.55 * seconds);
    }
    this.turned += this.speed * seconds;
  },
};
crank.lay(rehearse(plain(0.6, 0.02, 2.2)));
