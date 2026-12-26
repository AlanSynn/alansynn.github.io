// The three machines MotionSmith offered Tom, running. Their scores stay under
// tape until the visitor has chosen one.

import { gearAngle, holds, solve } from './parts';

const TURN = 3.4; // seconds for one turn of a crank
const calm = matchMedia('(prefers-reduced-motion: reduce)');

export function choice(root: HTMLElement) {
  const say = JSON.parse(root.querySelector('[data-say]')!.textContent!) as Record<string, string>;
  const get = <T extends Element>(q: string) => root.querySelector<T>(q)!;
  const hands = {
    bars: get('[data-hand=bars]'),
    gears: get('[data-hand=gears]'),
    cam: get('[data-hand=cam]'),
  };
  const joints = [get('[data-a]'), get('[data-b]')],
    crank = get('[data-crank]'),
    coupler = get('[data-coupler]'),
    rocker = get('[data-rocker]');
  const big = get('[data-big]'),
    small = get('[data-small]'),
    disc = get('[data-disc]'),
    rod = get('[data-rod]');
  const result = get<HTMLElement>('[data-result]'),
    first = get<HTMLElement>('[data-first]');
  let t = 0.06,
    seen = false,
    request = 0,
    last = 0;

  function paint() {
    const { a, b, hand } = solve(-t * 2 * Math.PI),
      f = (v: number) => v.toFixed(1);
    crank.setAttribute('x2', f(a[0]));
    crank.setAttribute('y2', f(a[1]));
    coupler.setAttribute('points', [a, b, hand].map((p) => p.map(f).join()).join(' '));
    joints.forEach((j, i) => {
      j.setAttribute('cx', f([a, b][i][0]));
      j.setAttribute('cy', f([a, b][i][1]));
    });
    rocker.setAttribute('x2', f(b[0]));
    rocker.setAttribute('y2', f(b[1]));
    const g = (gearAngle(t) * 180) / Math.PI;
    big.setAttribute('transform', `rotate(${f(g)})`);
    small.setAttribute('transform', `rotate(${f(18 - (g * 24) / 10)})`);
    disc.setAttribute('transform', `rotate(${f(360 * t)})`);
    rod.setAttribute('transform', `translate(0 ${f(holds.cam(t)[1])})`);
    for (const key of ['bars', 'gears', 'cam'] as const) {
      const [x, y] = holds[key](t);
      hands[key].setAttribute('transform', `translate(${f(x)} ${f(y)})`);
    }
  }
  function tick(now: number) {
    request = 0;
    t += Math.min(now - last, 80) / 1000 / TURN;
    last = now;
    paint();
    go();
  }
  const go = () => {
    if (request || !seen || document.hidden || calm.matches) return;
    if (performance.now() - last > 100) last = performance.now();
    request = requestAnimationFrame(tick);
  };
  new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    go();
  }).observe(get('fieldset'));
  document.addEventListener('visibilitychange', go);

  root.querySelectorAll<HTMLInputElement>('input[name=machine]').forEach((r) =>
    r.addEventListener('change', () => {
      root.dataset.picked = r.value;
      root.querySelectorAll('[data-match]').forEach((el) => el.removeAttribute('aria-hidden'));
      first.textContent = say['chose' + r.value[0].toUpperCase() + r.value.slice(1)];
      result.hidden = false;
    }),
  );
  root.dataset.ready = '';
  paint();
}
