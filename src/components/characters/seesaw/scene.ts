// Joins the see-saw to its page: Mo's nose, the log and every little one can be taken by hand.
import { Story, fill } from '../after/story';
import { between } from '../stage/math';
import { LEAST, MOST, SeesawFilm, type News } from './film';
import { CHIN } from './lever';
import type { Rider } from './rider';

const story = new Story<SeesawFilm>(document.querySelector<HTMLElement>('[data-film]')!);
const { root, words } = story;
/** Farther than this, a tap is not a tap any more. */
const MOVED = 9;

function start() {
  const { film } = story;
  const [nose, log] = [story.find('nose'), story.find('log')];
  const riders = [...film.kids, film.bori];
  const people = [...root.querySelectorAll<HTMLElement>('[data-friend]')];
  /** What has been tried or said already, so that nobody hears it twice. */
  const done = new Set<string>();
  const once = (key: string) => !done.has(key) && !!done.add(key);
  const ring = (el: HTMLElement | null) => {
    for (const other of [nose, log, ...people]) other.toggleAttribute('data-ring', other === el);
  };

  // ---- what the page says
  const say = (key: string, next?: string, wait = 4200) =>
    story.say(words[key], next && words[next], wait);
  /** Who stands where, counted in steps from the log. */
  const count = () => {
    const { aboard, steps, verdict, bori } = film;
    const kids = aboard.filter((one) => one !== bori).length;
    const friends = `${words.numbers.split(' ')[kids - 1]} ${words[kids > 1 ? 'friends' : 'one_friend']}`;
    const all = kids === aboard.length;
    const who = all ? friends : kids ? fill(words.bori_and, { friends }) : words.bori_too;
    const n = Math.max(...aboard.map(({ seat }) => seat!)) - CHIN - steps;
    const many = aboard.length > 1 ? 'up_to' : 'steps';
    const where = n > 1 ? many : n > 0 ? 'step' : n ? 'wrong' : 'above';
    return [
      `${who[0].toUpperCase()}${who.slice(1)}, ${fill(words[where], { n })}`,
      fill(words[steps > 1 ? 'mo_steps' : 'mo_step'], { n: steps }),
      words[verdict],
    ].join(' ');
  };
  /** How high Bori stood the last time. */
  let height = 0;
  film.onnews = (what: News) => {
    if (what === 'sent') {
      say('sent', 'press', 3600);
      ring(nose);
    } else if (what === 'weighed') {
      const { verdict, aboard, bori } = film;
      if (!aboard.length) return story.say(words.turn);
      const [some, small] = [aboard.length > 2, !aboard.includes(bori)];
      const next = {
        stays: some && 'closer',
        floats: small && 'far',
        rises: some ? 'fewer' : small && 'few',
      }[verdict];
      const more = next && (next === 'closer' || once(next)) ? next : '';
      story.say(count(), words[more], 5200);
      const last = riders.findIndex(({ seat }) => seat !== null);
      ring(more === 'closer' ? log : more === 'fewer' ? people[last] : null);
    } else if (what === 'seen') {
      say('seen', done.has('log') ? undefined : 'roll', 4600);
      setTimeout(() => film.scene === 2 && !done.has('log') && ring(log), 4600);
    } else if (what === 'up') {
      const [was, now] = [height, film.bori.at[1]];
      height = now;
      const more = now > was + 0.04 && was > 0 && once('more');
      if (!was) say('up');
      else if (now > was + 0.04) say('higher', more ? 'more' : undefined, 2600);
      else if (now < was - 0.04) say('lower');
      if (more) ring(log);
    } else say(what);
  };
  let before = 0;
  story.enter = (scene) => {
    ring(null);
    const back = before > scene;
    before = scene;
    if (scene === 3) {
      story.say(words.turn);
      ring(people[film.kids.findIndex(({ seat }) => seat === null)]);
    } else if (scene === 2 && back) {
      say('press');
      ring(nose);
    }
  };

  // ---- the hand
  const hold = (el: HTMLElement, what: 'mo' | 'log') =>
    story.drag(
      el,
      (at) => {
        ring(null);
        done.add(what);
        film.hold(what, at);
      },
      (at) => film.grab?.what === what && (film.grab.at = at),
      () => film.grab?.what === what && film.drop(),
    );
  hold(nose, 'mo');
  hold(log, 'log');
  const middle = (one: Rider) => film.view.place(between(one.belly, one.head, 0.5));
  people.forEach((el, i) => {
    let from: [number, number] | null = null;
    let one = riders[i];
    story.drag(
      el,
      ([x, y]) => {
        ring(null);
        from = [x, y];
        // They stand close together, so whoever is nearest to the finger is meant.
        const far = (who: Rider) => Math.hypot(middle(who)[0] - x, middle(who)[1] - y);
        one = riders.reduce((a, b) => (far(b) < far(a) ? b : a));
      },
      (at) => {
        if (from && Math.hypot(at[0] - from[0], at[1] - from[1]) > MOVED) {
          from = null;
          film.hold(one, at);
        }
        if (film.grab?.what === one) film.grab.at = at;
      },
      () => {
        if (from) film.tap(one);
        else if (film.grab?.what === one) film.drop();
        from = null;
      },
    );
    el.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      if (e.repeat) return;
      ring(null);
      film.tap(riders[i]);
    });
  });
  const keys = new Set<string>();
  nose.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    ring(null);
    keys.add(e.key);
  });
  nose.addEventListener('keyup', (e) => keys.delete(e.key));
  nose.addEventListener('blur', () => keys.clear());
  log.addEventListener('keydown', (e) => {
    const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
    if (!by) return;
    e.preventDefault();
    ring(null);
    done.add('log');
    film.shove(by);
  });
  log.setAttribute('aria-valuemin', String(LEAST - CHIN));
  log.setAttribute('aria-valuemax', String(MOST - CHIN));

  story.each = (seconds) => {
    const { view, mo, scene } = film;
    if (keys.size) film.nod((+keys.has('ArrowUp') - +keys.has('ArrowDown')) * 1.5 * seconds);
    if (scene === 2) story.put(nose, view.place(mo.nose));
    story.put(log, view.place(film.grip));
    log.setAttribute('aria-valuenow', String(film.steps));
    if (scene === 3)
      people.forEach((el, i) => {
        story.put(el, middle(riders[i]));
        el.setAttribute('aria-pressed', String(riders[i].seat !== null));
      });
  };
  story.run();
  // Whoever comes straight here finds the plank in its place already.
  if (film.scene === 2) film.onnews('sent');
}

story
  .open((painter, cast) => new SeesawFilm(painter, cast))
  .then((open) => open && start())
  .catch((problem) => console.error(problem));
