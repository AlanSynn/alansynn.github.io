// The instrument: scroll sets the point of view, hands change the gesture.
// Nothing here plays. The page moves only when the visitor does.

import {
  HALF_WIDTH,
  LIFT,
  SAMPLES,
  copyGesture,
  crossings,
  depthOf,
  duration,
  figureEight,
  fromPen,
  longestPause,
  blend,
  moveInstant,
  pointAt,
  raisePauseSettle,
  resample,
  stretchPause,
} from './gesture';
import type { Gesture, Span, Vec3, Visit } from './gesture';
import { STRIDE, fillVertices, frameBand, makeBand, toSTL, vertexCount } from './band';
import { Painter } from './paint-gl';
import type { Palette, Picture, RGB } from './paint-gl';
import { paintSVG } from './paint-svg';
import type { Extras } from './paint-svg';
import { camera, onPlane, project, ray } from './view';
import type { Camera, Pose } from './view';

/** One gesture on show, as it was and as it is now. */
interface Piece {
  original: Gesture;
  now: Gesture;
  visit: Visit | null;
  rest: Span | null;
}

interface Stop extends Pose {
  apart: number;
  strings: number;
}

const ROOM = { side: -2.1, floor: -1.75 };
const FRONT: Partial<Stop> = { yaw: 0, pitch: 0, apart: 0, strings: 0 };
const LONGEST_REST = 3;
const LONGEST_DRAWING = 12;
const NAMES = ['open', 'crossing', 'pause', 'yours', 'next'] as const;
type Name = (typeof NAMES)[number];

const stop = (
  yaw: number,
  pitch: number,
  height: number,
  x: number,
  y: number,
  target: Vec3,
  apart = 0,
  strings = 0,
): Stop => ({ yaw, pitch, height, x, y, target, apart, strings });

const WIDE: Record<Name, Stop> = {
  open: stop(40, 19, 4.4, 0.3, -0.02, [0, 0, 1.2]),
  crossing: stop(63, 13, 4.05, 0.33, -0.02, [0, 0, 1.25]),
  pause: stop(57, 14, 4.3, 0.27, 0, [0, 0, 1.55]),
  yours: stop(40, 19, 4.4, 0.3, -0.02, [0, 0, 1.2]),
  next: stop(50, 24, 4.5, 0.28, -0.02, [0, 0, 1.15], 1, 0.55),
};
const NARROW: Record<Name, Stop> = {
  open: stop(40, 17, 6.3, 0.02, -0.34, [0, 0, 1.2]),
  crossing: stop(60, 13, 5, -0.02, -0.1, [0, 0, 1.25]),
  pause: stop(54, 14, 5.6, 0, -0.08, [0, 0, 1.55]),
  yours: stop(40, 17, 5, 0, -0.1, [0, 0, 1.2]),
  next: stop(48, 22, 5.2, 0, -0.1, [0, 0, 1.15], 1, 0.55),
};

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const ramp = (a: number, b: number, v: number) => {
  const k = clamp((v - a) / (b - a), 0, 1);
  return k * k * (3 - 2 * k);
};

/** Critically damped: arrives without overshoot, from any speed. */
class Spring {
  v = 0;
  constructor(public x: number) {}
  step(to: number, dt: number, rate: number) {
    const d = this.x - to;
    const c = this.v + rate * d;
    const e = Math.exp(-rate * dt);
    this.x = to + (d + c * dt) * e;
    this.v = (c - rate * (d + c * dt)) * e;
    if (Math.abs(this.x - to) < 4e-4 && Math.abs(this.v) < 4e-3) {
      this.x = to;
      this.v = 0;
      return false;
    }
    return true;
  }
}

const piece = (g: Gesture, leastRest = 0.25): Piece => ({
  original: g,
  now: copyGesture(g),
  visit: crossings(g)[0] ?? null,
  rest: longestPause(g, leastRest),
});

