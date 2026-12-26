// The visitor's own keys, on their own string, in their own hand. All I get is the taps. From
// those comes the length of the string, and from the length what a shorter one should do, which
// they can then check. My key can stand in for theirs, but then I am only agreeing with myself.

import { Ledger, Pencil } from './pencil';
import { Swing, Taps, onTap } from './swing';
import { wallOn } from './plain';

const CARD = 8.56; // a bank card, the one ruler most people carry
const SIDE = 6.8,
  ACROSS = 5.4; // where the cards are drawn, and how wide
const GUESS = 24,
  LONGEST = 115,
  ROOM = 25; // centimetres: my first guess, the most a hand can hold up, and the most the wall can show
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const clock = () => performance.now() / 1000;

export async function start(root: HTMLElement, base: string) {
  const get = <T extends HTMLElement>(q: string) => root.querySelector<T>(q)!;
  const room = get('[data-room]'),
    cue = get('[data-cue]'),
    pad = get('[data-tap]');
  const button = Object.fromEntries(
    ['card', 'trips', 'flip', 'over', 'swap'].map((name) => [name, get(`[data-${name}]`)]),
  );
  const say = JSON.parse(root.querySelector('[data-say]')!.textContent!) as Record<string, string>;
  const pencil = new Pencil(),
    on = await wallOn(root.querySelector('canvas')!, base, () => {
      layout();
      go();
    });

  let key: Swing | null = null; // mine, when they borrow it
  let shadow = new Swing(GUESS, 0, clock()),
    taps = new Taps(LONGEST),
    ledger: Ledger;
  let stage: 'listen' | 'expect' | 'known' = 'listen';
  let heard = 0,
    said = 0,
    told = 0,
    zoom = 1; // the length I hear, the one I predicted, the one on the wall, and how much it is scaled down
  let box: [number, number, number, number],
    request = 0,
    last = 0,
    shown = false,
    moving = !calm.matches,
    W = 0;

  const scale = (length: number) => Math.min(1, ROOM / length);
  function layout() {
    W = root.clientWidth;
    const wide = W >= 860,
      top = room.offsetTop,
      H = root.clientHeight,
      high = room.offsetHeight;
    const cm = Math.min(high / 47, W / (wide ? 72 : 41)),
      at: [number, number] = [W * (wide ? 0.29 : 0.38), top + 14.6 * cm],
      edge = (room.offsetWidth - at[0]) / cm,
      low = (top + high - at[1]) / cm;
    on.wall.set({
      width: W,
      height: H,
      nail: at,
      cm,
      sun: [1.74, 1.24, 0.66],
      leaves: wide ? [edge - 29, -20, 32, 32] : [edge - 24, -21.5, 28, 28],
      edges: wide
        ? [
            [-1, 0, -edge + 0.8],
            [0.36, -0.93, -low - 1.5],
            [1, 0, -90],
          ]
        : [
            [-0.09, 0.996, -12.4],
            [0.1, -0.995, -low + 1.2],
            [1, 0, -90],
          ],
      bars: [
        [1, 0, wide ? -15.5 : -300],
        [1, 0, 300],
      ],
    });
    box = [-15, -2, 40, 35];
    pencil.lay(box, Math.min(26, cm * Math.min(devicePixelRatio, 2)));
  }

  // On the wall: the middle, and the string measured in bank cards
  function clean() {
    pencil.clear();
    pencil.line(
      [
        [0, 1],
        [0.03, 18],
        [0, 31.5],
      ],
      { width: 0.09, dark: 0.5, speed: 300 },
    );
    ledger = new Ledger(pencil, 13.2, -0.2, 2.2);
  }
  function cards(length: number) {
    const k = zoom,
      x = SIDE,
      w = ACROSS * k,
      h = CARD * k;
    for (let y = 0; y < length * k - 0.3; y += h) {
      const low = Math.min(y + h, length * k),
        whole = low === y + h,
        r = 0.35 * k;
      pencil.line(
        [
          [x, low - (whole ? r : 0)],
          [x, y + r],
          [x + r, y + 0.06],
          [x + w - r, y + 0.06],
          [x + w, y + r],
          [x + w, low - (whole ? r : 0)],
        ],
        { speed: 160, wobble: 0.02 },
      );
      if (whole)
        pencil.line(
          [
            [x, low - r],
            [x + r, low - 0.06],
            [x + w - r, low - 0.06],
            [x + w, low - r],
          ],
          { speed: 160, wobble: 0.02 },
        );
    }
    pencil.line(
      [
        [x - 1.6, length * k],
        [x + w + 1.2, length * k],
      ],
      { width: 0.17 },
    );
  }
  function put(length: number, more = '') {
    ledger.put(`${Math.round(length)} cm${more}`);
    told = length;
  }

  function tell(text: string) {
    const n = (v: number) => String(Math.round(v)),
      full = text
        .replace('{cm}', n(told))
        .replace('{said}', n(said))
        .replace('{cards}', String(Math.round((told / CARD) * 2) / 2));
    if (cue.textContent !== full) cue.textContent = full;
  }
  function show(...names: string[]) {
    for (const [name, b] of Object.entries(button)) b.hidden = !names.includes(name);
    button.card.textContent = heard < 2 * CARD ? say.longer : key ? say.shorterMine : say.shorter;
    button.swap.textContent = key ? say.giveBack : say.borrow;
  }

  function tap(time: number) {
    if (!moving) {
      moving = true;
      shadow = new Swing(shadow.length, 0, clock());
      go();
    }
    if (!taps.add(time, key?.way)) return;
    const a = shadow.angle,
      mark = (r: number): [number, number] => [Math.sin(a) * r, Math.cos(a) * r],
      far = shadow.length * zoom + 4.8;
    pencil.line([mark(far), mark(far + 1.7)], { now: true, width: 0.17, speed: 90 });
    const { fit, count } = taps,
      steady = !!fit && fit.give < Math.max(1.5, fit.length * 0.06);
    if (fit) {
      heard = fit.length;
      shadow.follow(fit.length, fit.pass, taps.way);
    }
    if (stage === 'known') return;
    if (count >= 8 && steady) return know();
    if (fit && stage === 'listen' && (count === 3 || count === 5) && Math.abs(heard - told) > 1.5)
      put(heard);
    tell(
      !fit
        ? stage === 'expect'
          ? say.expect
          : key
            ? say.readyMine
            : say.ready
        : count > 8
          ? say.uneven
          : say.hearing,
    );
  }
  /** Enough taps to put a number on it. */
  function know() {
    if (stage === 'expect') {
      const agreed = Math.abs(heard - said) < Math.max(2, 2 * taps.fit!.give);
      if (Math.round(heard) !== Math.round(said)) put(heard);
      else told = heard;
      if (agreed) ledger.tick();
      tell(key ? say.drawn : agreed ? say.agree : say.differ);
      show('card', 'over', 'swap');
    } else {
      zoom = scale(heard);
      if (Math.abs(heard - told) > 0.6 || !told) put(heard);
      cards(heard);
      tell(key ? say.heardMine : say.heard);
      show('card', 'over', ...(key ? [] : ['flip']), ...(!key && heard > 45 ? ['trips'] : []));
    }
    stage = 'known';
  }
  /** One card shorter, or longer if there is not much string left. Say what that should do before anybody tries it. */
  function predict() {
    const step = heard < 2 * CARD ? CARD : -CARD,
      from = heard;
    said = from + step;
    stage = 'expect';
    clean();
    zoom = scale(Math.max(from, said));
    put(from);
    cards(Math.max(from, said));
    const k = zoom,
      y0 = Math.min(from, said) * k,
      y1 = Math.max(from, said) * k;
    if (step < 0)
      for (let i = 0; i < 4; i++)
        pencil.line(
          [
            [SIDE + ((0.2 + i) * ACROSS * k) / 4.4, y1 - 0.4],
            [SIDE + ((1.2 + i) * ACROSS * k) / 4.4, y0 + 0.4],
          ],
          { width: 0.1 },
        );
    put(said, '?');
    shadow.follow(said, shadow.pass, shadow.way);
    if (key) key.follow(key.length + step, key.pass, key.way);
    taps = new Taps(2 * said); // slower than that would be one tap per round trip
    tell(key ? say.expectMine : say.expect);
    show('over', 'swap');
    pad.focus({ preventScroll: true });
  }
  function restart(borrow = !!key) {
    key = borrow ? new Swing(19.5 + Math.random() * 3, 0.6, clock()) : null;
    shadow = new Swing(borrow ? 12.5 : GUESS, 2.4, clock());
    taps = new Taps(borrow ? 60 : LONGEST);
    stage = 'listen';
    heard = told = 0;
    zoom = 1;
    clean();
    ledger.put('? cm');
    tell(borrow ? say.readyMine : say.ready);
    show('swap');
  }

  function paint(now: number) {
    if (pencil.tick(Math.min(0.05, now - last))) on.wall.pencil(pencil.canvas, box);
    const target = scale(shadow.length);
    if (stage === 'listen') zoom += (target - zoom) * (1 - Math.exp(-(now - last) * 5));
    last = now;
    on.wall.draw({
      time: calm.matches ? 9 : now,
      key: key && { angle: key.angle, length: key.length, turn: 0.2 * Math.sin(now * 1.3) },
      shadow: { angle: shadow.angle, length: shadow.length, soft: key ? 0.12 : 0.27, dark: 1 },
      hand: key ? 0 : zoom,
    });
  }
  function frame(ms: number) {
    request = 0;
    const now = ms / 1000;
    if (moving) {
      shadow.to(now);
      key?.to(now);
    }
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
    if (!taps.count && stage === 'listen') tell(key ? say.readyMine : say.ready);
    go();
  });
  button.card.addEventListener('click', () => {
    predict();
    go();
  });
  button.over.addEventListener('click', () => {
    restart();
    go();
    pad.focus({ preventScroll: true });
  });
  button.swap.addEventListener('click', () => {
    restart(!key);
    go();
  });
  button.flip.addEventListener('click', () => {
    shadow.flip();
    go();
  });
  button.trips.addEventListener('click', () => {
    taps.every = 2;
    taps.hear();
    const fit = taps.fit!;
    heard = fit.length;
    told = 0;
    stage = 'listen';
    shadow.follow(fit.length, fit.pass);
    clean();
    zoom = scale(heard);
    know();
    go();
  });
  const sizes = new ResizeObserver(() => {
    layout();
    go();
  });
  sizes.observe(root);
  sizes.observe(room);
  new IntersectionObserver(([e]) => {
    shown = e.isIntersecting;
    go();
  }).observe(root);
  document.addEventListener('visibilitychange', go);
  layout();
  restart(false);
  if (!moving) {
    shadow = new Swing(GUESS, 0.9, clock());
    pencil.tick(60);
  }
  paint(clock());
  root.dataset.ready = '';
}
