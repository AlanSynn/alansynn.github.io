// Joins the board to the clearing. Whatever moves the board moves both of them, and whoever takes the paw cuts a new one.
import { RUSH, type Who } from '../stage/film';
import { clamp, mix } from '../stage/math';
import type { Hello } from '../stage/take';
import { MM, SPEED, TOP, cut, type Piece } from '../meeting/board';
import { Play, calm, noseOf } from '../meeting/perform';
import { Recorder } from '../meeting/record';
import { shelf } from '../meeting/shelf';
import { moment, rehearse, verdict, type Meeting } from '../meeting/tape';
import { UnderFilm } from './film';

const root = document.querySelector<HTMLElement>('[data-film]')!;
const play = new Play<UnderFilm>(root);
const { words } = play;
const [end, span, wheels, board, again, turn] = [
  'end',
  'span',
  'wheels',
  'board',
  'again',
  'turn',
].map((name) => play.find(name));
const [label, names] = [
  span.querySelector('b')!,
  [...root.querySelectorAll<HTMLElement>('[data-name]')],
];
const NAME: Record<Who, string> = { bori: words.bori, mo: words.mo };
const cm = (seconds: number) => ((seconds * SPEED) / 10).toFixed(0);
const fill = (text: string, seconds: number, who: Who) =>
  text
    .replaceAll('{seconds}', seconds.toFixed(1))
    .replaceAll('{cm}', cm(seconds))
    .replaceAll('{lead}', NAME[who])
    .replaceAll('{other}', NAME[who === 'bori' ? 'mo' : 'bori']);

