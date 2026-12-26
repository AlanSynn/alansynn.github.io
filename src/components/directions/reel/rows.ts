// Every frame of a gesture, standing side by side, and a place to recut one.
//
// The robot's torso never moves, so his arms can come from one frame and his
// legs from another without a seam. That is the whole edit. It rearranges film.
// It does not simulate anything.

import { load, shots, type Shot, type ShotName } from './film';

const FPS = 24000 / 1001;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const mod = (a: number, n: number) => ((a % n) + n) % n;

interface Sheet {
  image: CanvasImageSource;
  cell: [number, number];
  columns: number;
  shot: Shot;
}

const small = async (name: ShotName): Promise<Sheet> => {
  const shot = shots[name];
  const image = await load(shot.src.replace('.webp', '-row.webp'));
  return {
    image,
    columns: 13,
    cell: [Math.round(shot.film[0] / 2), Math.round(shot.film[1] / 2)],
    shot,
  };
};
const large = async (name: ShotName): Promise<Sheet> => {
  const shot = shots[name];
  return { image: await load(shot.src), columns: shot.columns, cell: shot.cell, shot };
};
/** The same sheet, faded into the board it stands on. Still solid, so neighbours cover each other. */
function faded(s: Sheet, by: number): Sheet {
  const canvas = document.createElement('canvas');
  const image = s.image as HTMLImageElement;
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  const g = canvas.getContext('2d')!;
  g.drawImage(image, 0, 0);
  g.globalCompositeOperation = 'source-atop';
  g.globalAlpha = by;
  g.fillStyle = s.shot.page;
  g.fillRect(0, 0, canvas.width, canvas.height);
  return { ...s, image: canvas };
}

/** Part of a frame, in film pixels: left, top, width, height. Two pixels in, so neighbours never bleed. */
type Part = [number, number, number, number];
function put(
  g: CanvasRenderingContext2D,
  s: Sheet,
  frame: number,
  x: number,
  y: number,
  k: number,
  part: Part,
) {
  const [fx, fy, fw, fh] = part,
    sx = s.cell[0] / s.shot.film[0],
    sy = s.cell[1] / s.shot.film[1];
  g.drawImage(
    s.image,
    (frame % s.columns) * s.cell[0] + fx * sx,
    Math.floor(frame / s.columns) * s.cell[1] + fy * sy,
    fw * sx,
    fh * sy,
    x + fx * k,
    y + fy * k,
    fw * k,
    fh * k,
  );
}

const ARMS: Part[] = [
  [2, 2, 330, 178],
  [2, 180, 118, 12],
  [220, 180, 112, 12],
];
const LEGS: Part[] = [
  [120, 180, 100, 12],
  [2, 192, 330, 112],
  [64, 304, 268, 25],
]; // the crank hand starts at the lower left
function both(
  g: CanvasRenderingContext2D,
  s: Sheet,
  arms: number,
  legs: number,
  x: number,
  k: number,
) {
  for (const p of LEGS) put(g, s, legs, x, 0, k, p);
  for (const p of ARMS) put(g, s, arms, x, 0, k, p);
}

function fit(canvas: HTMLCanvasElement) {
  const dpr = Math.min(devicePixelRatio || 1, 2),
    w = canvas.clientWidth,
    h = canvas.clientHeight;
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }
  const g = canvas.getContext('2d')!;
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.clearRect(0, 0, w, h);
  g.imageSmoothingQuality = 'high';
  return { g, w, h };
}

/** Run `step` with elapsed film frames while `el` is on screen. */
function whileSeen(el: Element, step: (dt: number) => boolean) {
  let seen = false,
    id = 0,
    last = 0;
  const go = () => {
    if (!id && seen && !document.hidden) {
      last = performance.now();
      id = requestAnimationFrame(tick);
    }
  };
  const tick = (now: number) => {
    id = 0;
    const dt = (Math.min(now - last, 90) / 1000) * FPS;
    last = now;
    if (step(dt) && seen && !document.hidden) id = requestAnimationFrame(tick);
  };
  new IntersectionObserver(
    ([e]) => {
      seen = e.isIntersecting;
      go();
    },
    { rootMargin: '-8% 0px' },
  ).observe(el);
  document.addEventListener('visibilitychange', go);
  return go;
}

