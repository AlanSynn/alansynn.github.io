// Joins the log to the page: a hand on the crank, a hand on the wood, acorns, and a link that carries a tune.
import { Story, fill } from '../after/story';
import { calm } from '../meeting/perform';
import { add, clamp, type V3 } from '../stage/math';
import type { Pull } from './drum';
import { AcornFilm } from './film';
import { crank, hub, nut } from './log';
import { Sound } from './sound';
import { EASY, ROWS, STEPS, filled, missing, read, write, type Hole } from './tune';

const story = new Story<AcornFilm>(document.querySelector<HTMLElement>('[data-film]')!);
const { root, words } = story;
/** The fastest that Bori keeps up with, in turns a minute. */
const MOST = 60;
/** A pointer that has moved less than this has only tapped. */
const SLIP = 9;
type XY = [number, number];
const TURN = Math.PI * 2;
const apart = (a: XY, b: XY) => Math.hypot(a[0] - b[0], a[1] - b[1]);
/** How many places on the circle of the crank are compared with where a hand is. */
const AROUND = 48;
const wrap = (a: number) => a - Math.round(a / TURN) * TURN;
/** A hand on the crank: where it is, where it went down, and how far that was from the handle. */
interface Hand {
  at: XY;
  down: XY;
  off: XY;
  /** Which part of the circle it is at, how far it has turned the crank in all, and how fast it goes around. */
  near: number;
  turn: number;
  speed: number;
  t: number;
  /** How fast Bori was turning before. */
  pace: number;
  slid: boolean;
}

