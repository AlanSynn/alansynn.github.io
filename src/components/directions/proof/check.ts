// The sheet in a room, drawn the way a workshop would draw it: what you see above, the floor below.
//
// How tightly the sheet is folded decides where on the floor one hand disappears. So the steps
// somebody counts tell how wide their sheet really is, and a new width tells where to stand.
//
// A side turned `slope` away from the wall is hidden once you are far enough round, so standing
// BACK steps away, one hand is gone after BACK / tan(slope) steps. Only the ratio matters, which
// is why nobody has to say how long a step is.

import { colors, type Side } from './art';
import { TALL, WIDE, type Ink } from './ink';
import { land, pleat, sheetOn, toward } from './paper';
import { papers, type PaperSize } from './print';

const PLEATS = 12,
  SIDE = WIDE / PLEATS,
  BACK = 4,
  RIGHT_ANGLE = Math.PI / 4;
const STEP = 720,
  ABOVE = 340; // millimetres, for the perspective only: a step, and the eye above the sheet
const LEAST = 1.5,
  MOST = 6; // the steps worth asking about
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const gone = (slope: number) => BACK / Math.tan(slope);

export function start(root: HTMLElement, ink: Ink, size: () => PaperSize) {
  const get = <T extends HTMLElement>(q: string) => root.querySelector<T>(q)!;
  const wall = get('[data-wall]'),
    floor = get('[data-floor]'),
    shoes = get('[data-shoes]'),
    grip = get('[data-grip]');
  const answer = get('[data-answer]'),
    here = get<HTMLButtonElement>('[data-here]'),
    fix = get('[data-fix]');
  const mm = get('[data-mm]'),
    across = get('[data-across]'),
    back = get('[data-back]');
  const say = JSON.parse(root.querySelector('[data-say]')!.textContent!) as Record<string, string>;
  const line = (q: string, d: string) => root.querySelector(q)!.setAttribute('d', d);
  const put = (el: HTMLElement, x: number, y: number) => {
    el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`;
  };
  const feet = [...shoes.querySelectorAll<SVGGElement>('[data-foot]')];
  const pictures: Record<Side, HTMLCanvasElement> = {
    a: document.createElement('canvas'),
    b: document.createElement('canvas'),
  };
  let paper = sheetOn(root.querySelector('canvas')!, (next) => {
    paper = next;
    layout();
    paint();
  });

  let centre = 0,
    scale = 1,
    step = 80,
    shoe = 1,
    most = MOST,
    box = { x: 0, w: 1, h: 1 };
  let at = 0,
    to = 0; // steps to the side of the sheet
  let slope = RIGHT_ANGLE,
    slopeTo = RIGHT_ANGLE,
    speed = 0;
  let source: 'square' | 'counted' | 'pulled' | 'fixed' = 'square'; // what the last answer was about
  let request = 0,
    last = 0,
    shown = false,
    stale = true,
    met = false,
    story: { t: number } | null = null;

  const width = (angle: number) => papers[size()].w * Math.cos(angle); // of the folded sheet, in millimetres
  const words = (text: string, n: number, w: number) =>
    text
      .replace('{n}', String(Math.round(n * 10) / 10))
      .replace('{mm}', String(Math.round(w)))
      .replace('{by}', String(Math.abs(Math.round(w) - Math.round(width(RIGHT_ANGLE)))));

  function print() {
    const res = scale * Math.min(devicePixelRatio, 2);
    for (const side of ['a', 'b'] as const) {
      const c = pictures[side],
        g = c.getContext('2d')!;
      c.width = Math.round(WIDE * res);
      c.height = Math.round(TALL * res);
      g.fillStyle = colors[side];
      g.fillRect(0, 0, c.width, c.height);
      g.scale(res, res);
      ink.paint(g, side, colors[side]);
      paper.print(side, c);
    }
    stale = false;
  }
  function layout() {
    const W = root.clientWidth,
      H = wall.clientHeight,
      F = floor.clientHeight,
      dpr = Math.min(devicePixelRatio, 2);
    centre = W * parseFloat(getComputedStyle(root).getPropertyValue('--centre'));
    scale = Math.min((H - 96) / TALL, (W * 0.8) / (2 * WIDE));
    step = Math.min((F - 78) / BACK, (W - centre - 30) / 5.5);
    shoe = clamp(step / 80, 0.6, 1);
    shoes.style.setProperty('--size', String(shoe));
    most = clamp(Math.floor(((W - centre - 26) / step) * 2) / 2, 5, MOST);
    box = { w: Math.min(2 * WIDE * scale + 60, W), h: H, x: 0 };
    box.x = centre - box.w / 2;
    root.style.setProperty('--sheet', `${TALL * scale}px`);
    const c = paper.canvas;
    c.style.width = `${box.w}px`;
    c.style.left = `${box.x}px`;
    c.width = Math.round(box.w * dpr);
    c.height = Math.round(box.h * dpr);
    shoes.setAttribute('aria-valuemin', String(-most));
    shoes.setAttribute('aria-valuemax', String(most));
    root
      .querySelectorAll('[data-plan]')
      .forEach((g) => g.setAttribute('transform', `translate(${centre})`));
    line(
      '[data-row]',
      Array.from(
        { length: 81 },
        (_, i) => `M${(i / 2 - 20) * step - step / 8} ${BACK * step}h${step / 4}`,
      ).join(''),
    );
    put(back, centre, (BACK * step) / 2);
    print();
  }

  function paint() {
    if (stale) print();
    const spread = 2 * PLEATS * SIDE * Math.cos(slope),
      away = Math.hypot(at, BACK) * STEP;
    const view = toward(
      [spread / 2, TALL / 2 + 16 / scale],
      [spread / 2 + at * STEP, TALL / 2 - ABOVE, BACK * STEP],
      scale * away,
      box.w,
      box.h,
      TALL,
    );
    paper.fold(
      pleat(PLEATS, 0, SIDE, () => slope),
      false,
    );
    paper.draw(view, TALL, [WIDE * 2.4, TALL * 2.4]);

    // On the wall: tape at the corners, and how wide the sheet is now
    const spot = (x: number, y: number) => {
      const p = land(view, x, y, 0);
      return [box.x + p.x * box.w, p.y * box.h] as const;
    };
    const tape = (x: number, y: number) =>
      `M${spot(x - 9, y)}L${spot(x + 9, y)}L${spot(x + 9, y + 11)}L${spot(x - 9, y + 11)}Z`;
    const below = TALL + 30 / scale,
      tick = 8 / scale;
    line(
      '[data-tape]',
      tape(0, 9) + tape(spread, 9) + tape(0, TALL - 20) + tape(spread, TALL - 20),
    );
    line(
      '[data-wide]',
      `M${spot(0, below - tick)}L${spot(0, below + tick)}M${spot(0, below)}L${spot(spread, below)}M${spot(spread, below - tick)}L${spot(spread, below + tick)}`,
    );
    put(mm, ...spot(spread / 2, below));
    put(grip, ...spot(spread, TALL * 0.68));
    mm.textContent = `${Math.round(width(slope))} mm`;

    // On the floor: one ray of each picture per pleat, as wide as it looks from there
    const W = root.clientWidth,
      F = floor.clientHeight,
      y = BACK * step,
      end = gone(slope) * step,
      edge = (end * F) / y;
    let pink = `M0 0L${edge} ${F}H${Math.max(edge, W)}V0Z`;
    for (let k = 0; k < PLEATS; k++) {
      const middle = (2 * k + 1) / PLEATS - 1,
        share = (1 + middle) / 2 / PLEATS;
      pink += `M0 0L${(middle - share) * edge} ${F}H${(middle + share) * edge}Z`;
    }
    line('[data-pink]', pink);
    line('[data-edges]', `M${-edge} ${F}L0 0L${edge} ${F}`);
    const low = y + 18 + 32 * shoe,
      there = at < 0 ? -end : end;
    line(
      '[data-gone]',
      `M-8 2h16M0 2V${y}M-8 ${y}h16M0 ${low - 8}v16M0 ${low}H${there}M${there} ${low - 8}v16`,
    );
    line('[data-look]', `M0 0L${at * step} ${y}`);
    put(across, centre + clamp(there / 2, -W * 0.36, W * 0.36), low);
    across.textContent = words(say.steps, gone(slope), 0);

    // One foot steps out, the other follows
    const n = Math.floor(at),
      part = at - n,
      turn = (Math.atan2(at, BACK) * -20) / Math.PI;
    put(shoes, centre + at * step, y);
    [n + Math.max(0, 2 * part - 1), n + Math.min(1, 2 * part)].forEach((foot, i) => {
      const moving = Math.sin(Math.PI * (i ? Math.min(1, 2 * part) : Math.max(0, 2 * part - 1)));
      feet[i].setAttribute(
        'transform',
        `translate(${((foot - at) * step) / shoe + (i ? 14 : -14)}) rotate(${turn}) scale(${(i ? 1 : -1) * (1 + 0.1 * moving)} ${1 + 0.1 * moving})`,
      );
    });
  }

  function tell() {
    const steps = gone(slopeTo),
      w = width(slopeTo),
      right = Math.abs(steps - BACK) < 0.05,
      wide = w > width(RIGHT_ANGLE);
    const text = words(
      source === 'counted'
        ? wide
          ? say.wide
          : say.narrow
        : say[right && source === 'pulled' ? 'fixed' : source],
      steps,
      w,
    );
    if (answer.textContent !== text) answer.textContent = text;
    fix.hidden = right;
    fix.textContent = wide ? say.squeeze : say.letOut;
    here.disabled = Math.abs(to) < LEAST || Math.abs(Math.abs(to) - steps) < 0.05;
    shoes.setAttribute('aria-valuenow', String(to));
    shoes.setAttribute(
      'aria-valuetext',
      `${words(to < 0 ? say.left : to > 0 ? say.right : say.middle, Math.abs(to), 0)} ${Math.abs(to) + 0.01 < steps ? say.both : say.one}`,
    );
    grip.setAttribute('aria-valuenow', String(Math.round(w)));
    grip.setAttribute('aria-valuetext', words(say.folded, steps, w));
  }

  function tick(now: number) {
    request = 0;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (story) {
      // it folds itself up once, then somebody walks until one hand is gone
      const t = (story.t += dt);
      if (t > 1.5 && to !== BACK) {
        to = BACK;
        tell();
      }
      if (at === BACK) story = null;
    }
    for (let k = 0; k < 4; k++) {
      speed += (((story && story.t < 0.3 ? slope : slopeTo) - slope) * 80 - speed * 13) * (dt / 4);
      slope += speed * (dt / 4);
    }
    if (Math.abs(slopeTo - slope) < 0.0005 && Math.abs(speed) < 0.005) {
      slope = slopeTo;
      speed = 0;
    }
    at += clamp((to - at) * 9, -3.4, 3.4) * dt; // at walking pace
    if (Math.abs(to - at) < 0.004) at = to;
    paint();
    if (story || at !== to || slope !== slopeTo) go();
  }
  function go() {
    if (request || !shown || document.hidden) return;
    if (calm.matches) {
      at = to;
      slope = slopeTo;
      paint();
      return;
    }
    if (performance.now() - last > 100) last = performance.now();
    request = requestAnimationFrame(tick);
  }
  const walk = (x: number) => {
    story = null;
    to = clamp(x, -most, most);
    tell();
    go();
  };
  const fold = (angle: number, why: typeof source) => {
    story = null;
    slopeTo = angle;
    source = why;
    tell();
    go();
  };

  // Walking: press or drag anywhere on the floor. A finger has to move sideways first, so the page still scrolls.
  let press: { x: number; walking: boolean } | null = null;
  const where = (e: PointerEvent) =>
    (e.clientX - floor.getBoundingClientRect().left - centre) / step;
  floor.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    press = { x: e.clientX, walking: e.pointerType === 'mouse' };
    floor.setPointerCapture(e.pointerId);
    shoes.focus({ preventScroll: true });
    if (press.walking) walk(where(e));
  });
  floor.addEventListener('pointermove', (e) => {
    if (!press) return;
    press.walking ||= Math.abs(e.clientX - press.x) > 8;
    if (press.walking) walk(where(e));
  });
  floor.addEventListener('pointerup', (e) => {
    if (press) walk(Math.round(where(e) * 2) / 2);
    press = null;
  });
  floor.addEventListener('pointercancel', () => {
    if (press?.walking) walk(Math.round(to * 2) / 2);
    press = null;
  });
  shoes.addEventListener('keydown', (e) => {
    const by = (
      {
        ArrowLeft: -0.5,
        ArrowDown: -0.5,
        ArrowRight: 0.5,
        ArrowUp: 0.5,
        PageDown: -2,
        PageUp: 2,
      } as Record<string, number>
    )[e.key];
    if (by) walk(to + by);
    else if (e.key === 'Home') walk(-most);
    else if (e.key === 'End') walk(most);
    else return;
    e.preventDefault();
  });

  // Squeezing: the sheet's own edge. It clicks when the picture is square.
  const square = () => width(RIGHT_ANGLE);
  const squeeze = (w: number) =>
    fold(
      Math.abs(w - square()) < 4
        ? RIGHT_ANGLE
        : Math.acos(clamp(w, width(Math.atan(BACK / LEAST)), width(0.42)) / papers[size()].w),
      'pulled',
    );
  let pull: { x: number; w: number } | null = null;
  grip.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    e.stopPropagation();
    grip.setPointerCapture(e.pointerId);
    pull = { x: e.clientX, w: width(slopeTo) };
  });
  grip.addEventListener('pointermove', (e) => {
    if (pull)
      squeeze(
        pull.w +
          ((e.clientX - pull.x) * 2 * papers[size()].w) /
            (2 * WIDE) /
            scale /
            Math.cos(Math.atan2(at, BACK)),
      );
  });
  for (const type of ['pointerup', 'pointercancel'])
    grip.addEventListener(type, () => {
      pull = null;
    });
  grip.addEventListener('keydown', (e) => {
    const by = (
      {
        ArrowLeft: -5,
        ArrowDown: -5,
        ArrowRight: 5,
        ArrowUp: 5,
        PageDown: -20,
        PageUp: 20,
      } as Record<string, number>
    )[e.key];
    if (by) squeeze(width(slopeTo) + by);
    else if (e.key === 'Home') squeeze(0);
    else if (e.key === 'End') squeeze(1000);
    else return;
    e.preventDefault();
  });
  here.addEventListener('click', () => {
    const steps = clamp(Math.abs(to), LEAST, MOST);
    fold(Math.atan(BACK / steps), steps === BACK ? 'fixed' : 'counted');
    fix.focus({ preventScroll: true });
  });
  fix.addEventListener('click', () => {
    fold(RIGHT_ANGLE, 'fixed');
    shoes.focus({ preventScroll: true });
  });

  ink.onChange(() => {
    stale = true;
  });
  new ResizeObserver(() => {
    layout();
    paint();
  }).observe(root);
  new IntersectionObserver(
    ([e]) => {
      shown = e.isIntersecting;
      if (shown && !met && e.intersectionRatio > 0.45) {
        met = true;
        if (calm.matches) to = BACK;
        else story = { t: 0 };
        tell();
      }
      if (stale && shown) paint();
      if (met) go();
    },
    { threshold: [0, 0.5] },
  ).observe(get('[data-room]'));
  document.addEventListener('visibilitychange', go);
  if (!calm.matches) slope = 0.16; // almost flat, as it left the printer
  layout();
  paint();
  tell();
  root.dataset.ready = '';
  return {
    refresh: () => {
      tell();
      paint();
    },
  };
}
