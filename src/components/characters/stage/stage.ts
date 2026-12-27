// Joins the film to the page: loading, the visitor's hand, scrolling, and what the page says.
import { aim, type Shot } from './camera';
import { clamp, ease, type V3 } from './math';
import { BIG, Film, SMALL, type Report, type Who } from './film';
import { Painter } from './paint';
import type { Creature } from './sculpt';

const root = document.querySelector<HTMLElement>('[data-film]')!;
const find = <T extends HTMLElement = HTMLElement>(name: string) =>
  root.querySelector<T>(`[data-${name}]`)!;
const [stage, pad, paw, ear, lamp, line, again] = [
  'stage',
  'pad',
  'paw',
  'ear',
  'lamp',
  'line',
  'again',
].map((name) => find(name));
const canvas = stage.querySelector('canvas')!;
const marks = [...root.querySelectorAll<HTMLElement>('[data-mark]')];
const returnShot = marks[1].parentElement!;
const words = JSON.parse(root.dataset.words!) as Record<string, string>;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const CAST: Who[] = ['bori', 'mo'];

function sculpt(who: Who, hairs: number) {
  return new Promise<Creature>((resolve, reject) => {
    const worker = new Worker(new URL('./sculptor.ts', import.meta.url), { type: 'module' });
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

/** Without a GPU, finished pictures take turns. */
class Album {
  private readonly pages = CAST.map(() => new Map<string, HTMLElement>());
  private showing = '';
  constructor() {
    root.dataset.still = '';
    marks.forEach((mark, i) => {
      const first = mark.querySelector('picture')!;
      for (const name of ['rest', 'near', 'touch', 'away']) {
        const page = first.cloneNode(true) as HTMLElement;
        const [source, img] = [page.querySelector('source')!, page.querySelector('img')!];
        source.srcset = source.srcset.replace(/-\w+\.webp/, `-${name}.webp`);
        img.src = img.src.replace(/-\w+\.webp/, `-${name}.webp`);
        if (name !== 'rest') img.alt = '';
        this.pages[i].set(name, page);
        mark.append(page);
      }
      first.remove();
      // Keep the still behind the light and captions in the sticky viewport.
      stage.prepend(mark);
    });
  }
  show(film: Film) {
    const now = film.who + film.still;
    if (now === this.showing) return;
    this.showing = now;
    this.pages.forEach((pages, i) => {
      for (const [name, page] of pages)
        page.toggleAttribute('data-shown', name === (CAST[i] === film.who ? film.still : 'rest'));
    });
  }
}

async function prepareFilm() {
  const small = Math.min(innerWidth, innerHeight) < 600;
  try {
    const painter = Painter.on(canvas, small ? 26000 : 60000);
    if (painter) {
      const [bori, mo] = await Promise.all([
        sculpt('bori', small ? 30000 : 50000),
        sculpt('mo', small ? 32000 : 58000),
      ]);
      return new Film(painter, { bori, mo });
    }
  } catch (problem) {
    // A WebGL context can succeed even when a shader or worker is unavailable.
    console.warn('Using the illustrated version of the scene.', problem);
  }
  return new Film(null, null);
}

async function start() {
  const film = await prepareFilm();
  const { painter } = film;
  let album = painter ? null : new Album();

  let [width, height] = [0, 0];
  let shots!: [Shot, Shot];
  let noses!: V3[];
  const layout = () => {
    [width, height] = [stage.clientWidth, stage.clientHeight];
    const three = (mark: HTMLElement, name: string) =>
      getComputedStyle(mark).getPropertyValue(name).trim().split(/\s+/).map(Number) as V3;
    shots = marks.map((mark): Shot => ({
      point: three(mark, '--point'),
      at: [mark.offsetLeft, mark.offsetTop],
      scale: mark.offsetWidth,
      from: three(mark, '--from'),
      far: three(mark, '--far')[0],
    })) as [Shot, Shot];
    noses = marks.map((mark) => three(mark, '--nose'));
    film.settle(noses[CAST.indexOf(film.who)]);
  };
  layout();
  new ResizeObserver(layout).observe(stage);

  // ---- what the page says
  let used = false;
  let later = 0;
  const say = (key: string, seconds = 0) => {
    clearTimeout(later);
    const text = words[key].replace('{seconds}', seconds.toFixed(1));
    if (line.textContent !== text) line.textContent = text;
  };
  const hint = () => say((album ? 'still_' : 'hint_') + film.who);
  film.onreport = ({ who, what, wait }: Report) => {
    if (!used && who === 'bori') return;
    say((what === 'startled' && wait < 0.2 ? 'rushed' : what) + '_' + who, wait);
    // Then what else there is to try.
    if (what === 'met' || what === 'let') root.dataset.met = '';
    const next = album
      ? 'still_' + who
      : who === 'bori' && !('met' in root.dataset)
        ? 'more_bori'
        : 'next_' + who;
    if (what !== 'lead')
      later = window.setTimeout(
        () => film.who === who && !film.holding && !film.busy && say(next),
        4200,
      );
  };
  const begin = () => {
    used = true;
    clearTimeout(later);
  };

  // ---- the hand
  const here = (e: PointerEvent): [number, number] => {
    const box = stage.getBoundingClientRect();
    return [e.clientX - box.left, e.clientY - box.top];
  };
  pad.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    pad.setPointerCapture(e.pointerId);
    begin();
    film.take(...here(e));
    film.move(...here(e));
    root.dataset.hand = '';
  });
  pad.addEventListener('pointermove', (e) => {
    if (film.holding) film.move(...here(e));
  });
  for (const type of ['pointerup', 'pointercancel'])
    pad.addEventListener(type, () => {
      film.let();
      delete root.dataset.hand;
    });
  stage.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse' && !film.holding) film.stroke(...here(e));
    else film.calm();
  });
  stage.addEventListener('pointerleave', () => film.calm());

  // Arrow keys move the paw. Enter lets go of it.
  const keys = new Set<string>();
  paw.addEventListener('keydown', (e) => {
    if (e.key.startsWith('Arrow')) {
      keys.add(e.key);
      begin();
      e.preventDefault();
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      film.let();
    }
  });
  paw.addEventListener('keyup', (e) => keys.delete(e.key));
  paw.addEventListener('blur', () => {
    keys.clear();
    if (!('hand' in root.dataset)) film.let();
  });

  // ---- the ear: pull it, and Bori grows
  const grow = (size: number) => {
    film.grow(size);
    const now = film.bori.grown;
    ear.setAttribute('aria-valuenow', now.toFixed(2));
    ear.setAttribute('aria-valuetext', words.size_bori.replace('{size}', now.toFixed(1)));
  };
  let pulled: { from: number; ground: number; size: number } | null = null;
  let soon = 0;
  const same = () => {
    // The same hello, from another body.
    clearTimeout(soon);
    soon = window.setTimeout(
      () =>
        film.who === 'bori' && !film.holding && !film.busy && !pulled && film.play(film.hello.bori),
      650,
    );
  };
  ear.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    ear.setPointerCapture(e.pointerId);
    begin();
    film.stop();
    say('grown_bori');
    const ground = film.view.place([film.bori.x, 0, 0])[1];
    pulled = { from: ground - here(e)[1], ground, size: film.bori.grown };
    root.dataset.pull = '';
  });
  ear.addEventListener('pointermove', (e) => {
    if (pulled)
      grow(Film.tall(pulled.size, Math.max(0.2, (pulled.ground - here(e)[1]) / pulled.from)));
  });
  for (const type of ['pointerup', 'pointercancel'])
    ear.addEventListener(type, () => {
      if (pulled) same();
      pulled = null;
      delete root.dataset.pull;
    });
  ear.addEventListener('keydown', (e) => {
    const way = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key];
    if (!way && e.key !== 'Home' && e.key !== 'End') return;
    e.preventDefault();
    begin();
    say('grown_bori');
    grow(way ? film.bori.grown + way * 0.08 : e.key === 'Home' ? SMALL : BIG);
    same();
  });

  // ---- the light: the wait lasts for as long as it is held
  const hold = () => {
    begin();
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
  again.addEventListener('click', () => {
    begin();
    film.play(film.hello[film.who]);
  });

  // ---- scrolling carries the camera to the other side
  let arrived = false;
  const travel = () => {
    const k = clamp((scrollY - root.offsetTop) / returnShot.offsetTop, 0, 1);
    film.cut = calm.matches || album ? +(k > 0.5) : ease(0.08, 0.96, k);
    const who = CAST[+(film.cut > 0.5)];
    if (who !== film.who) {
      film.lead(who);
      film.settle(noses[CAST.indexOf(who)]);
      root.dataset.who = who;
      paw.setAttribute('aria-label', words['paw_' + who]);
      lamp.setAttribute('aria-label', words['lamp_' + who]);
      arrived = false;
      hint();
    }
    if (who === 'mo' && film.cut > 0.98 && !arrived) {
      arrived = true;
      // The giant borrows the timing that worked for the rabbit.
      film.hello.mo = film.hello.bori;
      if (!calm.matches) film.play(film.hello.mo);
    }
  };

  // ---- the clock
  let [last, seen, frames, spent] = [0, true, 0, 0];
  const put = (el: HTMLElement, [x, y]: [number, number]) =>
    (el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`);
  const frame = (now: number) => {
    if (!seen || document.hidden) return void (last = 0);
    requestAnimationFrame(frame);
    if (painter?.lost && !album) {
      album = new Album();
      film.painter = null;
      delete root.dataset.live;
      hint();
    }
    const seconds = last ? Math.min((now - last) / 1000, 0.05) : 1 / 60;
    if (last && painter) {
      frames++;
      spent += now - last;
      // Fewer hairs before fewer frames.
      if (frames === 30) {
        if (spent / frames > 24) painter.amount = Math.max(0.3, painter.amount * 0.8);
        [frames, spent] = [0, 0];
      }
    }
    last = now;
    travel();
    if (keys.size) {
      const [way, k] = film.who === 'bori' ? [1, 0.75] : [-1, 0.45];
      film.nudge(
        (+keys.has('ArrowLeft') - +keys.has('ArrowRight')) * k * way * seconds,
        (+keys.has('ArrowUp') - +keys.has('ArrowDown')) * k * seconds,
      );
    }
    film.frame(shots, width, height, Math.min(devicePixelRatio, 2));
    film.step(seconds, calm.matches);
    album?.show(film);
    put(lamp, film.lamp);
    put(paw, film.view.place(film.tip));
    put(ear, film.view.place(film.bori.ear));
    const corners = film.room.map((p) => film.view.place(p));
    const [xs, ys] = [corners.map(([x]) => x), corners.map(([, y]) => y)];
    const [left, top] = [Math.min(...xs), Math.min(...ys)];
    pad.style.cssText = `left:${left}px;top:${top}px;width:${Math.max(...xs) - left}px;height:${Math.max(...ys) - top}px`;
    root.toggleAttribute('data-busy', film.busy || film.holding);
    root.toggleAttribute('data-used', used);
  };
  new IntersectionObserver(([entry]) => {
    const was = seen;
    seen = entry.isIntersecting;
    if (seen && !was) requestAnimationFrame(frame);
  }).observe(root);
  document.addEventListener(
    'visibilitychange',
    () => !document.hidden && seen && requestAnimationFrame(frame),
  );

  // The poster already shows both characters looking at one another. Settle
  // the rig and the camera for this screen before showing the first live pose.
  film.view = aim(shots[0], width, height);
  for (let i = 0; i < 36; i++) film.step(1 / 60, true);
  film.frame(shots, width, height, Math.min(devicePixelRatio, 2));
  hint();
  if (painter) root.dataset.live = '';
  requestAnimationFrame(frame);
  if (!calm.matches) setTimeout(() => !used && film.who === 'bori' && film.opening(), 1300);
}
start().catch((problem) => console.error(problem));