const near = (el: Element, then: () => void) => {
  const io = new IntersectionObserver(
    ([e]) => {
      if (e.isIntersecting) {
        io.disconnect();
        then();
      }
    },
    { rootMargin: '900px 0px' },
  );
  io.observe(el);
};

export function row(band: HTMLElement) {
  const canvas = band.querySelector('canvas')!,
    name = band.dataset.row as 'cheer' | 'elephant';
  const part = (
    { cheer: [2, 2, 392, 546], elephant: [2, 2, 444, 532] } satisfies Record<string, Part>
  )[name];
  near(band, async () => {
    const s = await small(name),
      back = faded(s, 0.55),
      n = s.shot.frames;
    let now = 0,
      over: number | null = null,
      left = calm.matches ? 0 : n * 3;
    let spacing = 0,
      k = 0;
    const paint = () => {
      const { g, w, h } = fit(canvas);
      k = h / (part[3] + 2);
      spacing = (w - ((448 * canvas.clientHeight) / 536) * 0.86) / 51; // one scale of time for both rows
      if (w < 720) spacing = Math.max(spacing, (w - part[2] * k * 0.7) / (n - 1));
      band.style.setProperty('--step', `${spacing}px`);
      const i = over ?? (left > 0 ? Math.floor(mod(now, n)) : null);
      for (let f = 0; f < n; f++)
        if (f !== i) put(g, i === null ? s : back, f, f * spacing, 0, k, part);
      if (i !== null) put(g, s, i, i * spacing, 0, k, part);
    };
    const go = whileSeen(band, (dt) => {
      if (over === null && left > 0) {
        left -= dt;
        now = left > 0 ? now + dt : 0;
      }
      paint();
      return over === null && left > 0;
    });
    const point = (e: PointerEvent) => {
      const x = e.clientX - canvas.getBoundingClientRect().left;
      over = Math.max(0, Math.min(n - 1, Math.floor((x - part[2] * k * 0.18) / spacing)));
      paint();
    };
    canvas.addEventListener('pointermove', point);
    canvas.addEventListener('pointerdown', point);
    canvas.addEventListener('pointerleave', () => {
      over = null;
      paint();
      go();
    });
    new ResizeObserver(paint).observe(canvas);
    band.dataset.ready = '';
    paint();
  });
}

/** Five looks at Tom's slider as the cam leaves it behind. */
export function closeup(canvas: HTMLCanvasElement) {
  near(canvas, async () => {
    const s = await large('cheer'),
      looks = [21, 23, 24, 25, 26],
      across = 190,
      bottom = 610;
    const paint = () => {
      const { g, w, h } = fit(canvas),
        wide = w / looks.length,
        k = wide / across,
        tall = h / k;
      looks.forEach((f, i) =>
        put(g, s, f, i * wide - 44 * k, -(bottom - tall) * k, k, [44, bottom - tall, across, tall]),
      );
    };
    new ResizeObserver(paint).observe(canvas);
    paint();
  });
}

