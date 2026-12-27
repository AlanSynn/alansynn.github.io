// Joins the crank to the forest inside the box. The whole box can be turned around to see what the crank turns, and
// whoever performs a hello of their own gets two new discs for it.
import { clamp } from '../stage/math';
import { Play, calm, shotOf } from '../meeting/perform';
import { Recorder } from '../meeting/record';
import { long, moment, verdict, type Meeting } from '../meeting/tape';
import { TURNS, radius } from './cams';
import { PACE, crank } from './crank';
import { BoxFilm, around, yawOf } from './film';
import { SHAFT, DEPTH } from './parts';

const TURN = Math.PI * 2,
  ONCE = TURN * TURNS,
  /** While somebody performs, the clock on the front goes around once in this many seconds. */
  LISTEN = 9,
  /** A box that was thrown comes to rest in about this time. */
  GLIDE = 0.42;
const root = document.querySelector<HTMLElement>('[data-film]')!;
const play = new Play<BoxFilm>(root);
const { words } = play;
const [handle, ring, turner, flip, end, size, label, paper, night] = [
  'crank',
  'ring',
  'turner',
  'flip',
  'end',
  'size',
  'label',
  'paper',
  'night',
].map((name) => play.find(name));
const fill = (text: string, seconds: number) =>
  text
    .replaceAll('{seconds}', seconds.toFixed(1))
    .replaceAll('{degrees}', Math.round((seconds / crank.pair.long) * 360).toFixed(0));

