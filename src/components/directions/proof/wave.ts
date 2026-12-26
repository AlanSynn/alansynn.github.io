// The opening sheet. Walk past it and the hand waves. Draw on it and the pen only reaches
// the folds that face you, so each side of the sheet gets its own drawing.

import { colors, type Side } from './art';
import { TALL, WIDE, type Frame, type Ink } from './ink';
import { pleat, sheetOn, through, type Eye, type Fold } from './paper';

export const PLEATS = 12;
export const RIGHT_ANGLE = Math.PI / 4; // both sides at 45 degrees, so every fold is a right angle
const STRIP = WIDE / PLEATS;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const ease = (t: number) => t * t * (3 - 2 * t);
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export function start(root: HTMLElement, ink: Ink) {
  const get = <T extends HTMLElement>(q: string) => root.querySelector<T>(q)!;
  const words = get('[data-words]'),
    stage = get('[data-stage]'),
    bench = get('[data-bench]'),
    cue = get('[data-cue]');
  const unfold = get('[data-unfold]'),
    draw = get('[data-draw]'),
    over = get('[data-over]'),
    undo = get<HTMLButtonElement>('[data-undo]'),
    blank = get('[data-blank]'),
    done = get('[data-done]');
  const say = JSON.parse(root.querySelector('[data-say]')!.textContent!) as Record<string, string>;
  const pictures: Record<Side, HTMLCanvasElement> = {
    a: document.createElement('canvas'),
    b: document.createElement('canvas'),
  };
  let paper = sheetOn(root.querySelector('canvas')!, (next) => {
    paper = next;
    layout();
    paint();
  });

  let W = 0,
    H = 0,
    top = 0,
    high = 0,
    scale = 1,
    wide = true,
    left = 3,
    count = 24,
    centre = 0,
    far = 0,
    res = 1,
    lead = 0;
  let folds: Fold[] = [],
    frame: Frame;
  let at = -1,
    to = -1; // where the visitor stands: -1 is far left, 1 is far right
  let folded = 1,
    foldTo = 1,
    speed = 0; // 0 is flat, 1 is folded to right angles
  let request = 0,
    last = 0,
    shown = true,
    story: { t: number } | null = null,
    pen: [number, number] | null = null;

  function lay() {
    const pitch = STRIP * scale,
      half = pitch / 2 / Math.cos(RIGHT_ANGLE);
    const slope = (k: number) =>
      RIGHT_ANGLE * folded * (wide ? ease(Math.min(1, (k + 0.7) / left)) : 1);
    let x = centre - (WIDE * scale) / 2;
    for (let k = 0; k < left; k++) x -= 2 * half * Math.cos(slope(k));
    folds = pleat(count, x, half, slope);
    if (x > 0)
      folds.unshift({ side: 'a', from: 0, to: 0, pair: 0, slope: 0, x: [0, x], z: [0, 0] });
    paper.fold(folds);
  }
  function print(side: Side) {
    const c = pictures[side],
      g = c.getContext('2d')!;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = colors[side];
    g.fillRect(0, 0, c.width, c.height);
    g.setTransform(res, 0, 0, res, left * STRIP * res, -lead * res);
    ink.paint(g, side, colors[side]);
    g.fillStyle = colors.ink; // the printed ticks: long folds away, short folds toward you
    for (let k = -left; k < count - left; k++) {
      const [l, r] = side === 'a' ? [6, 9] : [9, 6],
        foot = lead + high / scale;
      if (k > -left) g.fillRect(k * STRIP, foot - l, 0.13, l);
      g.fillRect((k + 1) * STRIP - 0.13, foot - r, 0.13, r);
    }
    paper.print(side, c);
  }
  function layout() {
    W = root.clientWidth;
    wide = W >= 860;
    top = wide ? 0 : words.offsetHeight;
    root.style.setProperty('--top', `${top}px`);
    H = paper.canvas.clientHeight;
    high = root.clientHeight - bench.offsetHeight - top - 12;
    const dpr = Math.min(devicePixelRatio, 2);
    // The lower end of the sleeve may run off the sheet here. The print has all of it.
    scale = wide
      ? Math.min(high / 178, (W * 0.43) / WIDE)
      : Math.min(high / 172, (W * 0.98) / WIDE);
    centre = wide ? W * 0.715 : W / 2;
    const side = (W - centre - (WIDE * scale) / 2) / (STRIP * scale);
    left = wide ? 3 : Math.ceil(side) + 1;
    count = left + PLEATS + Math.ceil(side) + 2;
    far = 300 * scale;
    res = scale * dpr;
    lead = Math.max(TALL - high / scale - 22, 0);
    paper.canvas.width = Math.round(W * dpr);
    paper.canvas.height = Math.round(H * dpr);
    for (const s of ['a', 'b'] as const) {
      pictures[s].width = Math.round(count * STRIP * res);
      pictures[s].height = Math.round((high / scale) * res);
      print(s);
    }
    lay();
  }
  function paint() {
    const eye: Eye = { x: centre + at * far * 1.3, y: high * 0.1, far };
    frame = { folds, eye, scale, origin: left * STRIP, span: count * STRIP, top: lead };
    paper.draw(through(eye, W, H, STRIP * scale), high, [
      count * STRIP * 2.4,
      (high / scale) * 2.4,
    ]);
    stage.setAttribute('aria-valuenow', String(Math.round((Math.atan(at * 1.3) * 180) / Math.PI)));
    stage.setAttribute(
      'aria-valuetext',
      at < -0.6 ? say.fromLeft : at > 0.6 ? say.fromRight : say.ahead,
    );
  }

  function tick(now: number) {
    request = 0;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (story) {
      // the sheet folds itself once, then someone walks past
      const t = (story.t += dt);
      foldTo = t > 0.35 ? 1 : 0;
      to = t < 1.35 ? -1 : t < 2.7 ? 1 : -0.42;
      if (t > 3.6) story = null;
    }
    for (let n = 0; n < 4; n++) {
      // paper springs a little past the fold
      speed += ((foldTo - folded) * 90 - speed * 13) * (dt / 4);
      folded += speed * (dt / 4);
    }
    if (Math.abs(foldTo - folded) < 0.0008 && Math.abs(speed) < 0.01) {
      folded = foldTo;
      speed = 0;
    }
    at += (to - at) * (1 - Math.exp(-dt * (story ? 4.2 : 9)));
    if (Math.abs(to - at) < 0.0008) at = to;
    if (folded !== foldTo || speed || story) lay();
    paint();
    if (story || at !== to || folded !== foldTo || speed) go();
  }
  function go() {
    if (request || !shown || document.hidden) return;
    if (calm.matches) {
      at = to;
      folded = foldTo;
      lay();
      paint();
      return;
    }
    if (performance.now() - last > 100) last = performance.now();
    request = requestAnimationFrame(tick);
  }
  const stand = (where: number) => {
    if (story) {
      story = null;
      foldTo = 1;
    }
    to = clamp(where, -1, 1);
    go();
  };
  const from = (x: number) =>
    (x < centre ? (x - centre) / centre : (x - centre) / (W - centre)) * 1.06;

  // Walking past. A mouse walks as it moves, a finger walks as it swipes.
  let swipe: { x: number; at: number } | null = null;
  const local = (e: PointerEvent): [number, number] => {
    const r = paper.canvas.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  root.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse' && !drawing()) stand(from(local(e)[0]));
  });
  stage.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    if (drawing()) {
      stage.setPointerCapture(e.pointerId);
      pen = local(e);
      ink.begin(penWidth());
      ink.reach(frame, pen, pen);
      show();
    } else if (e.pointerType !== 'mouse') swipe = { x: e.clientX, at: to };
  });
  stage.addEventListener('pointermove', (e) => {
    if (pen) {
      for (const move of e.getCoalescedEvents?.() ?? [e]) {
        const next = local(move);
        if (Math.hypot(next[0] - pen[0], next[1] - pen[1]) < 1.5) continue;
        ink.reach(frame, pen, next);
        pen = next;
      }
      show();
    } else if (swipe) stand(swipe.at + ((e.clientX - swipe.x) / W) * 2.6);
  });
  const lift = () => {
    if (pen) {
      undo.disabled = false;
      tell(at < 0 ? say.drewLeft : say.drewRight);
    }
    pen = swipe = null;
  };
  stage.addEventListener('pointerup', lift);
  stage.addEventListener('pointercancel', lift);
  stage.addEventListener('keydown', (e) => {
    const step = (
      {
        ArrowLeft: -0.12,
        ArrowDown: -0.12,
        ArrowRight: 0.12,
        ArrowUp: 0.12,
        PageDown: -0.5,
        PageUp: 0.5,
      } as Record<string, number>
    )[e.key];
    if (step) stand(to + step);
    else if (e.key === 'Home') stand(-1);
    else if (e.key === 'End') stand(1);
    else return;
    e.preventDefault();
  });

  // Drawing on it
  const drawing = () => root.classList.contains('drawing');
  const penWidth = () => clamp(scale * 4.2, 9, 17);
  const fresh = new Set<Side>();
  ink.onChange((side) => {
    if (side) fresh.add(side);
    else {
      fresh.add('a').add('b');
      show();
    }
  });
  function show() {
    fresh.forEach(print);
    fresh.clear();
    paint();
  }
  const move = () => (matchMedia('(pointer: coarse)').matches ? say.swipe : say.move);
  const tell = (text: string) => {
    if (cue.textContent !== text) cue.textContent = text;
  };
  const cross = () => {
    over.textContent = to < 0 ? say.toRight : say.toLeft;
  };
  draw.addEventListener('click', () => {
    root.classList.add('drawing');
    foldTo = 1;
    stand(-1);
    cross();
    unfold.textContent = say.unfold;
    tell(say.drawLeft);
    over.focus({ preventScroll: true });
  });
  over.addEventListener('click', () => {
    stand(to < 0 ? 1 : -1);
    cross();
    tell(to < 0 ? say.drawLeft : say.drawRight);
  });
  done.addEventListener('click', () => {
    root.classList.remove('drawing');
    tell(move());
    draw.focus({ preventScroll: true });
    if (!calm.matches) {
      story = { t: 1.3 };
      go();
    }
  });
  undo.addEventListener('click', () => {
    ink.undo();
    undo.disabled = ink.marks === 0;
  });
  blank.addEventListener('click', () => {
    ink.clear(!ink.hand);
    undo.disabled = true;
    blank.textContent = ink.hand ? say.blank : say.hand;
  });
  unfold.addEventListener('click', () => {
    foldTo = foldTo ? 0 : 1;
    story = null;
    unfold.textContent = foldTo ? say.unfold : say.fold;
    tell(foldTo ? move() : say.flat);
    go();
  });

  const sizes = new ResizeObserver(() => {
    layout();
    paint();
  });
  sizes.observe(root);
  sizes.observe(words); // its height changes when the font arrives
  new IntersectionObserver(([e]) => {
    shown = e.isIntersecting;
    if (shown) go();
  }).observe(stage);
  document.addEventListener('visibilitychange', go);
  tell(move());
  layout();
  if (calm.matches) at = to = -0.42;
  else {
    story = { t: 0 };
    folded = foldTo = 0;
    lay();
    go();
  }
  paint();
  root.dataset.ready = '';
}