export function stage(root: HTMLElement) {
  const line = root.querySelector<HTMLCanvasElement>('[data-line]')!;
  const filmed = root.querySelector<HTMLCanvasElement>('[data-filmed]')!;
  const recut = root.querySelector<HTMLCanvasElement>('[data-recut]')!;
  const legs = root.querySelector<HTMLInputElement>('[name=legs]')!;
  const fall = root.querySelector<HTMLInputElement>('[name=fall]')!;
  const note = root.querySelector<HTMLElement>('[data-note]')!;
  const play = root.querySelector<HTMLButtonElement>('[data-run]')!;
  const fallen = root.querySelector<HTMLElement>('[data-fallen]')!;
  const say = JSON.parse(root.querySelector('[data-say]')!.textContent!) as Record<string, string>;
  const shot = shots.robot,
    n = shot.frames,
    [top, down] = shot.fall!;

  near(root, async () => {
    const [s, big] = await Promise.all([small('robot'), large('robot')]),
      back = faded(s, 0.5);
    let playing = !calm.matches,
      now = playing ? 0 : 13,
      step = 0;

    const shift = () => Number(legs.value),
      length = () => Number(fall.value);
    const armsAt = (i: number) => {
      const f = length();
      return i <= top || i > top + f
        ? i
        : top + Math.min(down - top, Math.ceil(((i - top) * (down - top)) / f));
    };
    const legsAt = (i: number) => mod(i - shift(), n);

    function paint() {
      const i = Math.floor(now);
      const { g, w, h } = fit(line),
        k = h / 336,
        wide = 334 * k;
      step = (w - wide) / (n - 1);
      root.style.setProperty('--step', `${step}px`);
      root.style.setProperty('--limb', `${76 * k}px`);
      root.style.setProperty('--wide', `${wide}px`);
      for (let f = 0; f < n; f++) if (f !== i) both(g, back, armsAt(f), legsAt(f), f * step, k);
      both(g, s, armsAt(i), legsAt(i), i * step, k);
      for (const [canvas, a, l] of [
        [filmed, i, i],
        [recut, armsAt(i), legsAt(i)],
      ] as const) {
        const { g, w, h } = fit(canvas),
          k = Math.min(h / 337, w / 292);
        g.translate(0, h - 337 * k);
        both(g, big, a, l, (w - 338 * k) / 2, k);
      }
    }
    const count = (v: number) => `${v} ${v === 1 ? say.frame1 : say.frames}`;
    function tell() {
      const d = shift(),
        f = length(),
        lines = [];
      const moved = `${count(Math.abs(d))} ${d < 0 ? say.early : say.late}`;
      if (Math.abs(mod(d, n) - 21) <= 2) lines.push(say.together);
      else if (d) lines.push(`${say.legsAre} ${moved}.`);
      if (f > down - top) lines.push(say.repeats);
      note.textContent = lines.join(' ') || say.same;
      legs.setAttribute('aria-valuetext', d ? moved : say.same);
      fall.setAttribute('aria-valuetext', count(f));
      fallen.textContent = `${say.downIn} ${f}`;
      root.style.setProperty('--at', String(d));
      root.style.setProperty('--fall', String(f));
      paint();
    }
    const go = whileSeen(root, (dt) => {
      if (playing) now = mod(now + dt, n);
      paint();
      return playing;
    });

    legs.addEventListener('input', tell);
    fall.addEventListener('input', tell);
    play.addEventListener('click', () => {
      playing = !playing;
      play.textContent = playing ? say.pause : say.playBoth;
      go();
    });
    root.querySelector('[data-again]')!.addEventListener('click', () => {
      legs.value = '0';
      fall.value = String(down - top);
      tell();
    });

    // The legs can also be dragged where they stand.
    let from = 0,
      at = 0;
    const low = (e: PointerEvent) => {
      const r = line.getBoundingClientRect();
      return (e.clientY - r.top) / r.height > 0.5;
    };
    line.addEventListener('pointerdown', (e) => {
      if (e.button || !low(e)) return;
      line.setPointerCapture(e.pointerId);
      from = e.clientX;
      at = shift();
    });
    line.addEventListener('pointermove', (e) => {
      line.style.cursor = low(e) ? 'ew-resize' : 'default';
      if (!line.hasPointerCapture(e.pointerId)) return;
      const v = at + (e.clientX - from) / step;
      legs.value = String(Math.round(v > 19 ? v - n : v < -19 ? v + n : v));
      tell();
    });

    new ResizeObserver(paint).observe(root);
    play.textContent = playing ? say.pause : say.playBoth;
    root.dataset.ready = '';
    tell();
  });
}