async function start() {
  if (!(await play.open((painter, cast) => new BoxFilm(painter, cast)))) return;
  const { film } = play;
  let mode: 'crank' | 'hand' | 'home' = 'crank';
  let side: 'front' | 'side' | 'back' = 'front';
  let spin = 0; // how fast the box turns
  let aim: number | null = null; // and where to
  let recorder: Recorder | null = null;
  let hold = 0.5; // seconds before the camera leaves the forest
  let sheets: [number, number, number, number][] = [];

  play.arrange = () => {
    const [start, front, back] = play.marks.map(shotOf);
    const was = film.views && side;
    film.views = { start, front, back };
    aim = null;
    if (was === 'back') film.yaw = yawOf(back);
    else if (was !== 'side') film.yaw = yawOf(front);
    sheets = [paper, night].map((el) => [
      el.offsetLeft,
      el.offsetTop,
      el.offsetWidth,
      el.offsetHeight,
    ]);
  };
  play.arrange();

  const outcome = (m: Meeting) => fill(words[verdict(m)], m.end - m.stop);

  // ---- the crank
  /** Its axle in the picture, and where the grip is when it points up or a quarter turn farther. */
  const lean = () => {
    const [c, u, s] = [film.gripAt(0, 0), film.gripAt(0), film.gripAt(TURN / 4)].map((p) =>
      film.view.place(p),
    );
    const up = [u[0] - c[0], u[1] - c[1]],
      across = [s[0] - c[0], s[1] - c[1]],
      r = Math.hypot(...up);
    // From the front its circle is almost a line. A hand still goes around it.
    if (Math.abs(across[0]) < 0.4 * r) across[0] = 0.4 * r * (Math.sign(across[0]) || 1);
    return { c, up, across, r };
  };
  const angleAt = ([x, y]: [number, number]) => {
    const { c, up, across } = lean(),
      [dx, dy] = [x - c[0], y - c[1]],
      det = across[0] * up[1] - across[1] * up[0],
      [u, v] = [(dx * up[1] - dy * up[0]) / det, (across[0] * dy - across[1] * dx) / det];
    return { a: Math.atan2(u, v), r: Math.hypot(u, v) };
  };
  crank.still = calm.matches;
  calm.addEventListener('change', () => (crank.still = calm.matches));
  let way = -1; // the last direction somebody turned it in
  let cranked = false; // and whether that is the last thing they did
  let grab = { a: 0, x: 0, y: 0, far: 0 };
  play.drag(
    handle,
    ([x, y]) => {
      if (mode !== 'crank' || film.homing) return false;
      play.begin();
      crank.hold();
      cranked = true;
      grab = { a: angleAt([x, y]).a, x, y, far: 0 };
      root.dataset.cranking = '';
    },
    ([x, y]) => {
      const { a, r } = angleAt([x, y]);
      grab.far = Math.max(grab.far, Math.hypot(x - grab.x, y - grab.y));
      // Right at the axle a hand has no direction.
      const by = around(grab.a, a) * clamp((r - 0.12) / 0.3, 0, 1);
      grab.a = a;
      if (by) crank.by(by);
      if (Math.abs(by) > 0.004) way = Math.sign(by);
    },
    () => {
      delete root.dataset.cranking;
      crank.let();
      // Whoever only clicks on it gets one turn.
      if (grab.far < 5) crank.run(crank.turned + way * TURN, TURN / PACE);
    },
  );
  const WAYS: Record<string, number> = {
    ArrowRight: 1,
    ArrowDown: 1,
    ArrowLeft: -1,
    ArrowUp: -1,
  };
  handle.addEventListener('keydown', (e) => {
    if (!WAYS[e.key] || mode !== 'crank') return;
    e.preventDefault();
    play.begin();
    crank.course = null;
    cranked = true;
    way = WAYS[e.key];
    crank.motor = (way * TURN) / PACE;
  });
  for (const type of ['keyup', 'blur'])
    handle.addEventListener(type, () => {
      crank.motor = 0;
      if (crank.still) crank.speed = 0;
    });

  // ---- what the page notices about the hand that turns it
  let was = 0,
    dwell = 0,
    farewell = false,
    told = '';
  /** What there is to try next. */
  const after = () => (side === 'back' ? undefined : seen ? 'own' : 'around');
  const tell = (key: string, next?: string, wait?: number) => {
    if (told === key) return;
    told = key;
    play.say(fill(words[key], crank.round.seconds), next && words[next], wait);
  };
  const notice = (seconds: number) => {
    const { share, now, speed, real, pair, course } = crank,
      { stop, end, met } = pair.meeting;
    const moved = around(was * TURN, share * TURN) / TURN;
    const before = share - moved;
    was = share;
    if (mode !== 'crank' || !play.used || course) return;
    const passed = (t: number) => {
      const at = t / pair.long;
      return [at - 1, at, at + 1].some((x) => (before - x) * (share - x) <= 0 && moved !== 0);
    };
    if (met !== null) {
      if (moved < 0 && passed(met - 0.12)) {
        farewell = true;
        tell('goodbye', after(), 5200);
      } else if (moved > 0 && passed(met)) tell('hello', farewell ? after() : undefined, 4000);
    } else if (moved > 0 && passed(end + 0.35)) tell(verdict(pair.meeting));
    else if (moved < 0 && passed(end + 0.2)) tell('calmed');
    const waits = cranked && Math.abs(speed / real) < 0.06 && now > stop + 0.08 && now < end - 0.08;
    dwell = waits ? dwell + seconds : 0;
    if (dwell > 0.7) tell('still');
  };

  // ---- turning the whole box
  const face = (to: 'front' | 'back', from = film.yaw) => {
    aim = from + around(from, yawOf(film.views[to]));
    if (calm.matches) film.yaw = aim;
  };
  let last = { x: 0, when: 0 };
  play.drag(
    turner,
    ([x]) => {
      if (mode !== 'crank' || film.homing || film.out < 1) return false;
      aim = null;
      spin = 0;
      cranked = false;
      last = { x, when: performance.now() };
      root.dataset.turning = '';
    },
    ([x]) => {
      const by = (last.x - x) / (film.views.front.scale * 1.3),
        when = performance.now(),
        dt = clamp((when - last.when) / 1000, 0.004, 0.1);
      film.yaw += by;
      spin += (by / dt - spin) * (1 - Math.exp(-dt / 0.05));
      last = { x, when };
    },
    () => {
      delete root.dataset.turning;
      if (performance.now() - last.when > 90 || calm.matches) spin = 0;
      spin = clamp(spin, -7, 7);
    },
  );
  flip.addEventListener('click', () => {
    if (mode !== 'crank') return;
    play.begin();
    cranked = false;
    face(film.behind < 0.5 ? 'back' : 'front');
  });
  let seen = false;
  const go = (seconds: number) => {
    if (aim !== null) {
      const w = 4.6;
      spin += ((aim - film.yaw) * w * w - 2 * w * spin) * seconds;
      if (Math.abs(spin) + Math.abs(aim - film.yaw) < 0.002) {
        film.yaw = aim;
        spin = 0;
        aim = null;
      }
    } else if (!('turning' in root.dataset)) {
      spin *= Math.exp(-seconds / GLIDE);
      // It likes to stand where its crank can be reached, and feels early where it would stop.
      const rest = film.yaw + spin * GLIDE;
      const [near] = (['front', 'back'] as const)
        .map((to) => ({ to, left: Math.abs(around(rest, yawOf(film.views[to]))) }))
        .sort((a, b) => a.left - b.left);
      if ((near.left < 0.5 || film.away(rest)) && near.left + Math.abs(spin) > 0.004)
        face(near.to, rest);
    }
    if (!('turning' in root.dataset)) film.yaw += spin * seconds;
    const { behind } = film;
    root.toggleAttribute('data-away', film.away());
    const now = behind < 0.16 ? 'front' : behind > 0.84 ? 'back' : 'side';
    if (now !== side) {
      side = root.dataset.side = now;
      // Each side has its own things to take hold of.
      if (side !== 'side') told = '';
      if (side === 'front') play.say(farewell ? words.own : words.hint);
      if (side === 'back') {
        if (seen) play.say(words.pull);
        else play.say(words.machine, words.pull, 5600);
        seen = true;
      }
    }
    const text = behind < 0.5 ? words.see_back : words.see_front;
    if (flip.textContent !== text) flip.textContent = text;
  };

  // ---- the wait, from behind
  /** How far around the shaft a place in the picture is, as a share of the whole way. */
  const shareAt = ([x, y]: [number, number]) => {
    const z = DEPTH.bori - 2.7;
    const [c, u, s] = (
      [
        [0, SHAFT, z],
        [0, SHAFT + 40, z],
        [-40, SHAFT, z],
      ] as [number, number, number][]
    ).map((p) => film.view.place(film.spotAt(p)));
    const [ux, uy, sx, sy] = [u[0] - c[0], u[1] - c[1], s[0] - c[0], s[1] - c[1]],
      [dx, dy] = [x - c[0], y - c[1]],
      det = sx * uy - sy * ux;
    return Math.atan2((dx * uy - dy * ux) / det, (sx * dy - sy * dx) / det) / TURN + crank.share;
  };
  /** Runs through the wait and what comes after it, so that a new one can be felt. */
  const show = () => {
    const { meeting } = crank.pair,
      { real } = crank;
    crank.run(crank.angle(Math.max(0, meeting.stop - 0.5)), real * 3.2, () =>
      crank.run(crank.ahead(Math.min(long(meeting) - 0.05, meeting.end + 1.6)), real, () => {
        told = '';
        play.say(outcome(meeting), words.again, 5200);
      }),
    );
  };
  let grip = 0;
  play.drag(
    end,
    (at) => {
      if (mode !== 'crank' || side !== 'back') return false;
      play.begin();
      crank.stop();
      cranked = false;
      grip = around(crank.round.to * TURN, shareAt(at) * TURN) / TURN;
      root.dataset.pull = '';
    },
    (at) => {
      const { to } = crank.round;
      const want = to + around(to * TURN, (shareAt(at) - grip) * TURN) / TURN;
      told = '';
      play.say(outcome(crank.until(want)));
    },
    () => {
      delete root.dataset.pull;
      show();
    },
  );
  end.addEventListener('keydown', (e) => {
    const by = { ArrowRight: 0.1, ArrowUp: 0.1, ArrowLeft: -0.1, ArrowDown: -0.1 }[e.key];
    if (!by || mode !== 'crank') return;
    e.preventDefault();
    play.begin();
    crank.stop();
    cranked = false;
    told = '';
    play.say(outcome(crank.stretch(crank.round.seconds + by)));
  });

  // ---- a new hello from the front
  const begin = () => {
    if (film.homing && !film.holding && !keys()) {
      film.homing = false;
      return play.say(words.own);
    }
    film.written = null;
    film.arrive();
    listen();
  };
  /** The clock begins again, and the crank with it. */
  const listen = () => {
    const from = Math.floor(crank.turned / ONCE + 1e-6) * ONCE;
    film.slip += crank.turned - from;
    crank.turned = from;
    mode = 'hand';
    recorder = new Recorder(film);
    film.dial((waited = { from: 0, to: 0 }));
    play.say(words.writing);
  };
  const keys = () => document.activeElement === play.find('paw');
  const move = play.hand({
    take: () => {
      if (mode === 'hand' || film.homing) return;
      // Somebody tries again before both of them are home.
      if (mode === 'home') return listen();
      const rest = Math.round(crank.turned / ONCE) * ONCE;
      film.homing = true;
      crank.run(rest, Math.max(12, Math.abs(rest - crank.turned) * 3.2), begin);
    },
    let_: () => {
      if (mode === 'hand') mode = 'home';
    },
  });
  let waited = { from: 0, to: 0 };
  const write = (seconds: number) => {
    const note = recorder!;
    note.add(seconds);
    const at = Math.min(0.985, note.clock / LISTEN);
    crank.turned = Math.floor(crank.turned / ONCE + 1e-6) * ONCE + at * ONCE;
    // The clock draws every pause while it lasts, and keeps the longest one.
    const { stillness } = film;
    if (film.holding && stillness > 0.2 && stillness / LISTEN > waited.to - waited.from) {
      waited = { from: Math.max(0, at - stillness / LISTEN), to: at };
      film.dial(waited);
    }
    const fled = note.fled();
    if (fled) {
      // One take is one hello. Nobody can hold on to a paw that has just startled somebody.
      play.drop();
      mode = 'home';
      play.say(outcome(fled));
    }
    if (mode === 'home' && note.over) finish();
  };
  const finish = () => {
    const meeting = recorder!.done();
    recorder = null;
    waited = { from: 0, to: 0 };
    mode = 'crank';
    // The clock goes on to its beginning, and the crank with it.
    const next = Math.ceil(crank.turned / ONCE) * ONCE;
    film.slip += crank.turned - next;
    crank.turned = next;
    was = 0;
    told = '';
    if (!meeting) {
      film.dial(crank.round);
      return play.say(words.small);
    }
    if (meeting.met !== null && meeting.end - meeting.stop < 0.25) {
      crank.lay(meeting);
      return play.say(words.soon, words.yours, 4600);
    }
    crank.lay(meeting);
    root.dataset.cut = '';
    const wait = meeting.end - meeting.stop;
    play.say(
      wait < 0.25 ? outcome(meeting) : fill(words.cut, wait),
      meeting.fast ? undefined : words.yours,
      4600,
    );
  };

  play.before = (seconds) => {
    if (hold > 0) hold -= seconds;
    else if (film.out < 1) {
      film.out = Math.min(1, film.out + seconds / 2.6);
      root.toggleAttribute('data-out', film.out > 0.62);
    }
    go(seconds);
    film.slip *= Math.exp(-seconds * 5);
    if (mode === 'crank') crank.step(performance.now());
    // The crank may just have run home for somebody who wants to say hello.
    if (mode === 'crank') film.written = moment(crank.pair.meeting.beats, crank.now);
  };
  play.after = (seconds) => {
    move(seconds);
    if (mode !== 'crank') write(seconds);
    notice(seconds);
    place();
  };

  // ---- handles and words where things are
  const place = () => {
    const { view } = film,
      { c, r } = lean(),
      wide = Math.max(2 * r + 54, 108);
    handle.style.width = handle.style.height = `${wide.toFixed(1)}px`;
    play.put(handle, [c[0] - wide / 2, c[1] - wide / 2]);
    play.put(ring, view.place(film.gripAt(crank.turned + film.slip)));
    const { round, pair, share, now } = crank;
    handle.setAttribute('aria-valuenow', Math.round(share * 100).toFixed(0));
    handle.setAttribute(
      'aria-valuetext',
      words.moment.replace('{now}', now.toFixed(1)).replace('{long}', pair.long.toFixed(1)),
    );
    if (side === 'back') {
      const out = radius(pair.mo, round.to) + 9.5;
      const [p, q] = [round.to, round.to + 0.01].map((s) => view.place(film.onDisc('mo', s, out)));
      end.style.transform = `translate(${p[0].toFixed(1)}px, ${p[1].toFixed(1)}px) rotate(${Math.atan2(q[1] - p[1], q[0] - p[0]).toFixed(3)}rad)`;
      const text = fill(words.size, round.seconds);
      if (size.textContent !== text) size.textContent = text;
      const [x, y] = view.place(film.spotAt([-68, SHAFT - 13, -67]));
      play.put(label, [x, y]);
      // The handle goes around with the discs, and passes the words.
      const [u, v] = [p[0] - x, p[1] - y];
      const near = u > -24 && u < label.offsetWidth + 24 && v > -32 && v < label.offsetHeight + 14;
      label.toggleAttribute('data-behind', near);
      end.setAttribute('aria-valuenow', round.seconds.toFixed(1));
      end.setAttribute('aria-valuetext', text + ' ' + outcome(pair.meeting));
    }
    // The words are written on the wall, and the box stands in front of it. Inside the forest they are light.
    const { edges } = film;
    for (const [i, el] of [paper, night].entries()) {
      const [x, y, w, h] = sheets[i];
      const lines = edges.map((line) =>
        line.map((p) => `${(p[0] - x).toFixed(1)} ${(p[1] - y).toFixed(1)}`).join('L'),
      );
      if (!i) lines.push(`-40 -40H${w + 40}V${h + 40}H-40`);
      el.style.clipPath = `path(evenodd, 'M${lines.join('ZM')}Z')`;
    }
  };

  const { met } = crank.pair.meeting;
  if (calm.matches) {
    film.out = 1;
    hold = 0;
    root.dataset.out = '';
    crank.turned = crank.ahead(met! + 0.9);
  } else {
    crank.turned = 0;
    crank.run(crank.ahead(met! + 0.95), crank.real);
  }
  root.dataset.side = side;
  film.written = moment(crank.pair.meeting.beats, crank.now);
  play.start();
  // With reduced motion they are already there.
  if (calm.matches) for (let i = 0; i < 120; i++) film.step(1 / 60, true);
  play.say(words.hint);
}

start().catch((problem) => console.error(problem));
