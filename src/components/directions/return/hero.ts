// The opening. The key keeps real time for its string. My shadow has the wrong string, so it
// keeps the wrong time, until somebody taps along with the key.

import { Ledger, Pencil } from './pencil';
import { Swing, Taps, onTap } from './swing';
import { wallOn } from './plain';

// Centimetres from the nail: the knot, which is all I measured, the middle of the key's weight, and its tip
const FIRST = 16.8,
  KEY = 25,
  REACH = 34.6;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const clock = () => performance.now() / 1000;

export async function start(root: HTMLElement, base: string) {
  const get = <T extends HTMLElement>(q: string) => root.querySelector<T>(q)!;
  const words = get('[data-words]'),
    foot = get('[data-foot]'),
    cue = get('[data-cue]'),
    pad = get('[data-tap]'),
    again = get('[data-again]'),
    next = get('[data-next]');
  const say = JSON.parse(root.querySelector('[data-say]')!.textContent!) as Record<string, string>;
  const pencil = new Pencil(),
    on = await wallOn(root.querySelector('canvas')!, base, () => {
      layout();
      go();
    });

  let key = new Swing(KEY, 0, clock()),
    shadow = new Swing(FIRST, 2.4, clock());
  let taps = new Taps(REACH - 2),
    told = FIRST,
    ledger: Ledger,
    settled = false;
  let box: [number, number, number, number],
    ruler = -12.5,
    request = 0,
    last = 0,
    shown = true,
    moving = !calm.matches;

  function layout() {
    const W = root.clientWidth,
      H = root.clientHeight,
      wide = W >= 860,
      top = wide ? 0 : words.offsetTop + words.offsetHeight,
      low = wide ? H : foot.offsetTop;
    const gap = Math.max(42, W * 0.08),
      cm = wide ? H / 39.4 : Math.min((low - top - gap) / 37, W / 28);
    const nail: [number, number] = wide ? [W * 0.715, 2.5 * cm] : [W * 0.57, top + gap];
    const lean = Math.min(0.12, (gap - 8 - 1.5 * cm) / nail[0]); // on a phone the sun comes in under the words
    on.wall.set({
      width: W,
      height: H,
      nail,
      cm,
      edges: wide
        ? [
            [1, 0, (words.offsetLeft + words.offsetWidth - nail[0]) / cm + 1],
            [0.45, -0.89, -34],
            [1, 0, -90],
          ]
        : [
            [-lean, 1, -1.5],
            [0.1, -0.995, -(low - nail[1]) / cm - 0.4],
            [1, 0, -90],
          ],
      bars: [
        [1, 0, wide ? 13.5 : 10.6],
        [1, 0, 300],
      ],
    });
    ruler = Math.max(wide ? -13 : -12, -nail[0] / cm + 1.2);
    box = [ruler - 1.4, -1.5, 13 - ruler, 39];
    pencil.lay(box, Math.min(30, cm * Math.min(devicePixelRatio, 2)));
  }

  // On the wall: the middle, how long I think the string is, and every guess I have had to cross out
  function measure(length: number) {
    pencil.line([
      [ruler - 0.6, length],
      [ruler + 0.7, length],
    ]);
    ledger.put(`${Math.round(length)} cm`);
    told = length;
  }
  function open() {
    pencil.clear();
    pencil.line(
      [
        [0, 1.2],
        [0.03, 18],
        [0, REACH + 1.4],
      ],
      { width: 0.08, dark: 0.55, speed: 300 },
    );
    pencil.line(
      [
        [ruler, 0],
        [ruler + 0.04, FIRST / 2],
        [ruler, FIRST],
      ],
      { speed: 120 },
    );
    pencil.line([
      [ruler - 0.6, 0],
      [ruler + 0.7, 0],
    ]);
    ledger = new Ledger(pencil, ruler + 1.1, 0.5, 2.1);
    measure(FIRST);
  }
  function correct(length: number, give: number) {
    if (Math.abs(length - told) < Math.max(0.8, give * 0.7) || ledger.rows > 4) return;
    if (length > told)
      pencil.line([
        [ruler, told],
        [ruler + 0.03, (told + length) / 2],
        [ruler, length],
      ]);
    measure(length);
  }
  function tell(text: string) {
    const full = text
      .replace('{cm}', String(Math.round(told)))
      .replace('{give}', String(Math.max(1, Math.round(taps.fit?.give ?? 1))));
    if (cue.textContent !== full) cue.textContent = full;
  }

  function tap(time: number) {
    if (!moving) return swing();
    if (!taps.add(time, key.way)) return;
    const a = shadow.angle,
      mark = (r: number): [number, number] => [Math.sin(a) * r, Math.cos(a) * r];
    pencil.line([mark(REACH - 0.6), mark(REACH + 1.3)], { now: true, width: 0.15, speed: 90 }); // where I thought the key was
    const { fit, count } = taps;
    if (fit) {
      shadow.follow(fit.length, fit.pass, taps.way);
      if (count === 3 || count === 5 || count >= 8) correct(fit.length, fit.give);
    }
    settled = count >= 8 && !!fit && fit.give < 2.5;
    tell(settled ? say.settled : !fit ? say.more : fit.give > 4 ? say.steady : say.better);
    if (settled) again.hidden = next.hidden = false;
  }
  function restart() {
    taps = new Taps(REACH - 2);
    settled = false;
    shadow = new Swing(FIRST, key.way > 0 ? 2.6 : -0.6, clock());
    open();
    tell(say.cue);
    again.hidden = next.hidden = true;
    pad.focus({ preventScroll: true });
  }
  function swing() {
    moving = true;
    key = new Swing(KEY, 0, clock());
    shadow = new Swing(FIRST, 2.4, clock());
    tell(say.cue);
    go();
  }

  function paint(now: number) {
    if (pencil.tick(Math.min(0.05, now - last))) on.wall.pencil(pencil.canvas, box);
    last = now;
    on.wall.draw({
      time: calm.matches ? 3 : now,
      key: { angle: key.angle, length: key.length, turn: moving ? 0.2 * Math.sin(now * 1.3) : 0 },
      shadow: { angle: shadow.angle, length: shadow.length, soft: 0.1, dark: 1 },
    });
  }
  function frame(ms: number) {
    request = 0;
    const now = ms / 1000;
    if (moving) {
      key.to(now);
      shadow.to(now);
    }
    if (settled && now - taps.last > 9) {
      settled = false;
      tell(say.drift);
    } // no string is ever measured perfectly
    paint(now);
    if (moving || pencil.busy) go();
  }
  function go() {
    if (!request && shown && !document.hidden) request = requestAnimationFrame(frame);
  }

  onTap(root, pad, tap, () => {
    if (!taps.count) return;
    taps.undo();
    pencil.undo();
    if (!taps.count) tell(say.cue);
    go();
  });
  again.addEventListener('click', restart);
  const sizes = new ResizeObserver(() => {
    layout();
    go();
  });
  sizes.observe(root);
  sizes.observe(words);
  new IntersectionObserver(([e]) => {
    shown = e.isIntersecting;
    go();
  }).observe(root);
  document.addEventListener('visibilitychange', go);
  layout();
  open();
  if (!moving) {
    shadow = new Swing(FIRST, 0.9, clock());
    tell(say.begin);
    pencil.tick(60);
  }
  paint(clock());
  root.dataset.ready = '';
  go();
}