async function start() {
  if (!(await story.open((painter, cast) => new AcornFilm(painter, cast)))) return;
  const { film } = story;
  const { drum } = film;
  const sound = new Sound();
  const [wood, here, heap, handle, line] = ['holes', 'here', 'heap', 'crank', 'line'].map((name) =>
    story.find(name),
  );
  const pace = () => (drum.pace / TURN) * 60;
  /** Bori takes over at this speed, in turns a minute. */
  const turnAt = (speed: number) => (drum.pace = (clamp(speed, -MOST, MOST) / 60) * TURN);

  story.measured = () => {
    film.places = story.marks.slice(2).map((mark) => {
      const style = getComputedStyle(mark);
      const [nose, bori, heap] = ['nose', 'bori', 'heap'].map(
        (name) =>
          style
            .getPropertyValue('--' + name)
            .trim()
            .split(/\s+/)
            .map(Number) as V3,
      );
      return { nose, bori, heap };
    });
  };

  // ---- what the page says
  const said = new Set<string>();
  /** Says something the first time it is true. */
  const once = (key: string, next?: string) => {
    if (said.has(key)) return;
    said.add(key);
    story.say(words[key], next && words[next], 5200);
  };
  const touch = () => {
    story.begin();
    sound.wake();
  };
  /** How fast a dance was that somebody has sent, until the visitor has touched anything. */
  let given: number | null = null;
  // Some browsers only allow sound when a finger is lifted.
  document.addEventListener('pointerup', () => {
    if (!film.on || (!story.used && given === null)) return;
    sound.wake();
    if (given !== null && !drum.pace) turnAt(given);
    given = null;
  });

  // ---- the crank
  let hand: Hand | null = null;
  /** The turn that brings the handle closest to this place in the picture. */
  const nearest = (at: XY) => {
    const far = Array.from(
      { length: AROUND },
      (_, i) => apart(film.view.place(crank((i / AROUND) * TURN)), at) ** 2,
    );
    const best = far.indexOf(Math.min(...far));
    const [a, b, c] = [-1, 0, 1].map((by) => far[(best + by + AROUND) % AROUND]);
    // Between these places the distance changes like a parabola.
    return ((best + (a - c) / (2 * (a - 2 * b + c))) / AROUND) * TURN;
  };
  /**
   * What the hand means for the axle. It counts how far it has gone around, so a log that lags behind still turns the same
   * way as the hand. Close to the axle a hand has no lever.
   */
  const pull = ({ at, off, near, turn, speed, t }: Hand): Pull => {
    const middle = film.view.place(hub());
    const lever =
      apart([at[0] + off[0], at[1] + off[1]], middle) / apart(film.view.place(crank(near)), middle);
    return {
      off: clamp(turn - drum.turn, -0.6, 0.6),
      speed: performance.now() - t > 60 ? 0 : speed,
      grip: clamp(lever * 2 - 0.3, 0, 1),
    };
  };
  /** How fast the log is, without the shaking of a hand. */
  let speed = 0;
  /** When the log was where, in the last moments. A crank never turns evenly, so its tempo is what is left of that. */
  let beat: [number, number][] = [];
  let clock = 0;
  const release = (tempo: number) => {
    drum.pull = drum.held = null;
    turnAt(calm.matches || Math.abs(speed) < 0.22 ? 0 : (tempo / TURN) * 60);
  };
  // Bori holds the crank still for a hand that comes for it. If nobody takes it, the log turns on.
  let stays = 0;
  let fresh = true;
  const go = () => {
    if (stays) drum.held = null;
    stays = 0;
  };
  handle.addEventListener('pointermove', (e) => {
    // Without a movement it was the handle that came to the hand.
    if (!fresh || e.pointerType !== 'mouse' || !(e.movementX || e.movementY)) return;
    if (!stays) drum.held = drum.turn;
    stays = clock + 0.9;
  });
  handle.addEventListener('pointerleave', () => {
    fresh = true;
    go();
  });
  story.drag(
    handle,
    (at) => {
      touch();
      // Whoever lets go of a turning crank wants it to turn, also when the hand is still there.
      fresh = false;
      go();
      const p = film.view.place(crank(drum.turn));
      hand = {
        at,
        down: at,
        off: [p[0] - at[0], p[1] - at[1]],
        near: nearest(p),
        turn: drum.turn,
        speed: 0,
        t: performance.now(),
        pace: drum.pace,
        slid: false,
      };
      beat = [[clock, drum.turn]];
      drum.pace = 0;
    },
    (at) => {
      const was = hand!;
      const t = performance.now();
      const seconds = Math.max(0.004, (t - was.t) / 1000);
      const near = nearest([at[0] + was.off[0], at[1] + was.off[1]]);
      const by = wrap(near - was.near);
      const speed = was.speed + (by / seconds - was.speed) * (1 - Math.exp(-seconds / 0.03));
      const slid = was.slid || apart(at, was.down) > SLIP;
      hand = { ...was, at, near, turn: was.turn + by, speed, t, slid };
    },
    () => {
      const [[t, turn]] = beat;
      release((drum.turn - turn) / Math.max(0.1, clock - t));
      // Whoever only taps it leaves the turning to Bori.
      if (!hand!.slid) turnAt(hand!.pace ? 0 : EASY);
      hand = null;
    },
  );
  handle.addEventListener('keydown', (e) => {
    const by = { ArrowRight: 4, ArrowUp: 4, ArrowLeft: -4, ArrowDown: -4 }[e.key];
    const stop = e.key === 'Enter' || e.key === ' ';
    if (!by && !stop) return;
    e.preventDefault();
    touch();
    turnAt(by ? pace() + by : pace() ? 0 : EASY);
  });

  // ---- acorns
  /** The hole that the ring points at. */
  let ask: Hole | null = null;
  let mine: Hole | null = null;
  const WHO = ['mo', 'snow', 'cocoa', 'dove', 'bori'];
  const put = (hole: Hole, from?: V3) => {
    film.put(hole, from);
    [ask, mine] = [null, hole];
    if (film.scene === 2) once('wait');
    else once('for_' + WHO[hole.row]);
    remember();
  };
  const carry = ([x, y]: XY, { pointerType }: PointerEvent) => {
    // Nobody can see what is right below a finger.
    if (pointerType === 'touch') y -= 40;
    const hole = film.under(x, y);
    const free = hole && !filled(drum.tune, hole) ? hole : null;
    film.over = free;
    film.carried = free
      ? nut(drum, free, 0.1)
      : film.view.reach(x, y, add(hub(), [-0.6, 0.1, 0.4]));
    // Bori holds the log still for whoever aims at it.
    drum.held = hole ? (drum.held ?? drum.turn) : null;
  };
  const let_ = () => {
    const { over, carried } = film;
    if (carried && over) put(over, carried);
    else if (carried) film.drop(carried);
    film.over = film.carried = drum.held = null;
  };
  story.drag(
    heap,
    (at, e) => {
      touch();
      carry(at, e);
    },
    carry,
    let_,
  );

  // The wood: a hand on it stops it, turns it, picks an acorn out of it or puts one in.
  let grip: { hole: Hole | null; at: XY; angle: number; turn: number; far: boolean } | null = null;
  story.drag(
    wood,
    (at) => {
      touch();
      const hole = film.under(...at);
      grip = { hole, at, angle: film.grip(...at), turn: drum.turn, far: false };
      drum.held = drum.turn;
      film.over = hole;
    },
    (at, e) => {
      if (film.carried) return carry(at, e);
      if (!grip || (!grip.far && apart(at, grip.at) < SLIP)) return;
      if (!grip.far && grip.hole && filled(drum.tune, grip.hole)) {
        film.pick(grip.hole);
        remember();
        return carry(at, e);
      }
      grip.far = true;
      film.over = null;
      drum.held = grip.turn + grip.angle - film.grip(...at);
    },
    () => {
      if (film.carried) let_();
      else if (grip?.far) release(speed);
      else {
        drum.held = null;
        if (grip?.hole) toggle(grip.hole);
      }
      grip = null;
    },
  );
  const toggle = (hole: Hole) => {
    if (!filled(drum.tune, hole)) return put(hole);
    film.drop(film.pick(hole));
    remember();
  };
  wood.addEventListener('pointermove', (e) => {
    if (grip || e.pointerType !== 'mouse') return;
    film.over = film.under(...story.here(e));
    wood.toggleAttribute('data-acorn', !!film.over && filled(drum.tune, film.over));
  });
  wood.addEventListener('pointerleave', () => !grip && (film.over = null));

  // The same with the keyboard: a light goes from hole to hole, and the log turns so that it can be seen.
  let at: Hole = missing(drum.tune, [3])!;
  let aim: number | null = null;
  const tell = () => {
    film.over = at;
    const state = words[filled(drum.tune, at) ? 'full' : 'free'];
    story.say(fill(words.hole, { row: at.row + 1, step: at.step + 1, state }));
  };
  wood.addEventListener('focus', () => wood.matches(':focus-visible') && tell());
  wood.addEventListener('blur', () => (film.over = drum.held = aim = null));
  wood.addEventListener('keydown', (e) => {
    const move = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[
      e.key
    ];
    const press = e.key === 'Enter' || e.key === ' ';
    if (!move && !press) return;
    e.preventDefault();
    if (move) {
      const step = (at.step + move[1] + STEPS) % STEPS;
      at = { row: (at.row + move[0] + ROWS) % ROWS, step };
      if (!drum.pace) aim = drum.turn + drum.angle(step) - 0.7;
      return tell();
    }
    touch();
    drum.held = aim = null;
    toggle(at);
  });

  // ---- sound
  const hush = story.find('sound');
  const show = () => {
    root.toggleAttribute('data-quiet', sound.quiet);
    hush.setAttribute('aria-label', words[sound.quiet ? 'sound' : 'hush']);
  };
  show();
  hush.addEventListener('click', async () => {
    sound.quiet = !sound.quiet;
    show();
    await sound.wake();
    sound.tok();
  });

  // ---- a tune in the address bar
  let kept = false;
  const keep = () => {
    const tune = write(drum.tune, pace() || EASY);
    history.replaceState(history.state, '', location.pathname + '#tune=' + tune);
  };
  const remember = () => kept && window.setTimeout(keep, 400);
  story.find('copy').addEventListener('click', async () => {
    kept = true;
    keep();
    try {
      await navigator.clipboard.writeText(location.href);
      story.say(words.copied);
    } catch {
      story.say(words.kept);
    }
  });
  /** Somebody sent a dance. It begins where all of them can be seen. */
  const receive = () => {
    const sent = read(location.hash);
    if (!sent) return;
    given = sent.pace;
    drum.change(sent.tune);
    turnAt(calm.matches ? 0 : given);
    root.querySelector('#last')!.scrollIntoView({ behavior: 'instant' });
    story.say(words.received);
  };
  window.addEventListener('hashchange', receive);
  receive();

  // ---- what happens in the film
  film.onpluck = (hole, ago) => {
    sound.pluck(hole.row, ago);
    if (film.scene === 2 && mine?.row === hole.row && mine.step === hole.step) once('rang', 'more');
  };
  let fallen = calm.matches;
  film.ontok = () => {
    sound.tok();
    if (!fallen && film.scene === 2) once('first');
    fallen = true;
  };
  let turned = 0;
  story.enter = (scene) => {
    ask = null;
    if (scene === 2) {
      if (!drum.pace) turned = 0;
      story.say(fallen ? words.first : '');
    }
    if (scene !== 3) return;
    if (given === null) {
      story.say(words.hint_last);
      ask = missing(drum.tune, [1, 2, 3]);
    }
    if (!drum.pace && !calm.matches) turnAt(EASY);
  };
  let was = drum.turn;
  story.each = (seconds) => {
    clock += seconds;
    if (hand) {
      drum.pull = pull(hand);
      beat.push([clock, drum.turn]);
      if (beat[0][0] < clock - 0.8) beat.shift();
    }
    if (stays && clock > stays) go();
    if (aim !== null) drum.held = drum.turn + clamp(aim - drum.turn, -9 * seconds, 9 * seconds);
    speed += (drum.speed - speed) * (1 - Math.exp(-seconds / 0.12));
    turned += Math.abs(drum.turn - was);
    was = drum.turn;
    const { scene, built } = film;
    if (scene === 2 && turned > TURN * 0.9 && !mine && !said.has('gap')) {
      ask = missing(drum.tune, [3]);
      if (ask) once('gap');
    }
    if (film.on && film.mo.dizzy > 0.95) once('dizzy');
    if (scene === 2 && mine && drum.speed < -0.8) once('back');
    if (Math.abs(drum.speed) > 9.5) once('spun');
    if (drum.tune.some((row) => row)) said.delete('silent');
    else once('silent');

    story.put(handle, film.view.place(crank(drum.turn)));
    const idle = built === 1 && !hand && !drum.pace && !grip;
    handle.toggleAttribute('data-ring', idle && scene === 2 && turned < TURN * 0.4);
    handle.setAttribute('aria-valuenow', pace().toFixed(0));
    const front = ask ? drum.angle(ask.step) : 9;
    let seen = built === 1 && front > -0.35 && front < 1.7 && !grip && !film.carried;
    if (seen) {
      const place = film.view.place(nut(drum, ask!, 0));
      const [below, top] = [line, wood].map((el) => el.getBoundingClientRect().top);
      // The word under the ring stays clear of what the page says at the bottom.
      seen = place[1] + 66 < below - top;
      story.put(here, place);
    }
    here.toggleAttribute('data-ring', seen);
    story.put(heap, film.view.place(film.source));
    outline();
  };
  /** Only the log itself takes hold of a finger. Everywhere else the page scrolls. */
  let shape = '';
  const outline = () => {
    const now = film.outline.map((p) =>
      film.view
        .place(p)
        .map((v) => v.toFixed(0) + 'px')
        .join(' '),
    );
    if (now.join() !== shape) wood.style.clipPath = `polygon(${(shape = now.join())})`;
  };
  story.run();
}
start().catch((problem) => console.error(problem));
