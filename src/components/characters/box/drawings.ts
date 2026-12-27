// The two discs laid flat, with Bori and Mo on them. They hang on the same crank as the box above.
import { path } from '../table/flat';
import { giant, print, rabbit } from '../meeting/paper';
import { calm, save } from '../meeting/perform';
import { ROLLER, TURNS, outline, radius } from './cams';
import { crank } from './crank';
import { cutfile, pages } from './sheet';

const TURN = Math.PI * 2;
const n = (v: number) => v.toFixed(2);
/** Where the two of them stand above the discs, and how far out the wait is measured. */
const HIGH = -64,
  RULE = 52;

export function drawings(root: HTMLElement) {
  const get = <T extends Element>(name: string) => root.querySelector<T>(`[data-${name}]`)!;
  const words = JSON.parse(get('draw-say').textContent!) as Record<string, string>;
  const [discs, wait, bori, mo, one, two, hands] = [
    'discs',
    'wait',
    'bori',
    'mo',
    'one',
    'two',
    'hands',
  ].map((name) => get<SVGGElement>(name));
  const [turner, end, size] = [
    get<HTMLElement>('turn'),
    get<HTMLElement>('stop'),
    get<HTMLElement>('long'),
  ];
  const svg = discs.ownerSVGElement!;
  bori.innerHTML = `<g transform="scale(-1 1)">${rabbit().svg}</g>`;
  mo.innerHTML = `<g transform="scale(-1 1)">${giant.svg}</g>`;
  const fill = (text: string) =>
    text
      .replaceAll('{seconds}', crank.round.seconds.toFixed(1))
      .replaceAll('{degrees}', crank.round.degrees.toFixed(0));

  /** The reading place is on the right here, so that the way from Bori to Mo runs across the page. */
  const spot = (share: number, r: number) =>
    [r * Math.cos(share * TURN), r * Math.sin(share * TURN)] as const;
  const draw = () => {
    const { pair, round } = crank;
    const own = (edge: Float32Array) => path(outline(edge).map(([x, y]) => [y, x]));
    const steps = Array.from(
      { length: 49 },
      (_, i) => round.from + ((round.to - round.from) * i) / 48,
    );
    const run = (r: (share: number) => number, list = steps) =>
      list.map((share) => spot(share, r(share)).map(n).join(' ')).join('L');
    const leaf = `M${run((s) => radius(pair.mo, s) - 1.2)}L${run(() => 4, [...steps].reverse())}Z`;
    discs.innerHTML =
      `<path class="mo" d="${own(pair.mo)}"/><path class="leaf" d="${leaf}"/>` +
      `<path class="bori" d="${own(pair.bori)}"/>` +
      `<path class="pale" d="M${run((s) => radius(pair.bori, s) - 2.6)}"/>` +
      `<path class="key" d="M3.05 0A3.05 3.05 0 1 0 2.4 1.9V-1.9A3.05 3.05 0 0 0 1 -2.9"/>`;
    const [from, to] = [round.from, round.to].map((share) =>
      [radius(pair.mo, share) + 2, RULE + 3].map((r) => spot(share, r).map(n).join(' ')).join('L'),
    );
    wait.innerHTML = round.degrees > 1 ? `<path d="M${from}M${to}M${run(() => RULE)}"/>` : '';
    size.textContent = fill(words.size);
    end.setAttribute('aria-valuenow', round.seconds.toFixed(1));
    end.setAttribute('aria-valuetext', fill(words.size));
    last = NaN;
  };
  let last = NaN;
  const place = () => {
    if (last === crank.turned) return;
    last = crank.turned;
    const { share, pair, round } = crank;
    const turned = `rotate(${n(-share * 360)})`;
    discs.setAttribute('transform', turned);
    wait.setAttribute('transform', turned);
    const [a, b] = [radius(pair.bori, share) + ROLLER, radius(pair.mo, share) + ROLLER];
    one.setAttribute('transform', `translate(${n(a)} 0)`);
    two.setAttribute('transform', `translate(${n(b)} 0)`);
    bori.setAttribute('transform', `translate(${n(a + ROLLER - 25.4)} ${HIGH})`);
    mo.setAttribute('transform', `translate(${n(b - ROLLER + giant.reach)} ${HIGH})`);
    hands.setAttribute('transform', `rotate(${n(((crank.turned / TURN) * 360) % 360)})`);
    // The handle is not part of the drawing, so that a finger can find it at any size.
    const [x, y] = spot(round.to - share, RULE + 1);
    const { x: left, y: top, width, height } = svg.viewBox.baseVal;
    end.style.left = `${(((x - left) / width) * 100).toFixed(2)}%`;
    end.style.top = `${(((y - top) / height) * 100).toFixed(2)}%`;
    end.style.rotate = `${((round.to - share) * TURN + TURN / 4).toFixed(3)}rad`;
    turner.setAttribute('aria-valuenow', Math.round(share * 100).toFixed(0));
  };

  // ---- hands
  const angleAt = (e: PointerEvent, [cx, cy]: [number, number]) => {
    const box = svg.getBoundingClientRect(),
      { x, y, width, height } = svg.viewBox.baseVal;
    return Math.atan2(
      ((e.clientY - box.top) / box.height) * height + y - cy,
      ((e.clientX - box.left) / box.width) * width + x - cx,
    );
  };
  const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
  const drag = (
    el: HTMLElement,
    middle: [number, number],
    down: (a: number) => void,
    move: (a: number) => void,
    up: () => void,
  ) => {
    let held = false;
    el.addEventListener('pointerdown', (e) => {
      if (e.button) return;
      el.setPointerCapture(e.pointerId);
      held = true;
      down(angleAt(e, middle));
    });
    el.addEventListener('pointermove', (e) => held && move(angleAt(e, middle)));
    for (const type of ['pointerup', 'pointercancel'])
      el.addEventListener(type, () => {
        if (held) up();
        held = false;
      });
  };
  let was = 0;
  // The discs turn against the crank, and four and a half times slower.
  for (const [el, middle, gear] of [
    [turner, [0, 0], -TURNS],
    [get<HTMLElement>('handle'), [100, 34], 1],
  ] as [HTMLElement, [number, number], number][])
    drag(
      el,
      middle,
      (a) => {
        crank.hold();
        was = a;
      },
      (a) => {
        crank.by(wrap(a - was) * gear);
        was = a;
      },
      () => crank.let(),
    );
  turner.addEventListener('keydown', (e) => {
    const by = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!by) return;
    e.preventDefault();
    crank.course = null;
    crank.motor = by * crank.real;
  });
  for (const type of ['keyup', 'blur']) turner.addEventListener(type, () => (crank.motor = 0));
  let grip = 0;
  drag(
    end,
    [0, 0],
    (a) => {
      crank.stop();
      grip = wrap(a - (crank.round.to - crank.share) * TURN);
    },
    (a) => {
      const now = (crank.round.to - crank.share) * TURN;
      crank.until(crank.round.to + wrap(a - grip - now) / TURN);
    },
    () => {
      // It shows once what this wait does.
      const { meeting } = crank.pair;
      crank.run(crank.angle(Math.max(0, meeting.stop - 0.5)), crank.real * 3.2, () =>
        crank.run(crank.ahead(meeting.end + 1.6), crank.real),
      );
    },
  );
  end.addEventListener('keydown', (e) => {
    const by = { ArrowRight: 0.1, ArrowUp: 0.1, ArrowLeft: -0.1, ArrowDown: -0.1 }[e.key];
    if (!by) return;
    e.preventDefault();
    crank.stop();
    crank.stretch(crank.round.seconds + by);
  });
  get<HTMLButtonElement>('print').addEventListener('click', () =>
    print(pages(crank.pair, crank.round, words)),
  );
  get<HTMLButtonElement>('save').addEventListener('click', () =>
    save(words.drawFile + '.svg', cutfile(crank.pair, crank.round, words)),
  );

  // ---- it only moves while somebody can see it
  let near = false,
    shown = false;
  const tick = (now: number) => {
    if (!near) return;
    requestAnimationFrame(tick);
    crank.step(now);
    place();
  };
  crank.heard.push(draw);
  new IntersectionObserver(
    ([entry]) => {
      const before = near;
      near = entry.isIntersecting;
      if (near && !before) requestAnimationFrame(tick);
      if (entry.intersectionRatio > 0.5 && !shown) {
        shown = true;
        if (!calm.matches && !crank.held && !crank.course)
          crank.run(crank.ahead(crank.pair.meeting.end + 1.2), crank.real);
      }
    },
    { threshold: [0, 0.5] },
  ).observe(svg);
  draw();
  place();
}
