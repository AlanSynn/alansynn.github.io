// The visitor's hand on the crank, and the moment it stops mattering.
//
// Dragging moves the film one frame at a time, at the angle of the maker's own
// hand. When a cam runs out from under the arm, the film takes over and plays
// the drop at the speed it was shot. The handle gets ahead of you, as it did for
// them. Lu's linkage has no such moment.

import { angleAt, frameAt, load, shots, type Shot, type ShotName } from './film';
import { Flat, Wake, type View } from './wake';

const FPS = 24000 / 1001;
const PAST = 124;
const STEP = 0.0118;
const mod = (a: number, n: number) => ((a % n) + n) % n;
const wrap = (d: number) => mod(d + 180, 360) - 180;

export function start(hero: HTMLElement) {
  let canvas = hero.querySelector('canvas')!;
  const crank = hero.querySelector<HTMLElement>('[role=slider]')!;
  const knob = hero.querySelector<SVGGElement>('[data-knob]')!;
  const cue = hero.querySelector<HTMLElement>('[data-cue]')!;
  const play = hero.querySelector<HTMLButtonElement>('[data-play]')!;
  const say = JSON.parse(hero.querySelector('[data-say]')!.textContent!) as Record<string, string>;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let wake: Wake | Flat, image: HTMLImageElement | undefined;

  let name: ShotName = 'robot',
    shot: Shot = shots.robot,
    view: View | undefined;
  let t = 0; // the film's own time, in frames
  let want = 0; // where the visitor's hand is, in degrees
  let mode: 'still' | 'film' | 'hand' = 'still';
  let until = 0; // frame at which a playing film stops
  let landing: number | null = null; // set while the gesture is out of reach
  let clock = 0,
    busy = 0; // time that has left a slice behind, and time still to record
  let past: number[] = [];
  let aim = [0, 0],
    look = [0, 0];
  let shown = true,
    last = 0,
    request = 0,
    lap = 0,
    hold = 0,
    late = 0;

  /** Draw with a 2D canvas instead. A canvas that has met WebGL can't change its mind, so it is replaced. */
  function flatten() {
    const next = canvas.cloneNode() as HTMLCanvasElement;
    canvas.replaceWith(next);
    canvas = next;
    wake = new Flat(canvas, PAST);
    hero.classList.add('flat');
    if (image) {
      wake.use(shot, image);
      layout();
      paint();
      wakeUp();
    }
  }
  try {
    wake = new Wake(canvas, PAST, 3);
    canvas.addEventListener('webglcontextlost', flatten, { once: true });
  } catch {
    flatten();
  }

  function layout() {
    const W = hero.clientWidth,
      H = hero.clientHeight;
    const wide = W >= 900;
    const words = hero.querySelector<HTMLElement>('.words')!;
    const top = wide ? 0 : words.offsetHeight + 14;
    const scale = wide
      ? H / shot.film[1]
      : Math.min((H - top) / (shot.film[1] - 26), W / shot.film[0]);
    view = {
      width: W,
      height: H,
      scale,
      x: 0,
      y: H - shot.film[1] * scale,
      vanish: wide ? [W * 1.46, H * -0.2] : [W * 2.1, top + (H - top) * 0.1],
      words: [words.offsetLeft, words.offsetTop, W, wide ? H : top - 8],
    };
    const { x: left, y: above } = view;
    const place = (el: HTMLElement, x: number, y: number) => {
      el.style.translate = `${left + x * scale}px ${above + y * scale}px`;
    };
    place(crank, ...shot.hub);
    if (wide || shot !== shots.robot) place(cue, ...shot.cue);
    else cue.style.translate = '';
    crank.style.setProperty('--arm', `${shot.arm * scale}px`);
  }

  function paint() {
    if (!view) return;
    const W = view.width,
      H = view.height;
    const vanish: [number, number] = [
      view.vanish[0] - look[0] * W * 0.34,
      view.vanish[1] - look[1] * H * 0.3,
    ];
    wake.draw(
      { ...view, vanish },
      mod(Math.floor(t), shot.frames),
      past,
      past.length,
      clock % 1,
      STEP,
      0.34,
    );
    const angle = shot.start + shot.way * angleAt(shot, t);
    knob.style.rotate = `${-angle}deg`;
    const frame = mod(Math.floor(t), shot.frames) + 1;
    crank.setAttribute('aria-valuenow', String(frame));
    crank.setAttribute('aria-valuetext', `${say.frame} ${frame} ${say.of} ${shot.frames}`);
  }

  function tell(text: string, linger = 0) {
    if (cue.textContent !== text) cue.textContent = text;
    hold = linger;
  }

  function leave(frames: number) {
    // let `frames` of time pass into the wake
    const before = Math.floor(clock);
    clock += frames;
    for (let i = before; i < Math.floor(clock); i++) {
      past.unshift(mod(Math.floor(t), shot.frames));
      if (past.length > PAST) past.pop();
    }
  }

  function follow(dt: number) {
    const goal = frameAt(shot, want),
      n = shot.frames,
      turn = Math.floor(t / n) * n;
    if (landing !== null && t < landing) {
      t = Math.min(landing, t + dt);
      busy = 9;
    } else if (landing !== null) {
      // on the ground, waiting for the hand to catch up
      if (goal > landing || goal < landing - (shot.fall![1] - shot.fall![0]) - 0.5) landing = null;
    } else {
      const edge = shot.fall ? turn + shot.fall[0] : Infinity;
      if (t <= edge && goal > edge) {
        t = edge;
        landing = turn + shot.fall![1];
        tell(say.fell, 90);
      } else if (goal !== t) {
        t = goal;
        busy = 9;
        if (!shot.fall && Math.floor(t / n) > lap) {
          lap = Math.floor(t / n);
          tell(say.held, 90);
        }
      }
    }
    if (busy > 0) {
      busy -= dt;
      leave(dt);
    }
  }

  function tick(now: number) {
    request = 0;
    const dt = (Math.min(now - last, 80) / 1000) * FPS;
    last = now;
    late = dt > 0.85 ? late + 1 : Math.max(0, late - 0.2); // slower than about 28 pictures a second
    if (late > 10 && wake.detail > 1) {
      wake.detail -= 0.5;
      late = 0;
    }
    if (mode === 'film') {
      const from = Math.floor(t);
      t = Math.min(until, t + dt);
      for (let i = from; i < Math.floor(t); i++) {
        past.unshift(mod(i, shot.frames));
        if (past.length > PAST) past.pop();
      }
      clock = t;
      if (t >= until) {
        stop();
        tell(say[name + 'Cue']);
      }
    } else if (mode === 'hand') {
      follow(dt);
      if (hold > 0 && (hold -= dt) <= 0) tell(say[name + 'Cue']);
    }
    look = look.map((v, i) => v + (aim[i] - v) * Math.min(1, dt * 0.16));
    paint();
    const looking = Math.hypot(aim[0] - look[0], aim[1] - look[1]) > 0.002;
    if (
      mode === 'film' ||
      looking ||
      (mode === 'hand' && (busy > 0 || hold > 0 || (landing !== null && t < landing)))
    )
      wakeUp();
  }

  function wakeUp() {
    if (request || !view || !shown || document.hidden) return;
    if (performance.now() - last > 100) last = performance.now();
    request = requestAnimationFrame(tick);
  }

  function stop() {
    mode = 'still';
    play.textContent = say.play;
    play.setAttribute('aria-pressed', 'false');
  }

  function run(frames: number) {
    mode = 'film';
    t = clock = Math.floor(t);
    until = t + frames;
    landing = null;
    play.textContent = say.pause;
    play.setAttribute('aria-pressed', 'true');
    wakeUp();
  }

  function take() {
    // the visitor's hand closes on the handle
    if (mode !== 'hand') {
      stop();
      mode = 'hand';
      landing = null;
      clock = 0;
    }
    want = angleAt(shot, t);
    lap = Math.floor(t / shot.frames);
  }

  let latestCut = 0;
  async function cut(to: ShotName, moving: boolean) {
    const id = ++latestCut;
    const next = shots[to],
      sheet = await load(next.src);
    // The visitor can choose a different shot while a sprite sheet decodes.
    if (id !== latestCut) return;
    name = to;
    shot = next;
    image = sheet;
    wake.use(shot, sheet);
    hero.style.setProperty('--page', shot.page);
    hero.style.setProperty('--on', shot.ink);
    hero.dataset.shot = name;
    crank.setAttribute('aria-valuemax', String(shot.frames));
    t = moving ? 0 : shot.rest;
    clock = 0.5;
    past = Array.from({ length: PAST }, (_, k) => mod(Math.floor(t) - 1 - k, shot.frames));
    landing = null;
    busy = 0;
    tell(say[name + 'Cue']);
    layout();
    stop();
    if (moving) run(2 * shot.frames + shot.rest);
    else paint();
    hero.dataset.ready = '';
  }

  let held = 0;
  const angle = (e: PointerEvent) => {
    const r = crank.getBoundingClientRect();
    return (
      (Math.atan2(r.top + r.height / 2 - e.clientY, e.clientX - r.left - r.width / 2) * 180) /
      Math.PI
    );
  };
  crank.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    crank.setPointerCapture(e.pointerId);
    crank.classList.add('held');
    take();
    held = angle(e);
  });
  crank.addEventListener('pointermove', (e) => {
    if (!crank.hasPointerCapture(e.pointerId)) return;
    const a = angle(e);
    want += wrap(a - held) * shot.way;
    held = a;
    wakeUp();
  });
  const drop = () => crank.classList.remove('held');
  crank.addEventListener('pointerup', drop);
  crank.addEventListener('pointercancel', drop);
  crank.addEventListener('keydown', (e) => {
    const by = (
      {
        ArrowRight: 1,
        ArrowUp: 1,
        ArrowLeft: -1,
        ArrowDown: -1,
        PageUp: 6,
        PageDown: -6,
      } as Record<string, number>
    )[e.key];
    if (e.key === ' ') {
      e.preventDefault();
      play.click();
      return;
    }
    if (!by) return;
    e.preventDefault();
    if (!view || (landing !== null && t < landing)) return;
    take();
    landing = null;
    want = angleAt(shot, Math.floor(t) + by) + 0.01;
    // Count each keystroke even when several arrive between animation frames.
    follow(0);
    paint();
    wakeUp();
  });

  play.addEventListener('click', () => {
    if (mode === 'film') {
      stop();
      tell(say[name + 'Cue']);
      return;
    }
    const n = shot.frames;
    run(2 * n + mod(shot.rest - Math.floor(t), n));
  });
  for (const radio of hero.querySelectorAll<HTMLInputElement>('input[name=shot]')) {
    radio.addEventListener('change', () => cut(radio.value as ShotName, !calm.matches));
  }

  // Looking around: the pointer moves the vanishing point, a finger drags it.
  let finger: number | null = null,
    from = 0,
    at = 0;
  hero.addEventListener('pointermove', (e) => {
    if (crank.classList.contains('held')) return;
    if (e.pointerType === 'mouse') {
      const r = hero.getBoundingClientRect();
      aim = [(e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5];
    } else if (finger === e.pointerId)
      aim = [Math.max(-0.6, Math.min(0.6, at + (from - e.clientX) / 260)), aim[1]];
    else return;
    if (calm.matches) look = [...aim];
    wakeUp();
  });
  hero.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' && e.target === canvas) {
      finger = e.pointerId;
      from = e.clientX;
      at = aim[0];
    }
  });
  hero.addEventListener('pointerleave', () => {
    aim = [0, 0];
    wakeUp();
  });

  new ResizeObserver(() => {
    if (hero.dataset.ready === undefined) return;
    layout();
    paint();
  }).observe(hero);
  new IntersectionObserver(([e]) => {
    shown = e.isIntersecting;
    last = performance.now();
    if (shown) wakeUp();
  }).observe(hero);
  document.addEventListener('visibilitychange', () => {
    last = performance.now();
    wakeUp();
  });

  return cut('robot', !calm.matches);
}
