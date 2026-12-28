// Joins a story to its page: the first two scenes work the way they do in 05, and scrolling carries the camera on.
import { BIG, Film, SMALL, type Report, type Who } from '../stage/film';
import { clamp, ease } from '../stage/math';
import { plain } from '../stage/take';
import { Play, calm, noseOf, shotOf } from '../meeting/perform';
import type { After } from './film';

const CAST: Who[] = ['bori', 'mo'];
/** How much of the way to the next shot belongs to the present one. */
const STAY = [0.08, 0.3, 0.3];
/** A wait that is long enough for Bori, if nobody has found one yet. The story needs them to meet. */
const ENOUGH = plain(0.6, 0.02, 3.2);

export const fill = (text: string, values: Record<string, string | number> = {}) =>
  text.replace(/\{(\w+)\}/g, (all, key) => String(values[key] ?? all));

export class Story<F extends After> extends Play<F> {
  /** Runs when the camera arrives at a scene, from either side. */
  enter: (scene: number) => void = () => {};
  /** Runs after every picture of the scenes that are new, to put handles where things are now. */
  each: (seconds: number) => void = () => {};
  /** Runs after the shots have been read from the style sheet. */
  measured: () => void = () => {};
  private readonly sections = this.marks.map((mark) => mark.closest<HTMLElement>('.shot')!);
  private readonly asks = this.sections.map((s) => s.querySelector<HTMLElement>('.ask'));
  private tops: number[] = [];
  private soon = 0;
  private told = -1;

  /** Everything 05 needs, and then the clock. */
  run() {
    const { film, words } = this;
    this.arrange = () => {
      film.shots = this.marks.map(shotOf);
      this.tops = this.sections.map((section) => section.offsetTop);
      film.settle(noseOf(this.marks[CAST.indexOf(film.who)]));
      this.measured();
    };
    this.arrange();
    const move = this.hand();
    const [ear, lamp] = [this.ears(), this.lamps()];
    this.find('again').addEventListener('click', () => {
      this.begin();
      film.play(film.hello[film.who]);
    });
    film.onreport = (report) => this.report(report);
    this.before = () => this.travel();
    this.after = (seconds) => {
      move(seconds);
      if (!film.on) {
        this.put(lamp, film.lamp);
        this.put(ear, film.view.place(film.bori.ear));
      }
      if (film.at > 1) this.each(seconds);
    };
    // Whoever comes back to the middle of the story stays there.
    this.travel();
    if (!film.scene) this.say(words.hint_bori);
    this.start();
    if (!calm.matches && !film.scene)
      setTimeout(() => !this.used && film.at < 0.1 && film.who === 'bori' && film.opening(), 1300);
  }

  // ---- what the page says about the first two scenes
  private tell(key: string, seconds = 0) {
    clearTimeout(this.soon);
    this.say(fill(this.words[key], { seconds: seconds.toFixed(1) }));
  }
  private report({ who, what, wait }: Report) {
    const { film, root } = this;
    if (film.on || (!this.used && who === 'bori')) return;
    this.tell((what === 'startled' && wait < 0.2 ? 'rushed' : what) + '_' + who, wait);
    if (what === 'met' || what === 'let') root.dataset.met = '';
    const next = who === 'bori' && !('met' in root.dataset) ? 'more_bori' : 'next_' + who;
    if (what !== 'lead')
      this.soon = window.setTimeout(
        () => film.who === who && !film.on && !film.holding && !film.busy && this.tell(next),
        4200,
      );
  }

  // ---- scrolling carries the camera
  private travel() {
    const { film, root, tops, words } = this;
    const y = scrollY - root.offsetTop;
    const last = tops.length - 1;
    const next = tops.findIndex((top) => top > y);
    const i = next < 0 ? last : Math.max(0, next - 1);
    const k = i === last ? 0 : clamp((y - tops[i]) / (tops[i + 1] - tops[i]), 0, 1);
    film.at = i + (calm.matches ? +(k > 0.5) : ease(STAY[i] ?? 0.3, 0.96, k));
    const who = CAST[+(film.at > 0.5)];
    if (who !== film.who) {
      film.lead(who);
      film.settle(noseOf(this.marks[CAST.indexOf(who)]));
      root.dataset.who = who;
      this.find('paw').setAttribute('aria-label', words['paw_' + who]);
      this.find('lamp').setAttribute('aria-label', words['lamp_' + who]);
    }
    const { scene } = film;
    root.dataset.scene = String(scene);
    // One question gives way to the next.
    this.asks.forEach((ask, n) => {
      if (ask) ask.style.opacity = String(1 - ease(0.25, 0.6, Math.abs(film.at - n)));
    });
    if (scene === this.told || Math.abs(film.at - scene) > 0.02) return;
    const first = this.told < 0;
    this.told = scene;
    clearTimeout(this.soon);
    if (scene === 1) {
      // The giant borrows the timing that worked for the rabbit.
      const met = 'met' in root.dataset;
      film.hello.mo = met ? film.hello.bori : ENOUGH;
      if (!calm.matches) film.play(film.hello.mo);
      this.tell(met ? 'hint_mo' : 'waits');
    } else if (!scene && !first) this.tell('hint_bori');
    this.enter(scene);
  }

  // ---- the ear and the light of the first two scenes
  private ears() {
    const { film, root, words } = this;
    const ear = this.find('ear');
    const grow = (size: number) => {
      film.grow(size);
      const now = film.bori.grown;
      ear.setAttribute('aria-valuenow', now.toFixed(2));
      ear.setAttribute('aria-valuetext', fill(words.size_bori, { size: now.toFixed(1) }));
    };
    let pulled: { from: number; ground: number; size: number } | null = null;
    let soon = 0;
    const same = () => {
      // The same hello, from another body.
      clearTimeout(soon);
      soon = window.setTimeout(
        () =>
          film.who === 'bori' &&
          !film.holding &&
          !film.busy &&
          !pulled &&
          film.play(film.hello.bori),
        650,
      );
    };
    this.drag(
      ear,
      ([, y]) => {
        this.begin();
        film.stop();
        this.tell('grown_bori');
        const ground = film.view.place([film.bori.x, 0, 0])[1];
        pulled = { from: ground - y, ground, size: film.bori.grown };
        root.dataset.pull = '';
      },
      ([, y]) => {
        if (pulled) grow(Film.tall(pulled.size, Math.max(0.2, (pulled.ground - y) / pulled.from)));
      },
      () => {
        same();
        pulled = null;
        delete root.dataset.pull;
      },
    );
    ear.addEventListener('keydown', (e) => {
      const way = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key];
      if (!way && e.key !== 'Home' && e.key !== 'End') return;
      e.preventDefault();
      this.begin();
      this.tell('grown_bori');
      grow(way ? film.bori.grown + way * 0.08 : e.key === 'Home' ? SMALL : BIG);
      same();
    });
    return ear;
  }
  private lamps() {
    const { film, root } = this;
    const lamp = this.find('lamp');
    const hold = () => {
      this.begin();
      film.wait();
      root.dataset.hold = '';
    };
    const release = () => {
      film.release();
      delete root.dataset.hold;
    };
    lamp.addEventListener('pointerdown', (e) => {
      if (e.button) return;
      lamp.setPointerCapture(e.pointerId);
      hold();
    });
    for (const type of ['pointerup', 'pointercancel', 'blur', 'keyup'])
      lamp.addEventListener(type, release);
    lamp.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      if (!e.repeat) hold();
    });
    lamp.addEventListener('contextmenu', (e) => e.preventDefault());
    return lamp;
  }
}