async function start() {
  if (!(await play.open((painter, cast) => new UnderFilm(painter, cast, rehearse(RUSH))))) return;
  const { film } = play;
  const { track } = film;
  /** The board as it lies there now. */
  const here = () => track.find(film.shift + film.now);
  const meeting = () => here().piece.meeting!;
  let home = 0; // where the wheels stand when nobody moves them
  let mode: 'board' | 'hand' | 'home' = 'board';
  let speed = 0;
  let goal: number | null = null; // the board glides there
  let roll: number | null = null; // or runs there at the speed of the meeting
  let lag = 0;
  let show = false; // whether the wait can be pulled
  let note = new Recorder(film);
  let blank: { from: number; piece: Piece } | null = null;
  let last: Piece = here().piece;
  let inset = 20; // nothing is written closer to the side of the picture
  let wide = 0;
  let sizes: number[] = [0, 0, 0];

  play.arrange = () => {
    const [a, b] = [0, play.width].map((x) => {
      const shot = play.shots[0];
      return shot.point[0] + (x - shot.at[0]) / shot.scale;
    });
    film.window = [a - 0.3, b + 0.3];
    film.wires = [0.92, Math.max(-1.75, a + 0.3)];
    home = (a + (b - a) * (play.width < 720 ? 0.5 : 0.52)) / MM;
    film.now = home;
    film.settle(noseOf(play.marks[0]));
    inset = parseFloat(getComputedStyle(play.find('foot')).left) || 20;
    wide = label.offsetWidth;
    sizes = names.map((name) => name.offsetWidth);
  };
  play.arrange();
  film.shift = -home;

  // ---- the board moves both of them
  let then: (() => void) | null = null; // once the run is over
  let later = 0;
  const stop = () => {
    clearTimeout(later);
    goal = roll = then = null;
    speed = 0;
  };
  /** The wheels go back to their place and take the board with them. */
  let back: (() => void) | null = null;
  const settle = (next: () => void) => {
    back = next;
  };
  const glide = (to: number) => {
    stop();
    if (calm.matches) film.shift = to;
    else goal = to;
  };
  /** Runs once through the piece that lies there, from its beginning or from `t` seconds. */
  const run = (t = 0, next = words.next) => {
    const { start, piece } = here();
    show = false;
    stop();
    film.shift = start + t * SPEED - film.now;
    roll = start + piece.long - film.now;
    then = () => {
      play.say(outcome(meeting()), next);
      if (play.used) later = window.setTimeout(offer, 500);
    };
  };
  const outcome = (m: Meeting) => fill(words[verdict(m)], m.end - m.stop, m.who);
  /** Pulls the board back to the end of the wait and offers it. */
  const offer = () => {
    const { start, piece } = here();
    const m = piece.meeting!;
    show = true;
    glide(start + m.end * SPEED - film.now);
  };

  // ---- a new hello is cut while the hand moves
  const take = () => {
    stop();
    show = false;
    if (mode === 'board') {
      const edge = film.shift + film.window[1] / MM + 10,
        at = track.find(edge),
        from = at.start + at.piece.long;
      last = here().piece;
      note = new Recorder(film);
      const piece: Piece = {
        long: Infinity,
        meeting: null,
        at: (x) => {
          // The saw is a little ahead of the wheels.
          if (x > note.clock * SPEED + 19 || !fresh) return null;
          return fresh.at(Math.min(x, note.clock * SPEED));
        },
      };
      blank = { from, piece };
      track.lay(from, piece);
      lag = from - film.now - film.shift;
      film.written = null;
    } else {
      // Somebody tries again before both of them are home. The board goes back to where this piece begins.
      lag -= note.clock * SPEED;
      note = new Recorder(film);
    }
    mode = 'hand';
  };
  let fresh: Piece | null = null;
  const write = (seconds: number) => {
    note.add(seconds);
    fresh = cut(
      {
        who: film.who,
        hello: film.hello[film.who],
        beats: note.beats,
        stop: 0,
        end: 0,
        met: null,
        what: 'apart',
        fast: false,
      },
      false,
    );
    lag *= Math.exp(-seconds * 11);
    film.shift = blank!.from + note.clock * SPEED - film.now - lag;
    film.cutting = true;
    if (lag < 12 && !calm.matches) {
      const { low, high } = film.wheels;
      for (const y of [low - 10, high + 10])
        film.dust.spray(film.onBoard(film.now + 20 + lag, y), [0.9, 0.9, 0.5]);
    }
  };
  const finish = () => {
    film.cutting = false;
    mode = 'board';
    const m = note.done();
    const { from } = blank!;
    blank = fresh = null;
    if (!m) {
      track.lay(from, last);
      film.shift = from - film.now;
      play.say(fill(words.small, 0, film.who));
      return;
    }
    last = cut(m);
    track.lay(from, last);
    film.shift = from + last.long - film.now - 1;
    shelf.put({ meeting: m });
    const wait = m.end - m.stop;
    play.say(
      wait < 0.25 ? outcome(m) : fill(words.wood, wait, m.who),
      m.fast ? undefined : fill(words.pull, wait, m.who),
      2600,
    );
    offer();
  };

  play.before = (seconds) => {
    if (back) {
      const step = (home - film.now) * (calm.matches ? 1 : 1 - Math.exp(-seconds * 9));
      film.now += step;
      film.shift -= step;
      if (Math.abs(home - film.now) < 0.4) {
        const next = back;
        back = null;
        next();
      }
    }
    if (mode === 'board') {
      if (goal !== null) {
        film.shift = mix(film.shift, goal, 1 - Math.exp(-seconds * 4.5));
        if (Math.abs(goal - film.shift) < 0.2) goal = null;
      } else if (roll !== null) {
        film.shift = Math.min(roll, film.shift + SPEED * seconds);
        if (film.shift >= roll) {
          const next = then;
          roll = then = null;
          film.shift -= 1;
          next?.();
        }
      } else if (Math.abs(speed) > 3) {
        film.shift += speed * seconds;
        speed *= Math.exp(-seconds / 0.3);
      }
      const { x, piece } = here();
      if (piece.meeting) film.written = moment(piece.meeting.beats, x / SPEED);
    }
  };

  const move = play.hand({
    take,
    // Whoever startled Mo may still be holding on when all of it is over.
    let_: () => {
      if (mode === 'hand') mode = 'home';
    },
  });
  play.after = (seconds) => {
    move(seconds);
    if (mode !== 'board' && blank && seconds) {
      write(seconds);
      const fled = note.fled();
      if (fled) {
        // One take is one hello. Nobody can hold on to a paw that has just startled somebody.
        play.drop();
        mode = 'home';
        play.say(outcome(fled));
      }
      if (mode === 'home' && note.over) finish();
      else if (!note.gone) play.say(fill(words.cutting, note.clock, film.who));
    }
    film.dust.step(seconds, film.onBoard(0, 262)[1]);
    place();
  };

  // ---- handles and words where things are
  const place = () => {
    const { start, piece } = here();
    const m = piece.meeting;
    const at = (x: number, y: number) => film.view.place(film.onBoard(x - film.shift, y));
    const zero = at(0, 0)[0],
      unit = at(1, 0)[0] - zero;
    /** The spot of the board that lies at this place of the picture. */
    const under = (px: number) => (px - zero) / unit;
    const { low, high } = film.wheels;
    const axle = film.view.place(film.onBoard(film.now, (low + high) / 2));
    root.toggleAttribute('data-show', show && !!m && mode === 'board');
    let taken: [number, number] = [0, 0];
    if (m) {
      const [a, b] = [start + m.stop * SPEED, start + Math.max(m.end, m.stop + 0.001) * SPEED];
      const y = track.at((a + b) / 2).low - 22;
      const [left, right] = [at(a, y), at(b, y)];
      play.put(span, left);
      span.style.width = `${Math.max(0, right[0] - left[0])}px`;
      play.put(end, right);
      if (show) taken = [left[0] - 8, right[0] + 30];
      const wait = m.end - m.stop;
      const text = fill(words.size, wait, m.who);
      if (label.textContent !== text) {
        label.textContent = text;
        wide = label.offsetWidth;
      }
      // Beside the handle if there is room in the part that can be seen, and else below it.
      const from = Math.max(left[0], inset),
        room = right[0] - 28 - from;
      span.toggleAttribute('data-tight', room < wide);
      const middle = room < wide ? (from + right[0]) / 2 : from + room / 2;
      label.style.left = `${Math.max(middle, inset + wide / 2) - left[0]}px`;
      end.setAttribute('aria-valuenow', wait.toFixed(1));
      end.setAttribute('aria-valuetext', text + ' ' + outcome(m));
    }
    const wire = film.view.place([
      film.wires[1],
      film.onBoard(0, film.who === 'bori' ? high : low)[1],
      film.onBoard(0, 0)[2],
    ]);
    // Each name rides along its own edge and stays in the picture as long as the piece does.
    names.forEach((name, i) => {
      const px = Math.max(at(start + 16, 0)[0], inset),
        [a, b] = [under(px), under(px + sizes[i])],
        [p, q] = [track.at(a), track.at(b)];
      const y = [
        Math.min(p.low, q.low) - 27,
        Math.max(p.high, q.high) + 27,
        (Math.max(p.low, q.low) + Math.min(p.high, q.high)) / 2,
      ][i];
      // Nobody writes where there is no wood, or in a slot that is too narrow.
      const tight =
        i === 1
          ? (TOP - Math.max(p.high, q.high)) * unit < 34
          : i === 2 && (Math.min(p.high, q.high) - Math.max(p.low, q.low)) * unit < 34;
      const last = at(start + Math.min(piece.long, 1e5), 0)[0] - sizes[i] - 12;
      const middle = at(a, y)[1];
      // The words in the slot make room for the wheels, and for the wire that runs through it.
      const near = Math.abs(middle - wire[1]) < 17 ? wire[0] - 4 : axle[0] - 22;
      const [from, to] = [taken, [0, 0], [near, axle[0] + 22]][i];
      const hit = px < to && px + sizes[i] > from;
      name.toggleAttribute('data-off', film.turned > 0 || tight || hit || px > last);
      play.put(name, [Math.min(px, last), middle]);
    });
    play.put(wheels, axle);
    const [[, top], [, bottom]] = [
      film.view.place(film.onBoard(0, 262)),
      film.view.place(film.onBoard(0, 0)),
    ];
    board.style.top = `${top}px`;
    board.style.height = `${bottom - top}px`;
  };

  // ---- pulling the wait longer or shorter
  const stretch = (wait: number) => {
    const { start, piece } = here();
    const m = piece.meeting!;
    const hello: Hello = { ...m.hello, wait: clamp(wait, 0, 6) };
    const next = rehearse(hello, { who: m.who, nose: film.mo.home });
    last = cut(next);
    track.swap(film.shift + film.now, last);
    film.hello[m.who] = hello;
    shelf.put({ meeting: next });
    return { start, next };
  };
  const drawn = (wait: number) => {
    const { start, next } = stretch(wait);
    // The wheels go along, so that the clearing always shows what this moment would be.
    film.shift = start + next.end * SPEED - film.now;
    play.say(outcome(next));
  };
  let grip = 0;
  play.drag(
    end,
    ([x]) => {
      if (mode !== 'board') return false;
      play.begin();
      stop();
      const m = meeting();
      grip = x - film.view.place(film.onBoard(here().start + m.end * SPEED - film.shift, 0))[0];
    },
    ([x]) => {
      const { start } = here();
      const m = meeting();
      const unit = film.view.place(film.onBoard(1, 0))[0] - film.view.place(film.onBoard(0, 0))[0];
      const zero = film.view.place(film.onBoard(start + m.stop * SPEED - film.shift, 0))[0];
      const wait = (x - grip - zero) / unit / SPEED;
      // The wheels follow the hand, and the beginning of the wait stays where it is.
      const { start: from, next } = stretch(wait);
      film.now = from + next.end * SPEED - film.shift;
      play.say(outcome(next));
    },
    () => {
      settle(() => run(Math.max(0, meeting().stop - 0.9)));
    },
  );
  end.addEventListener('keydown', (e) => {
    const by = { ArrowRight: 0.1, ArrowUp: 0.1, ArrowLeft: -0.1, ArrowDown: -0.1 }[e.key];
    if (!by || mode !== 'board') return;
    e.preventDefault();
    play.begin();
    stop();
    const m = meeting();
    drawn(m.end - m.stop + by);
  });

  // ---- pulling the board, or pushing the wheels along it
  let from = { x: 0, shift: 0, at: 0, when: 0 };
  const unit = () =>
    film.view.place(film.onBoard(1, 0))[0] - film.view.place(film.onBoard(0, 0))[0];
  play.drag(
    board,
    ([x], e) => {
      if (mode !== 'board') return false;
      play.begin();
      stop();
      from = { x, shift: film.shift, at: x, when: e.timeStamp };
    },
    ([x], e) => {
      const dt = Math.max(1, e.timeStamp - from.when) / 1000;
      film.shift = from.shift - (x - from.x) / unit();
      speed = speed * 0.6 - ((x - from.at) / unit() / dt) * 0.4;
      from.at = x;
      from.when = e.timeStamp;
    },
    () => {
      speed = calm.matches ? 0 : clamp(speed, -1600, 1600);
      show = true;
    },
  );
  play.drag(
    wheels,
    () => {
      if (mode !== 'board') return false;
      play.begin();
      stop();
    },
    ([x]) => {
      const [left, right] = film.window;
      film.now = clamp(
        film.view.reach(x, 0, film.onBoard(0, 0))[0] / MM,
        left / MM + 60,
        right / MM - 60,
      );
    },
    () => settle(() => (show = true)),
  );
  wheels.addEventListener('keydown', (e) => {
    const by = { ArrowRight: 9, ArrowUp: 9, ArrowLeft: -9, ArrowDown: -9 }[e.key];
    if (!by || mode !== 'board') return;
    e.preventDefault();
    play.begin();
    goal = (goal ?? film.shift) + by;
    roll = null;
    show = true;
  });

  // ---- say it again, or let the other one go first
  again.addEventListener('click', () => {
    if (mode !== 'board') return;
    play.begin();
    run();
  });
  let turning = 0;
  turn.addEventListener('click', () => {
    if (mode !== 'board' || turning) return;
    play.begin();
    stop();
    show = false;
    const { hello } = meeting();
    const who: Who = film.who === 'bori' ? 'mo' : 'bori';
    const swap = () => {
      film.lead(who);
      root.dataset.who = who;
      turn.textContent = fill(words.turn, 0, who);
      const next = rehearse(hello, { who, nose: film.mo.home });
      film.hello[who] = hello;
      last = cut(next);
      shelf.put({ meeting: next });
      track.swap(film.shift + film.now, last);
      names[0].textContent = fill(words.first, 0, who);
      names[1].textContent = fill(words.second, 0, who);
      sizes = names.map((name) => name.offsetWidth);
      play.find('paw').setAttribute('aria-label', words['paw_' + who]);
      play.say(fill(words.same, hello.wait, who));
      run();
    };
    if (calm.matches) return swap();
    const began = performance.now();
    const spin = (now: number) => {
      const t = clamp((now - began) / 760, 0, 1);
      film.turned = t * t * (3 - 2 * t);
      if (t < 1) return void (turning = requestAnimationFrame(spin));
      film.turned = turning = 0;
      swap();
    };
    turning = requestAnimationFrame(spin);
  });

  play.start();
  play.say(words.hint);
  if (!calm.matches)
    setTimeout(() => {
      if (!play.used) run(0, words.hint);
    }, 1200);
}

start().catch((problem) => console.error(problem));