export function start(root: HTMLElement) {
  const $ = <T extends Element>(selector: string) => root.querySelector<T>(selector)!;
  const stage = $<HTMLElement>('[data-stage]');
  const canvas = $<HTMLCanvasElement>('[data-canvas]');
  const plain = $<HTMLElement>('[data-plain]');
  const turn = $<HTMLInputElement>('[data-turn]');
  const apartButton = $<HTMLButtonElement>('[data-apart]');
  const resetButton = $<HTMLButtonElement>('[data-reset]');
  const saveButton = $<HTMLButtonElement>('[data-save]');
  const facts = $<HTMLElement>('[data-yours]');
  const unchanged = $<HTMLElement>('[data-unchanged]');
  const title = $<HTMLElement>('[data-title]');
  const wait = $<HTMLElement>('[data-wait]');
  const waitSeconds = $<HTMLElement>('[data-seconds]');
  const visits = {
    first: $<HTMLButtonElement>('[data-visit="first"]'),
    second: $<HTMLButtonElement>('[data-visit="second"]'),
  };
  const drawButtons = [...root.querySelectorAll<HTMLButtonElement>('[data-draw]')];
  const stepElements = NAMES.map((name) => $<HTMLElement>(`[data-step="${name}"]`));
  const anchors = stepElements.map((el) => el.querySelector<HTMLElement>('[data-anchor]') ?? el);
  const intro = $<HTMLElement>('[data-intro]');
  const say = JSON.parse(root.dataset.say!) as Record<string, string>;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const narrow = matchMedia('(max-width: 820px), (max-aspect-ratio: 1/1)');
  const fine = matchMedia('(pointer: fine)');

  // ---------------------------------------------------------------- gestures
  const eight = piece(figureEight(), 9);
  const shy = piece(raisePauseSettle());
  shy.visit = null;
  let mine: Piece | null = null;
  let openShowsMine = false;
  let current = eight;
  const shown = copyGesture(eight.now);
  let from: Gesture | null = null;
  let morph = 1;

  // ----------------------------------------------------------------- picture
  const band = makeBand(SAMPLES);
  const vertices = new Float32Array(vertexCount(SAMPLES) * STRIDE);
  const lines = new Float32Array((SAMPLES + 2) * 8);
  const screen = new Float32Array(SAMPLES * 3);
  const extras: Extras = { lines };
  let painter: Painter | null = null;
  /** The SVG picture stands in for as long as there is no fast WebGL2. */
  function setUp() {
    try {
      painter = new Painter(canvas, SAMPLES);
      delete root.dataset.plain;
    } catch {
      painter = null;
      root.dataset.plain = '';
    }
  }
  setUp();
  let palette = readPalette();
  let cam: Camera | null = null;
  let [width, height] = [1, 1];
  let solidIsStale = true;
  let beforeIsStale = true;

  function readPalette(): Palette {
    const style = getComputedStyle(root);
    const read = (name: string): RGB => {
      let v = style
        .getPropertyValue('--v-' + name)
        .trim()
        .slice(1);
      if (v.length === 3) v = v.replace(/./g, '$&$&');
      return [0, 2, 4].map((k) => parseInt(v.slice(k, k + 2), 16) / 255) as RGB;
    };
    return {
      paper: read('paper'),
      ink: read('ink'),
      ghost: read('ghost'),
      side: read('side'),
      floor: read('floor'),
      front: read('front'),
      back: read('back'),
      edge: read('edge'),
      rest: read('rest'),
    };
  }

  function touchesOf(g: Gesture) {
    const out = new Float32Array(SAMPLES * 3);
    for (let i = 0; i < SAMPLES; i++) out.set([g.x[i], g.y[i], g.t[i]], i * 3);
    return out;
  }

  function rebuild() {
    frameBand(shown, band);
    fillVertices(shown, band, vertices);
    const end = depthOf(shown, SAMPLES - 1);
    painter?.setBounds([0, 0, end / 2], Math.max(2.1, Math.hypot(1.7, end / 2) + 0.2));
    painter?.setBand(vertices, touchesOf(shown));
    let n = 0;
    for (let i = 0; i < SAMPLES; i += 5) {
      const [x, y, z] = pointAt(shown, i);
      lines.set([x, y, z, shown.t[i], x, y, 0, shown.t[i]], n++ * 8);
    }
    let sight = 0;
    if (current.visit) {
      for (const i of [current.visit.first, current.visit.second]) {
        const [x, y, z] = pointAt(shown, i);
        lines.set([x, y, 0, 0, x, y, z, 0], (n + sight++) * 8);
      }
    }
    [extras.strings, extras.sight] = [n, sight];
    painter?.setLines(lines, n, sight);
    solidIsStale = false;
  }

  function rebuildBefore() {
    const gesture = current.original;
    const other = makeBand(SAMPLES);
    frameBand(gesture, other);
    extras.before = { gesture, band: other };
    if (painter) {
      const data = new Float32Array(vertices.length);
      fillVertices(gesture, other, data);
      painter.setBand(data, touchesOf(gesture), true);
    }
    beforeIsStale = false;
  }

  // ------------------------------------------------------------------- state
  const pose = {
    yaw: new Spring(0),
    pitch: new Spring(0),
    height: new Spring(4.4),
    x: new Spring(0.3),
    y: new Spring(0),
    tz: new Spring(1.2),
    apart: new Spring(0),
    strings: new Spring(0),
    sight: new Spring(0),
    before: new Spring(0),
    rest: new Spring(0),
    glow: new Spring(0),
  };
  const offset = { yaw: 0, pitch: 0 };
  let view: Pose = WIDE.open;
  let apartByHand: number | null = null;
  let drawn = 0;
  let step: Name = 'open';
  let introEnds = 0;
  let turningIn = false;
  let mode: 'look' | 'ready' | 'drawing' = 'look';
  let invited = false;
  let pen: Vec3[] = [];
  let penStart = 0;
  let glowAt = 0;
  let glowReach = 0.3;
  let glowing = false;
  let seen = true;
  let running = false;
  let last = 0;
  let detail = 1;
  let slow = 0;

  type Drag =
    | { kind: 'turn'; x: number; y: number; yaw: number; pitch: number; moved: boolean }
    | {
        kind: 'place';
        index: number;
        radius: number;
        base: Gesture;
        at: Vec3;
        grab: [number, number];
      }
    | {
        kind: 'rest';
        base: Gesture;
        span: Span;
        seconds: number;
        x: number;
        y: number;
        along: [number, number];
      };
  let drag: Drag | null = null;

  const stops = () => (narrow.matches ? NARROW : WIDE);
  const edited = () => current.now !== current.original && differs(current);

  function differs(p: Piece) {
    const end = SAMPLES - 1;
    if (Math.abs(p.now.t[end] - p.original.t[end]) > 1e-3) return true;
    for (let i = 0; i < SAMPLES; i += 3) {
      if (Math.abs(p.now.x[i] - p.original.x[i]) + Math.abs(p.now.y[i] - p.original.y[i]) > 1e-3)
        return true;
    }
    return false;
  }

  // ------------------------------------------------------------------ scroll
  /** The stop between two steps, eased so that each step holds still. */
  function base(): Stop {
    const vh = innerHeight;
    const line = narrow.matches ? stage.clientHeight + (vh - stage.clientHeight) * 0.42 : vh * 0.5;
    const away = anchors.map((el, i) => {
      // On a phone the headline lies on the room, so only the text below counts.
      const r = (i === 0 && narrow.matches ? intro : el).getBoundingClientRect();
      return r.top + r.height / 2 - line;
    });
    let k = 0;
    while (k < away.length - 2 && away[k + 1] <= 0) k++;
    const f = clamp(-away[k] / (away[k + 1] - away[k]), 0, 1);
    const e = ramp(0.24, 0.76, f);
    const next = NAMES[e > 0.5 ? k + 1 : k];
    if (next !== step) enter(next);
    const [a, b] = [stopFor(NAMES[k]), stopFor(NAMES[k + 1])];
    const mix = (p: number, q: number) => p + (q - p) * e;
    return {
      yaw: mix(a.yaw, b.yaw),
      pitch: mix(a.pitch, b.pitch),
      height: mix(a.height, b.height),
      x: mix(a.x, b.x),
      y: mix(a.y, b.y),
      target: [0, 0, mix(a.target[2], b.target[2])],
      apart: mix(a.apart, b.apart),
      strings: mix(a.strings, b.strings),
    };
  }

  /** With a mouse the paper is cleared on arrival. By touch it waits for a tap. */
  const blank = () => step === 'yours' && !mine && fine.matches;
  const stopFor = (name: Name): Stop => {
    const s = stops()[name];
    if (name === 'yours' && !mine && fine.matches) return { ...s, ...FRONT };
    return name === 'open' ? { ...s, ...room } : s;
  };

  /**
   * The first picture takes what is left: under the headline on a phone, under
   * the page header elsewhere, and always above the desk.
   */
  let room: Partial<Stop> = {};
  function fit() {
    const [w, h] = [stage.clientWidth, stage.clientHeight];
    const above = narrow.matches ? title : document.querySelector('body > header');
    const edge = above?.getBoundingClientRect().bottom ?? 0;
    const top = edge - root.getBoundingClientRect().top + 6;
    const bottom = h - 54;
    const free = Math.max(120, bottom - top);
    const height = (3 * h) / free;
    room = {
      height: narrow.matches
        ? Math.max(height, (3.35 * h) / w)
        : Math.max(WIDE.open.height, height),
      y: 1 - (top + bottom) / h,
    };
    if (performance.now() < introEnds) {
      // Nothing has moved yet, so start in place.
      const b = base();
      [pose.height.x, pose.x.x, pose.y.x, pose.tz.x] = [b.height, b.x, b.y, b.target[2]];
    }
    wake();
  }

  /** On a phone, step back and aside until the solid and its drawing both fit. */
  function contain(s: Pose): Pose {
    const [w, h] = [stage.clientWidth, stage.clientHeight];
    const c = camera({ ...s, x: 0 }, w / h);
    let [lo, hi] = [Infinity, -Infinity];
    for (let i = 0; i < SAMPLES; i += 7) {
      const [x, y, z] = pointAt(shown, i);
      for (const p of [project(c, [x, y, z], w, h), project(c, [x, y, 0], w, h)]) {
        lo = Math.min(lo, p[0]);
        hi = Math.max(hi, p[0]);
      }
    }
    const nib = (HALF_WIDTH * h) / s.height;
    const out = Math.max(1, (hi - lo) / (w - 2 * (nib + 10)));
    return { ...s, height: s.height * out, x: (w - lo - hi) / w / out };
  }

  function pieceFor(name: Name): Piece {
    if (name === 'pause') return shy;
    if (name === 'yours') return mine ?? eight;
    if (name === 'next') return mine ?? eight;
    if (name === 'open') return openShowsMine && mine ? mine : eight;
    return eight;
  }

  function enter(name: Name) {
    step = name;
    offset.yaw = offset.pitch = 0;
    apartByHand = null;
    if (mode !== 'look') look();
    show(pieceFor(name));
    if (name === 'yours' && !mine && fine.matches) ready(true);
    syncText();
  }

  /** Bring another gesture on stage by bending the one that is there. */
  function show(next: Piece) {
    if (next === current) return;
    from = copyGesture(shown);
    morph = calm.matches ? 1 : 0;
    current = next;
    solidIsStale = beforeIsStale = true;
    wake();
  }

  // ----------------------------------------------------------------- drawing
  /** Clear the paper for the visitor. Invited: the page offered, nobody asked. */
  function ready(byInvitation = false) {
    mode = 'ready';
    invited = byInvitation;
    offset.yaw = offset.pitch = 0;
    root.dataset.mode = 'ready';
    syncText();
    wake();
  }

  function look() {
    mode = 'look';
    pen = [];
    delete root.dataset.mode;
    syncText();
    wake();
  }

  function penDown(e: PointerEvent) {
    mode = 'drawing';
    root.dataset.mode = 'drawing';
    pen = [];
    penStart = e.timeStamp;
    penMove(e);
    canvas.setPointerCapture(e.pointerId);
  }

  function penMove(e: PointerEvent) {
    const events = e.getCoalescedEvents?.() ?? [];
    for (const p of events.length ? events : [e]) {
      const at = place(p.clientX, p.clientY, LIFT);
      if (at) pen.push([at[0], at[1], Math.max(0, (p.timeStamp - penStart) / 1000)]);
    }
    pen.sort((a, b) => a[2] - b[2]);
    if (pen.length > 1) {
      copyInto(resample(pen), shown);
      drawn = Infinity;
      solidIsStale = true;
    }
    wake();
  }

  function penUp(e?: PointerEvent) {
    const end = pen[pen.length - 1];
    if (end)
      pen.push([
        end[0],
        end[1],
        Math.max(end[2], ((e?.timeStamp ?? performance.now()) - penStart) / 1000),
      ]);
    const result = fromPen(pen);
    if (!result) {
      facts.textContent = say.yoursTooShort;
      mode = 'ready';
      root.dataset.mode = 'ready';
      drawn = 0;
      wake();
      return;
    }
    mine = piece(result.centred);
    openShowsMine = step === 'open';
    current = mine;
    from = result.drawn;
    copyInto(result.drawn, shown);
    morph = calm.matches ? 1 : 0;
    solidIsStale = beforeIsStale = true;
    drawn = Infinity;
    look();
    describe();
  }

  const copyInto = (a: Gesture, b: Gesture) => {
    b.x.set(a.x);
    b.y.set(a.y);
    b.t.set(a.t);
    b.second = a.second;
  };

  function describe() {
    if (!mine) return;
    const g = mine.now;
    const count = crossings(g).length;
    const rest = longestPause(g, 0.2);
    facts.textContent = [
      say.yoursTook.replace('{time}', duration(g).toFixed(1)),
      count === 0
        ? say.yoursNoCrossing
        : count === 1
          ? say.yoursOneCrossing
          : say.yoursCrossings.replace('{count}', String(count)),
      rest
        ? say.yoursPause.replace('{time}', (g.t[rest.to] - g.t[rest.from]).toFixed(1))
        : say.yoursNoPause,
    ].join(' ');
  }

  // ----------------------------------------------------------------- editing
  /** The paper position under a pixel, at a given depth. */
  function place(clientX: number, clientY: number, z: number) {
    if (!cam) return null;
    const r = canvas.getBoundingClientRect();
    return onPlane(cam, ray(cam, clientX - r.left, clientY - r.top, width, height), z);
  }

  /** The instant nearest to a pixel, or -1. */
  function pick(clientX: number, clientY: number, coarse: boolean) {
    const r = canvas.getBoundingClientRect();
    const [x, y] = [clientX - r.left, clientY - r.top];
    let best = -1;
    let score = Infinity;
    for (let i = 0; i < SAMPLES; i++) {
      const w = screen[i * 3 + 2];
      const reach = ((cam!.focal * height) / 2 / w) * band.half[i] + (coarse ? 14 : 5);
      const d = Math.hypot(screen[i * 3] - x, screen[i * 3 + 1] - y);
      if (d > reach) continue;
      const s = w + (d / reach) * 0.25;
      if (s < score) {
        score = s;
        best = i;
      }
    }
    return best;
  }

  const inRest = (i: number) => current.rest && i >= current.rest.from && i <= current.rest.to;

  function grabPlace(index: number, clientX: number, clientY: number, radius: number) {
    const at = pointAt(current.now, index);
    const hit = place(clientX, clientY, at[2]);
    if (!hit) return;
    drag = {
      kind: 'place',
      index,
      radius,
      base: copyGesture(current.now),
      at,
      grab: [hit[0] - at[0], hit[1] - at[1]],
    };
    glowAt = current.now.t[index];
    glowReach = radius * 0.6;
    glowing = true;
  }

  function grabRest(clientX: number, clientY: number) {
    const span = current.rest!;
    const base = copyGesture(current.now);
    const p = pointAt(base, span.to);
    const a = project(cam!, p, width, height);
    const b = project(cam!, [p[0], p[1], p[2] - base.second * 0.25], width, height);
    drag = {
      kind: 'rest',
      base,
      span,
      seconds: base.t[span.to] - base.t[span.from],
      x: clientX,
      y: clientY,
      along: [(a[0] - b[0]) * 4, (a[1] - b[1]) * 4],
    };
    glowing = true;
  }

  function movePlace(d: Extract<Drag, { kind: 'place' }>, x: number, y: number) {
    const dx = clamp(x, -1.7, 1.9) - d.at[0];
    const dy = clamp(y, -1.5, 1.6) - d.at[1];
    moveInstant(d.base, current.now, d.index, dx, dy, d.radius);
    changed();
  }

  function setRest(base: Gesture, span: Span, seconds: number) {
    const s = clamp(seconds, 0, LONGEST_REST);
    stretchPause(base, current.now, span, s);
    changed();
  }

  function changed() {
    morph = 1;
    from = null;
    solidIsStale = true;
    syncText();
    wake();
  }

  /** How far around a visit the hand may reach without touching the other. */
  function visitRadius() {
    const { t } = current.now;
    const { first, second } = current.visit!;
    return Math.min(0.62, (t[second] - t[first]) * 0.92);
  }

  function reset() {
    if (current === mine) {
      if (differs(mine)) mine.now = copyGesture(mine.original);
      else {
        mine = null;
        openShowsMine = false;
        facts.textContent = say.yours;
        show(eight);
        if (step === 'yours') {
          if (fine.matches) ready(true);
        }
        syncText();
        return;
      }
    } else current.now = copyGesture(current.original);
    from = copyGesture(shown);
    morph = calm.matches ? 1 : 0;
    solidIsStale = true;
    syncText();
    wake();
  }

  // -------------------------------------------------------------------- text
  function syncText() {
    const p = current;
    const moved = { first: false, second: false };
    if (p.visit) {
      for (const k of ['first', 'second'] as const) {
        const i = p.visit[k];
        moved[k] = Math.hypot(p.now.x[i] - p.original.x[i], p.now.y[i] - p.original.y[i]) > 0.004;
        const state = visits[k].querySelector<HTMLElement>('[data-state]')!;
        const text = moved[k] ? say.visitMoved : say.visitStill;
        if (state.textContent !== text) state.textContent = text;
        visits[k].classList.toggle('moved', moved[k]);
      }
    }
    if (p.rest) {
      const s = p.now.t[p.rest.to] - p.now.t[p.rest.from];
      const text = s.toFixed(1);
      if (waitSeconds.textContent !== text) waitSeconds.textContent = text;
      wait.setAttribute('aria-valuenow', text);
      wait.setAttribute('aria-valuetext', `${text} ${say.secondsLong}`);
    }
    const isEdited = edited();
    resetButton.hidden = mode !== 'look' || (!isEdited && current !== mine);
    saveButton.hidden = !mine;
    for (const b of drawButtons) {
      b.textContent = mode !== 'look' ? say.cancel : mine ? say.drawAgain : say.draw;
      b.hidden = mode !== 'look' && invited;
    }
    root.classList.toggle('edited', isEdited);
  }

  // ------------------------------------------------------------------- frame
  function wake() {
    if (running || !seen) return;
    running = true;
    last = performance.now();
    requestAnimationFrame(frame);
  }

  function frame(now: number) {
    const gap = now - last;
    const dt = Math.min(0.05, Math.max(0.001, gap / 1000));
    last = now;
    // If frames keep arriving late, draw fewer pixels.
    slow = gap > 30 && gap < 250 ? slow + 1 : Math.max(0, slow - 0.5);
    if (slow > 24 && detail > 0.5) {
      detail *= 0.75;
      slow = 0;
    }
    let busy = false;

    const b = base();
    const introduction = now < introEnds;
    const facing = introduction || mode !== 'look';
    const wanted: Stop = facing ? { ...b, ...FRONT } : b;
    let yaw = wanted.yaw;
    let pitch = wanted.pitch;
    if (!facing) {
      yaw = clamp(wanted.yaw + offset.yaw, -88, 88);
      // Straight on means straight on: the tilt goes with the turn.
      pitch = clamp(wanted.pitch * ramp(0, 24, Math.abs(yaw)) + offset.pitch, 0, 74);
    }
    const length = duration(shown);
    // Long gestures come closer, so step back to keep them in the picture.
    const depth = LIFT + length * shown.second;
    const back = facing ? 0 : Math.max(0, depth - 2.5);
    // The view holds still while a hand is on the gesture.
    if (!drag || drag.kind === 'turn') {
      const [x, y, z] = wanted.target;
      view = {
        yaw,
        pitch,
        height: wanted.height + (narrow.matches ? 0 : back * 0.62),
        x: wanted.x,
        y: wanted.y,
        target: [x, y, z + back * 0.5],
      };
      if (narrow.matches && !facing) view = contain(view);
    }
    const rate = drag?.kind === 'turn' ? 26 : turningIn ? 3.1 : 7;
    const go = (s: Spring, to: number, r = rate) => {
      if (calm.matches) {
        if (Math.abs(s.x - to) > 1e-5) busy = true;
        s.x = to;
        s.v = 0;
      } else if (s.step(to, dt, r)) busy = true;
    };
    go(pose.yaw, yaw);
    go(pose.pitch, pitch);
    go(pose.height, view.height);
    go(pose.x, view.x);
    go(pose.y, view.y);
    go(pose.tz, view.target[2]);
    const apart = facing ? 0 : (apartByHand ?? wanted.apart);
    go(pose.apart, apart, 6);
    go(pose.strings, facing ? 0 : apartByHand === null ? wanted.strings : apartByHand * 0.55, 6);
    const settled = morph >= 1;
    go(pose.sight, step === 'crossing' && !facing && settled ? 0.9 : 0, 8);
    go(pose.before, mode === 'look' && settled && edited() ? 1 : 0, 9);
    go(pose.rest, current.rest ? 1 : 0, 8);
    go(pose.glow, glowing ? 1 : 0, 14);
    if (turningIn && !introduction && !busy) turningIn = false;
    if (introduction) busy = true;

    // The line is laid down, or taken back up, along its own time.
    const hidden = mode === 'ready' || (mode === 'look' && blank());
    const end = duration(shown);
    if (mode !== 'drawing') {
      const speed = (introduction ? end / 1.05 : end / 0.42) * dt;
      if (calm.matches) drawn = hidden ? 0 : Infinity;
      else if (hidden && drawn > 0) {
        drawn = Math.max(0, Math.min(drawn, end) - speed);
        busy = true;
      } else if (!hidden && drawn < end) {
        drawn += speed;
        busy = true;
        if (drawn >= end) drawn = Infinity;
      }
    } else if (now - penStart > LONGEST_DRAWING * 1000) penUp();
    else busy = true;

    if (morph < 1) {
      morph = Math.min(1, morph + dt / 0.85);
      const k = morph * morph * morph * (morph * (morph * 6 - 15) + 10);
      if (from) blend(from, current.now, k, shown);
      if (morph >= 1) from = null;
      solidIsStale = busy = true;
    } else if (solidIsStale && mode !== 'drawing') copyInto(current.now, shown);
    if (solidIsStale) rebuild();
    if (beforeIsStale) rebuildBefore();

    draw();
    marks();

    if (busy && seen) requestAnimationFrame(frame);
    else running = false;
  }

  function draw() {
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    [width, height] = [w, h];
    // Fine edges on ordinary screens, within what a small GPU can fill.
    const density = Math.min(2, Math.max(devicePixelRatio || 1, Math.sqrt(6e6 / (w * h)))) * detail;
    const [pw, ph] = [Math.round(w * density), Math.round(h * density)];
    if (painter && (canvas.width !== pw || canvas.height !== ph)) {
      canvas.width = pw;
      canvas.height = ph;
    }
    cam = camera(
      {
        yaw: pose.yaw.x,
        pitch: pose.pitch.x,
        height: pose.height.x,
        x: pose.x.x,
        y: pose.y.x,
        target: [0, 0, pose.tz.x],
      },
      w / h,
    );
    const end = duration(shown);
    let change: [number, number] = [end + 9, end + 9];
    if (current.rest) change = [shown.t[current.rest.from], shown.t[current.rest.to]];
    else if (current.visit) {
      const m = Math.round((current.visit.first + current.visit.second) / 2);
      change = [shown.t[m], shown.t[m]];
    }
    const picture: Picture = {
      camera: cam,
      palette,
      room: ROOM,
      length: end,
      second: shown.second,
      drawn: drawn > 0 ? Math.min(drawn, end + 1) : -1,
      apart: pose.apart.x,
      strings: pose.strings.x,
      sight: pose.sight.x,
      rest: [change[0], change[1], pose.rest.x],
      focus: [glowAt, glowReach, pose.glow.x],
      before: pose.before.x,
      dark: document.documentElement.dataset.theme === 'dark',
    };
    if (painter) painter.draw(picture);
    else plain.innerHTML = paintSVG(picture, shown, band, w, h, 6, extras);
    for (let i = 0; i < SAMPLES; i++) {
      screen.set(project(cam, pointAt(shown, i), w, h), i * 3);
    }
  }

  function marks() {
    const free = mode === 'look' && morph > 0.9 && now0();
    const at = (el: HTMLElement, i: number) => {
      el.style.transform = `translate(${screen[i * 3].toFixed(1)}px, ${screen[i * 3 + 1].toFixed(1)}px)`;
    };
    const showVisits = Boolean(free && current.visit && (step === 'crossing' || current === mine));
    for (const k of ['first', 'second'] as const) {
      visits[k].classList.toggle('on', showVisits);
      if (current.visit) at(visits[k], current.visit[k]);
    }
    if (current.visit) {
      const { first, second } = current.visit;
      const gap = Math.hypot(
        screen[first * 3] - screen[second * 3],
        screen[first * 3 + 1] - screen[second * 3 + 1],
      );
      root.classList.toggle('together', gap < 74);
    }
    const showRest = Boolean(free && current.rest && (step === 'pause' || current === mine));
    wait.classList.toggle('on', showRest);
    if (current.rest) {
      const { from: a, to: b } = current.rest;
      at(wait, b);
      // Point the arrows along the pause.
      const angle = Math.atan2(
        screen[b * 3 + 1] - screen[a * 3 + 1],
        screen[b * 3] - screen[a * 3],
      );
      const flat = Math.hypot(screen[b * 3 + 1] - screen[a * 3 + 1], screen[b * 3] - screen[a * 3]);
      wait.style.setProperty('--angle', flat > 6 ? `${angle}rad` : '0rad');
    }
    const [nx, ny] = project(cam!, [0, -1.36, 0], width, height);
    const inside = clamp(nx, 118, width - 118);
    unchanged.style.transform = `translate(${inside.toFixed(1)}px, ${ny.toFixed(1)}px)`;
    unchanged.classList.toggle('on', Boolean(showRest && step === 'pause' && edited()));
    const facing = Math.round(Math.abs(pose.yaw.x));
    if (document.activeElement !== turn || drag) turn.value = String(facing);
    turn.style.setProperty('--at', String(facing / 90));
    apartButton.setAttribute('aria-pressed', String((apartByHand ?? stopFor(step).apart) > 0.5));
    apartButton.textContent = (apartByHand ?? stopFor(step).apart) > 0.5 ? say.whole : say.apart;
  }
  const now0 = () => performance.now() >= introEnds;

  // ------------------------------------------------------------------- hands
  const interrupt = () => {
    introEnds = 0;
    turningIn = false;
    drawn = mode === 'look' ? Infinity : drawn;
    root.classList.add('touched');
  };

  canvas.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    if (mode === 'ready') {
      e.preventDefault();
      penDown(e);
      return;
    }
    if (mode !== 'look') return;
    interrupt();
    const i = morph >= 1 && e.pointerType === 'mouse' ? pick(e.clientX, e.clientY, false) : -1;
    if (i >= 0 && inRest(i)) grabRest(e.clientX, e.clientY);
    else if (i >= 0)
      grabPlace(i, e.clientX, e.clientY, clamp(duration(current.now) * 0.17, 0.2, 0.62));
    else
      drag = {
        kind: 'turn',
        x: e.clientX,
        y: e.clientY,
        yaw: pose.yaw.x,
        pitch: pose.pitch.x,
        moved: false,
      };
    canvas.setPointerCapture(e.pointerId);
    canvas.classList.add('held');
    wake();
  });

  canvas.addEventListener('pointermove', (e) => {
    if (mode === 'drawing') return penMove(e);
    if (drag) return dragTo(e.clientX, e.clientY);
    if (mode !== 'look' || e.pointerType !== 'mouse' || !cam) return;
    const i = morph >= 1 ? pick(e.clientX, e.clientY, false) : -1;
    canvas.classList.toggle('over', i >= 0);
    glowing = i >= 0;
    if (i >= 0) {
      const rest = inRest(i) ? current.rest! : null;
      glowAt = rest ? (shown.t[rest.from] + shown.t[rest.to]) / 2 : shown.t[i];
      glowReach = rest
        ? (shown.t[rest.to] - shown.t[rest.from]) * 0.7
        : clamp(duration(shown) * 0.1, 0.12, 0.4);
    }
    wake();
  });

  function dragTo(x: number, y: number) {
    const d = drag!;
    if (d.kind === 'turn') {
      const b = base();
      const yaw = clamp(d.yaw - (x - d.x) * 0.26, -88, 88);
      const pitch = clamp(d.pitch + (y - d.y) * 0.2, 0, 74);
      offset.yaw = yaw - b.yaw;
      offset.pitch = pitch - b.pitch * ramp(0, 24, Math.abs(yaw));
    } else if (d.kind === 'place') {
      const hit = place(x, y, d.at[2]);
      if (hit) movePlace(d, hit[0] - d.grab[0], hit[1] - d.grab[1]);
    } else {
      const [ax, ay] = d.along;
      const l = ax * ax + ay * ay;
      if (l > 400) setRest(d.base, d.span, d.seconds + ((x - d.x) * ax + (y - d.y) * ay) / l);
    }
    wake();
  }

  function release() {
    canvas.classList.remove('held');
    if (drag?.kind === 'turn') {
      // The paper is a place you can come back to.
      const b = base();
      const yaw = b.yaw + offset.yaw;
      if (Math.abs(yaw) < 9 && pose.pitch.x < 12) {
        offset.yaw = -b.yaw;
        offset.pitch = 0;
      }
    }
    drag = null;
    glowing = false;
    wake();
  }

  for (const type of ['pointerup', 'pointercancel'] as const) {
    canvas.addEventListener(type, (e) => (mode === 'drawing' ? penUp(e) : release()));
  }
  canvas.addEventListener('pointerleave', () => {
    if (drag) return;
    glowing = false;
    canvas.classList.remove('over');
    wake();
  });

  canvas.addEventListener('keydown', (e) => {
    const by = { ArrowLeft: [6, 0], ArrowRight: [-6, 0], ArrowUp: [0, 5], ArrowDown: [0, -5] }[
      e.key
    ];
    if (e.key === 'Escape' && mode !== 'look') return leaveDrawing();
    if (!by && e.key !== 'Home') return;
    e.preventDefault();
    interrupt();
    const b = base();
    if (!by) {
      offset.yaw = -b.yaw;
      offset.pitch = 0;
    } else {
      offset.yaw = clamp(b.yaw + offset.yaw + by[0], -88, 88) - b.yaw;
      offset.pitch = clamp(b.pitch + offset.pitch + by[1], 0, 74) - b.pitch;
    }
    wake();
  });

  turn.addEventListener('input', () => {
    interrupt();
    offset.yaw = Number(turn.value) - base().yaw;
    offset.pitch = 0;
    wake();
  });

  apartButton.addEventListener('click', () => {
    interrupt();
    apartByHand = (apartByHand ?? stopFor(step).apart) > 0.5 ? 0 : 1;
    wake();
  });

  resetButton.addEventListener('click', () => {
    interrupt();
    reset();
  });

  function leaveDrawing() {
    look();
    if (step === 'open' && openShowsMine) show(mine!);
  }

  for (const b of drawButtons) {
    b.addEventListener('click', () => {
      interrupt();
      if (mode !== 'look') leaveDrawing();
      else {
        ready();
        canvas.focus({ preventScroll: true });
      }
    });
  }

  saveButton.addEventListener('click', () => {
    if (!mine) return;
    const b = makeBand(SAMPLES);
    frameBand(mine.now, b);
    const url = URL.createObjectURL(new Blob([toSTL(mine.now, b, 26)], { type: 'model/stl' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'gesture.stl';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  // The two visits and the pause are real controls, so they work by key too.
  const held = (el: HTMLElement, down: (e: PointerEvent) => void) => {
    el.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      el.focus({ preventScroll: true });
      interrupt();
      down(e);
      el.setPointerCapture(e.pointerId);
      el.classList.add('held');
      wake();
    });
    el.addEventListener('pointermove', (e) => drag && dragTo(e.clientX, e.clientY));
    for (const type of ['pointerup', 'pointercancel'] as const) {
      el.addEventListener(type, () => {
        el.classList.remove('held');
        release();
      });
    }
  };
  for (const k of ['first', 'second'] as const) {
    held(visits[k], (e) => grabPlace(current.visit![k], e.clientX, e.clientY, visitRadius()));
    visits[k].addEventListener('keydown', (e) => {
      const by = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[
        e.key
      ];
      if (!by) return;
      e.preventDefault();
      interrupt();
      const i = current.visit![k];
      const at = pointAt(current.now, i);
      movePlace(
        {
          kind: 'place',
          index: i,
          radius: visitRadius(),
          base: copyGesture(current.now),
          at,
          grab: [0, 0],
        },
        at[0] + by[0] * 0.08,
        at[1] + by[1] * 0.08,
      );
    });
  }
  held(wait, (e) => grabRest(e.clientX, e.clientY));
  wait.addEventListener('keydown', (e) => {
    const { from: a, to: b } = current.rest!;
    const now = current.now.t[b] - current.now.t[a];
    const to = {
      ArrowLeft: now + 0.1,
      ArrowUp: now + 0.1,
      ArrowRight: now - 0.1,
      ArrowDown: now - 0.1,
      PageUp: now + 0.5,
      PageDown: now - 0.5,
      Home: 0,
      End: LONGEST_REST,
    }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    interrupt();
    setRest(copyGesture(current.now), current.rest!, to);
  });

  // ------------------------------------------------------------------- setup
  addEventListener(
    'scroll',
    () => {
      if (scrollY > 60) introEnds = 0;
      wake();
    },
    { passive: true },
  );
  new ResizeObserver(fit).observe(stage);
  document.fonts?.ready.then(fit);
  narrow.addEventListener('change', fit);
  calm.addEventListener('change', wake);
  new MutationObserver(() => {
    palette = readPalette();
    wake();
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  new IntersectionObserver(([entry]) => {
    seen = entry.isIntersecting;
    if (seen) wake();
  }).observe(root);
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    painter = null;
    root.dataset.plain = '';
    wake();
  });
  canvas.addEventListener('webglcontextrestored', () => {
    setUp();
    solidIsStale = beforeIsStale = true;
    wake();
  });

  // First the drawing. Then, once, it turns to show what it is.
  if (calm.matches || scrollY > 40) drawn = Infinity;
  else {
    introEnds = performance.now() + 1500;
    turningIn = true;
  }
  syncText();
  fit();
}
