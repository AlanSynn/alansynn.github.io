// What every one of these pages needs around its film: loading, the visitor's hand, the clock, and what the page says.
import type { Shot } from '../stage/camera';
import type { Film } from '../stage/film';
import type { V3 } from '../stage/math';
import { Painter } from '../stage/paint';
import type { Creature } from '../stage/sculpt';

export type Cast = { bori: Creature; mo: Creature };
export const calm = matchMedia('(prefers-reduced-motion: reduce)');

function sculpt(who: 'bori' | 'mo', hairs: number) {
  return new Promise<Creature>((resolve, reject) => {
    const worker = new Worker(new URL('../stage/sculptor.ts', import.meta.url), { type: 'module' });
    worker.onmessage = ({ data }: MessageEvent<Creature>) => {
      resolve(data);
      worker.terminate();
    };
    worker.onerror = (event) => {
      event.preventDefault();
      worker.terminate();
      reject(new Error(event.message));
    };
    worker.postMessage([who, hairs]);
  });
}

/** A place in a shot, as the style sheet describes it: a point of the world, where it appears, and how large a unit is. */
export function shotOf(mark: HTMLElement): Shot {
  const style = getComputedStyle(mark);
  const three = (name: string) =>
    style.getPropertyValue(name).trim().split(/\s+/).map(Number) as V3;
  return {
    point: three('--point'),
    at: [mark.offsetLeft, mark.offsetTop],
    scale: mark.offsetWidth,
    from: three('--from'),
    far: three('--far')[0],
  };
}
export const noseOf = (mark: HTMLElement) =>
  getComputedStyle(mark).getPropertyValue('--nose').trim().split(/\s+/).map(Number) as V3;

export class Play<F extends Film> {
  readonly stage: HTMLElement;
  readonly canvas: HTMLCanvasElement;
  readonly marks: HTMLElement[];
  readonly words: Record<string, string>;
  film!: F;
  shots!: [Shot, Shot];
  width = 0;
  height = 0;
  /** Whether the visitor has done anything yet. */
  used = false;
  /** Runs before the film moves on, with the seconds since the last picture. */
  before: (seconds: number) => void = () => {};
  /** Runs once the new picture is there, to put handles and words where things are now. */
  after: (seconds: number) => void = () => {};
  /** Changes the shots after the style sheet has been read. */
  arrange: () => void = () => {};
  private later = 0;
  private last = 0;
  private seen = true;
  private frames = 0;
  private spent = 0;
  private readonly line: HTMLElement | null;

  constructor(readonly root: HTMLElement) {
    this.stage = this.find('stage');
    this.canvas = this.stage.querySelector('canvas')!;
    this.marks = [...root.querySelectorAll<HTMLElement>('[data-mark]')];
    this.words = JSON.parse(root.querySelector('[data-say]')!.textContent!);
    this.line = root.querySelector('[data-line]');
  }
  find<T extends HTMLElement = HTMLElement>(name: string) {
    return this.root.querySelector<T>(`[data-${name}]`)!;
  }

  /** Builds the film. Without a graphics card the finished picture stays, and nothing else on the page depends on it. */
  async open(make: (painter: Painter, cast: Cast) => F) {
    const small = Math.min(innerWidth, innerHeight) < 600;
    try {
      const painter = Painter.on(this.canvas, small ? 26000 : 60000);
      if (!painter) throw new Error('This needs a graphics card.');
      const [bori, mo] = await Promise.all([
        sculpt('bori', small ? 30000 : 50000),
        sculpt('mo', small ? 32000 : 58000),
      ]);
      this.film = make(painter, { bori, mo });
    } catch (problem) {
      console.warn('Showing the finished picture.', problem);
      this.root.dataset.still = '';
      return false;
    }
    this.layout();
    new ResizeObserver(() => this.layout()).observe(this.stage);
    return true;
  }
  private layout() {
    [this.width, this.height] = [this.stage.clientWidth, this.stage.clientHeight];
    const shots = this.marks.map(shotOf);
    this.shots = [shots[0], shots[1] ?? shots[0]];
    this.arrange();
  }
  /** Shows the first live picture and starts the clock. */
  start() {
    const { film } = this;
    film.frame(this.shots, this.width, this.height, this.dpr);
    for (let i = 0; i < 40; i++) film.step(1 / 60, true);
    this.after(0);
    film.frame(this.shots, this.width, this.height, this.dpr);
    this.root.dataset.live = '';
    new IntersectionObserver(([entry]) => {
      const was = this.seen;
      this.seen = entry.isIntersecting;
      if (this.seen && !was) requestAnimationFrame(this.tick);
    }).observe(this.stage);
    document.addEventListener(
      'visibilitychange',
      () => !document.hidden && this.seen && requestAnimationFrame(this.tick),
    );
    requestAnimationFrame(this.tick);
  }
  private get dpr() {
    return Math.min(devicePixelRatio, 2);
  }
  private tick = (now: number) => {
    const { film } = this;
    if (!this.seen || document.hidden) return void (this.last = 0);
    if (film.painter?.lost) {
      delete this.root.dataset.live;
      this.root.dataset.still = '';
      return;
    }
    requestAnimationFrame(this.tick);
    const seconds = this.last ? Math.min((now - this.last) / 1000, 0.05) : 1 / 60;
    if (this.last && film.painter) {
      this.frames++;
      this.spent += now - this.last;
      // Fewer hairs before fewer frames.
      if (this.frames === 30) {
        if (this.spent / this.frames > 24)
          film.painter.amount = Math.max(0.3, film.painter.amount * 0.8);
        [this.frames, this.spent] = [0, 0];
      }
    }
    this.last = now;
    this.before(seconds);
    film.frame(this.shots, this.width, this.height, this.dpr);
    film.step(seconds, calm.matches);
    this.after(seconds);
  };

