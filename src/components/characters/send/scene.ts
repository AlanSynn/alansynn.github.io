// Joins the walkers to the page: a hand pulls a leg, lets the walker go, and holds it still when somebody is afraid.
import { Story, fill } from '../after/story';
import { clamp, type V3 } from '../stage/math';
import { SendFilm, type Event, type Walk } from './film';
import { LONG, SHORT, type Machine } from './machine';

const root = document.querySelector<HTMLElement>('[data-film]')!;
const story = new Story<SendFilm>(root);
const { words } = story;
const [still, let_] = ['still', 'let'].map((name) => story.find(name));
const legs = [...root.querySelectorAll<HTMLElement>('[data-leg]')];
/** A place to take hold of every walker that somebody can reach. */
const pads = [...root.querySelectorAll<HTMLElement>('[data-reach]')].map((el) => ({
  el,
  machine: null as Machine | null,
}));

async function start() {
  if (!(await story.open((painter, cast) => new SendFilm(painter, cast)))) return;
  const { film } = story;
  let pulled = false; // somebody knows how it works
  let arrived = 0;
  const describe = ({ pace, way, fell, stays }: Walk) =>
    fill(fell ? words.fell_walk : stays ? words.stays : words.walk, {
      pace: words[pace],
      way: words[way],
    });

  // ---- the legs
  const measure = (i: number) => {
    const { goal } = film.machine.legs[i];
    legs[i].setAttribute('aria-valuenow', String(Math.round(goal)));
    legs[i].setAttribute('aria-valuetext', fill(words.long, { cm: (goal / 10).toFixed(1) }));
  };
  const begins = () => {
    story.begin();
    if (!pulled) story.say(film.scene === 3 ? words.same : words.lights);
    pulled = true;
  };
  const lets = () => {
    film.taken = null;
    root.removeAttribute('data-pull');
  };
  for (const pad of pads)
    story.drag(
      pad.el,
      (at) => {
        if (!pad.machine) return false;
        film.take_(pad.machine, ...at);
        root.dataset.pull = '';
        begins();
      },
      (at) => {
        film.pull(...at);
        const { taken } = film;
        if (taken?.machine === film.machine) measure(taken.leg);
      },
      lets,
    );
  legs.forEach((leg, i) => {
    leg.addEventListener('keydown', (e) => {
      const by = { ArrowDown: 4, ArrowRight: 4, ArrowUp: -4, ArrowLeft: -4 }[e.key];
      if (!by || !film.ready) return;
      e.preventDefault();
      begins();
      film.stretch(i, by);
      measure(i);
    });
    leg.addEventListener('blur', lets);
  });

  // ---- on its way
  let_.addEventListener('click', () => {
    story.begin();
    if (film.ready) film.let_();
    else {
      film.fetch();
      story.say(words.brings);
    }
  });
  const hush = (on: boolean) => {
    film.stop_(on);
    if (film.stopped && film.near) story.say(words.wait);
  };
  story.drag(still, () => hush(true), () => {}, () => hush(false)); // prettier-ignore
  still.addEventListener('contextmenu', (e) => e.preventDefault());
  still.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    if (!e.repeat) hush(true);
  });
  for (const type of ['keyup', 'blur']) still.addEventListener(type, () => hush(false));

  film.onevent = (event: Event) => {
    if (film.scene < 2) return;
    if (event.what === 'let') story.say(describe(event.walk));
    else if (event.what === 'came')
      story.say(fill(words.came, { seconds: event.seconds.toFixed(1) }));
    else if (event.what === 'ready') {
      // Whoever has just arrived reads something else first.
      if (performance.now() - arrived < 5000) return;
      story.say(film.scene === 3 ? words.another : pulled ? words.ready : words.pull);
    } else story.say(words[event.what]);
  };
  story.enter = (scene) => {
    arrived = performance.now();
    if (scene === 2) story.say(words.start, words.pull, 3400);
    if (scene === 3) story.say(words.want, words.another, 3800);
  };

  // ---- everything stays where the picture shows it
  let was: boolean | null = null;
  const box = (el: HTMLElement, places: V3[]) => {
    const spots = places.map((p) => film.view.place(p));
    const [xs, ys] = [spots.map(([x]) => x), spots.map(([, y]) => y)];
    const [left, top] = [Math.min(...xs) - 44, Math.min(...ys) - 20];
    el.style.cssText = `left:${left}px;top:${top}px;width:${Math.max(...xs) + 44 - left}px;height:${Math.max(...ys) + 44 - top}px`;
  };
  story.each = () => {
    const { ready, away, machine, view, within, taken } = film;
    pads.forEach((pad, i) => {
      // Whatever is in somebody's hand stays there.
      if (pad.machine && pad.machine === taken?.machine) return;
      pad.machine = within[i] ?? null;
      pad.el.hidden = !pad.machine;
      if (pad.machine) box(pad.el, [pad.machine.nose, ...pad.machine.legs.map((_, k) => pad.machine!.foot(k))]); // prettier-ignore
    });
    // One ring is enough: at the shortest leg.
    const longs = machine.legs.map(({ goal }) => goal);
    const shortest = longs.indexOf(Math.min(...longs));
    legs.forEach((leg, i) => {
      leg.hidden = !ready || i >= longs.length;
      if (leg.hidden) return;
      story.put(leg, view.place(machine.foot(i)));
      leg.toggleAttribute('data-ring', !pulled && i === shortest);
    });
    still.hidden = !away || film.scene !== 2;
    if (!still.hidden) {
      const [x, y] = view.place(machine.at);
      story.put(still, [clamp(x, 40, story.width - 40), y]);
    }
    still.toggleAttribute('data-ring', film.near && !film.stopped);
    root.toggleAttribute('data-hush', film.stopped);
    if (ready !== was) {
      was = ready;
      let_.textContent = ready ? words.let : words.back;
      if (ready) longs.forEach((_, i) => measure(i));
    }
    let_.toggleAttribute('data-off', !ready && !(away && film.scene === 2));
  };
  legs.forEach((leg) => {
    leg.setAttribute('aria-valuemin', String(SHORT));
    leg.setAttribute('aria-valuemax', String(LONG));
  });
  story.run();
}
start().catch((problem) => console.error(problem));