  /** What the page says. `next` follows a few seconds later, if nothing else has been said by then. */
  say(text: string, next?: string, wait = 4200) {
    clearTimeout(this.later);
    if (this.line && this.line.textContent !== text) this.line.textContent = text;
    if (next) this.later = window.setTimeout(() => this.say(next), wait);
  }
  begin() {
    this.used = true;
    this.root.dataset.used = '';
    clearTimeout(this.later);
  }
  here = (e: PointerEvent): [number, number] => {
    const box = this.stage.getBoundingClientRect();
    return [e.clientX - box.left, e.clientY - box.top];
  };
  put(el: HTMLElement | SVGElement, [x, y]: [number, number]) {
    el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
  }

  /** Lets go of everything a pointer can hold on to in one place. */
  drag(
    el: HTMLElement,
    down: (at: [number, number], e: PointerEvent) => void | false,
    move: (at: [number, number], e: PointerEvent) => void,
    up: () => void,
  ) {
    let held = false;
    el.addEventListener('pointerdown', (e) => {
      if (e.button || down(this.here(e), e) === false) return;
      el.setPointerCapture(e.pointerId);
      held = true;
    });
    el.addEventListener('pointermove', (e) => held && move(this.here(e), e));
    for (const type of ['pointerup', 'pointercancel'])
      el.addEventListener(type, () => {
        if (held) up();
        held = false;
      });
  }

  private readonly keys = new Set<string>();
  /** Takes the paw out of the hand. A key that is still down does not take it again. */
  drop() {
    this.keys.clear();
    this.film.let();
  }
  /** The paw, or whatever greets: a wide place to take hold of it, and arrow keys. */
  hand({ take, let_ }: { take?: () => void; let_?: () => void } = {}) {
    const { film, root, keys } = this;
    const [pad, paw] = [this.find('pad'), this.find('paw')];
    this.drag(
      pad,
      (at) => {
        this.begin();
        take?.();
        film.take(...at);
        film.move(...at);
        root.dataset.hand = '';
      },
      (at) => film.move(...at),
      () => {
        film.let();
        let_?.();
        delete root.dataset.hand;
      },
    );
    this.stage.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'mouse' && !film.holding) film.stroke(...this.here(e));
      else film.calm();
    });
    this.stage.addEventListener('pointerleave', () => film.calm());
    const release = () => {
      keys.clear();
      if (film.holding && !('hand' in root.dataset)) {
        film.let();
        let_?.();
      }
    };
    paw.addEventListener('keydown', (e) => {
      if (e.key.startsWith('Arrow')) {
        e.preventDefault();
        if (e.repeat && !film.holding) return;
        this.begin();
        if (!film.holding) take?.();
        keys.add(e.key);
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        release();
      }
    });
    paw.addEventListener('keyup', (e) => keys.delete(e.key));
    paw.addEventListener('blur', release);
    /** Call this every frame. */
    return (seconds: number) => {
      if (keys.size) {
        const [way, k] = film.who === 'bori' ? [1, 0.75] : [-1, 0.45];
        film.nudge(
          (+keys.has('ArrowLeft') - +keys.has('ArrowRight')) * k * way * seconds,
          (+keys.has('ArrowUp') - +keys.has('ArrowDown')) * k * seconds,
        );
      }
      this.put(paw, film.view.place(film.tip));
      const corners = film.room.map((p) => film.view.place(p));
      const [xs, ys] = [corners.map(([x]) => x), corners.map(([, y]) => y)];
      const [left, top] = [Math.min(...xs), Math.min(...ys)];
      pad.style.cssText = `left:${left}px;top:${top}px;width:${Math.max(...xs) - left}px;height:${Math.max(...ys) - top}px`;
      root.toggleAttribute('data-busy', film.busy || film.holding);
    };
  }
}

/** Saves a drawing as a file. */
export function save(name: string, svg: string) {
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
