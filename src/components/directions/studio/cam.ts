// One cam on a cutting mat. All lengths are in millimetres, on screen and on paper.
//
// The pencil rests on the edge of the cam. It is lifted by contact and comes down
// by free fall at 9.81 m/s2, so a cliff in the outline becomes a drop. Friction,
// bending and the weight of the card are left out.

import { cams, radius } from './parts';
import { cutfile, sheet } from './sheet';

const N = 180,
  BASE = 24,
  LEAST = 19,
  MOST = 46,
  HUB = 17;
const PENCIL = 76,
  ELBOW = [-13, -(BASE + PENCIL) - 8],
  REACH = 66;
const SPREAD = 24; // degrees of edge that come along with a pull
// Where the edge climbs at more than about 50 degrees to the pencil's travel it pushes sideways harder
// than it lifts. A rule of thumb for hand-made cams. Whether a pencil sticks depends on card and friction.
const STEEP = Math.tan((50 * Math.PI) / 180);
const TURN = 3.4,
  calm = matchMedia('(prefers-reduced-motion: reduce)');
const wrap = (d: number) => ((((d + 180) % 360) + 360) % 360) - 180;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export function cam(root: HTMLElement) {
  const get = <T extends Element>(q: string) => root.querySelector<T>(q)!;
  const svg = get<SVGSVGElement>('[data-mat]'),
    turns = [...root.querySelectorAll('[data-turns]')],
    grip = get<SVGElement>('[data-grip]');
  const edges = [...root.querySelectorAll('[data-edge]')],
    steep = get('[data-steep]'),
    tab = get('[data-tab]'),
    pull = get('[data-pull]');
  const pencil = get('[data-pencil]'),
    arm = get('[data-arm]'),
    trace = get('[data-trace]');
  const note = get<HTMLElement>('[data-lift]'),
    play = get<HTMLButtonElement>('[data-spin]');
  const say = JSON.parse(get('[data-say]').textContent!) as Record<string, string>;

  let edge = new Float32Array(N).fill(BASE),
    scale = 3.6,
    left = 0;
  let turned = 0,
    turning = !calm.matches,
    height = BASE,
    speed = 0,
    handle = 142,
    touched = false;
  let past: number[] = [],
    seen = false,
    over = false,
    busy = 0,
    request = 0,
    last = 0;
  let morph: { from: Float32Array; to: Float32Array; t: number } | null = null;
  let drag:
    | { kind: 'turn'; at: number }
    | {
        kind: 'edge';
        from: Float32Array;
        near: Float32Array;
        to: Float32Array;
        ease: number;
        last: [number, number];
      }
    | null = null;

  const point = (deg: number, r: number) => [
    r * Math.cos((deg * Math.PI) / 180),
    -r * Math.sin((deg * Math.PI) / 180),
  ];
  const outline = () =>
    'M' +
    Array.from(edge, (r, i) =>
      point((i * 360) / N, r)
        .map((v) => v.toFixed(2))
        .join(' '),
    ).join('L') +
    'Z';

  function layout() {
    const W = svg.clientWidth,
      H = svg.clientHeight,
      wide = W >= 900;
    scale = wide ? Math.min(H / 232, W / 370) : Math.min(H / 236, W / 122);
    left = wide ? (W * 0.6) / scale : 52;
    svg.setAttribute('viewBox', `${-left} ${-(H / scale - 54)} ${W / scale} ${H / scale}`);
  }
  function shape() {
    // the outline changed
    const d = outline();
    edges.forEach((p) => p.setAttribute('d', d));
    let red = '',
      least = MOST,
      most = 0;
    for (let i = 0; i < N; i++) {
      const next = edge[(i + 1) % N],
        rise = (next - edge[i]) / ((2 * Math.PI) / N) / edge[i];
      least = Math.min(least, edge[i]);
      most = Math.max(most, edge[i]);
      if (rise > STEEP)
        red += `M${point((i * 360) / N, edge[i]).join(' ')}L${point(((i + 1) * 360) / N, next).join(' ')}`;
    }
    steep.setAttribute('d', red);
    note.textContent = red
      ? say.steep
      : most - least < 0.8
        ? say.flat
        : say.lift.replace('{mm}', String(Math.round(most - least)));
    root.classList.toggle('stuck', red !== '');
  }
  function paint() {
    turns.forEach((g) => g.setAttribute('transform', `rotate(${turned.toFixed(2)})`));
    const [x, y] = point(handle, radius(edge, handle));
    tab.setAttribute('transform', `translate(${x} ${y}) rotate(${-handle})`);
    const [px, py] = point(handle - turned, radius(edge, handle) + 13);
    pull.setAttribute('transform', `translate(${px} ${py + 2})`);
    pencil.setAttribute('transform', `translate(0 ${-height})`);
    const tilt = Math.atan2(ELBOW[1] + height + PENCIL, -ELBOW[0]);
    arm.setAttribute(
      'transform',
      `translate(${ELBOW[0]} ${ELBOW[1]}) rotate(${(-tilt * 180) / Math.PI})`,
    );
    trace.setAttribute(
      'd',
      past.length > 1
        ? 'M' + past.map((v, i) => `${ELBOW[0] + REACH + 18 + i * 0.7} ${v.toFixed(1)}`).join('L')
        : '',
    );
    return ELBOW[1] - REACH * Math.sin(tilt);
  }
  function settle(dt: number) {
    // contact lifts, gravity returns
    for (let n = 0; n < 4; n++) {
      const under = radius(edge, 90 + turned);
      if (height > under + 0.001) {
        speed += (9810 * dt) / 4;
        height -= (speed * dt) / 4;
      }
      if (height <= under) {
        height = under;
        speed = 0;
      }
    }
  }
  function tick(now: number) {
    request = 0;
    const dt = Math.min(now - last, 60) / 1000;
    last = now;
    if (morph) {
      morph.t = Math.min(1, morph.t + dt / 0.5);
      const k = morph.t * morph.t * (3 - 2 * morph.t);
      edge = morph.from.map((v, i) => v + (morph!.to[i] - v) * k);
      if (morph.t === 1) morph = null;
      shape();
    }
    const spinning = turning && !drag && !over;
    if (spinning) turned = (turned + (360 / TURN) * dt) % 360;
    settle(dt);
    const y = paint();
    if (spinning || drag) {
      past.unshift(y);
      past.length = Math.min(past.length, 260);
    }
    if (spinning || morph || speed || drag) go();
  }
  function go() {
    if (request || !seen || document.hidden) return;
    if (performance.now() - last > 100) last = performance.now();
    request = requestAnimationFrame(tick);
  }

  /** Pull the edge at `deg` out to `want`. Its neighbours follow, less and less. */
  function bend(d: Extract<typeof drag, { kind: 'edge' }>, deg: number, want: number) {
    const [a, w] = d.last,
      steps = Math.max(1, Math.ceil(Math.abs(wrap(deg - a)) / 2));
    for (let s = 1; s <= steps; s++) {
      const at = a + (wrap(deg - a) * s) / steps,
        r = clamp(w + ((want - w) * s) / steps, LEAST, MOST);
      for (let i = 0; i < N; i++) {
        const near = Math.exp(-((wrap((i * 360) / N - at) / SPREAD) ** 2));
        if (near > d.near[i] - 0.05) {
          d.near[i] = Math.max(near, d.near[i]);
          d.to[i] = r;
        } // a hand is never quite steady
        edge[i] = d.from[i] + (d.to[i] - d.from[i]) * d.near[i];
      }
    }
    d.last = [deg, want];
    handle = deg;
  }
  const start = (deg: number): Extract<typeof drag, { kind: 'edge' }> => ({
    kind: 'edge',
    from: edge.slice(),
    near: new Float32Array(N),
    to: edge.slice(),
    ease: 0,
    last: [deg, radius(edge, deg)],
  });

  const locate = (e: PointerEvent) => {
    const r = svg.getBoundingClientRect(),
      view = svg.viewBox.baseVal;
    const x = view.x + (e.clientX - r.left) / scale,
      y = view.y + (e.clientY - r.top) / scale;
    return { far: Math.hypot(x, y), deg: (Math.atan2(-y, x) * 180) / Math.PI };
  };
  // Chromium still cancels a vertical drag on a shape inside an SVG, whatever its touch-action says.
  grip.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
  grip.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    const { far, deg } = locate(e);
    grip.setPointerCapture(e.pointerId);
    morph = null;
    past.length = Math.min(past.length, 1);
    if (far < HUB) drag = { kind: 'turn', at: deg };
    else {
      const d = start(deg + turned);
      d.ease = d.last[1] - far;
      if (Math.abs(d.ease) > 12) d.ease = 0;
      drag = d;
      if (!touched) {
        touched = true;
        root.classList.add('touched');
      }
    }
    root.querySelectorAll<HTMLInputElement>('input[name=cam]').forEach((r) => {
      if (drag?.kind === 'edge') r.checked = false;
    });
    go();
  });
  grip.addEventListener('pointermove', (e) => {
    const { far, deg } = locate(e);
    if (!drag) {
      // the cam waits for a mouse at its edge, but not just after a cut, when there is something to watch
      const near = e.pointerType === 'mouse' && Math.abs(far - radius(edge, deg + turned)) < 7,
        stop = near && performance.now() > busy;
      grip.style.cursor = far < HUB || near ? 'grab' : 'default';
      if (stop !== over) {
        over = stop;
        go();
      }
      return;
    }
    if (drag.kind === 'turn') {
      turned = (((turned - wrap(deg - drag.at)) % 360) + 360) % 360;
      drag.at = deg;
    } else {
      bend(drag, deg + turned, clamp(far + drag.ease, LEAST, MOST));
      shape();
    }
    go();
  });
  const drop = () => {
    if (drag?.kind === 'edge') {
      // take the last of the wobble out of the cut
      for (let n = 0; n < 3; n++)
        edge = edge.map((v, i) => (edge[(i + N - 1) % N] + 2 * v + edge[(i + 1) % N]) / 4);
      shape();
    }
    drag = null;
    over = false;
    busy = performance.now() + 1000 * TURN;
    go();
  };
  grip.addEventListener('pointerup', drop);
  grip.addEventListener('pointercancel', drop);
  grip.addEventListener('pointerleave', () => {
    if (!drag && over) {
      over = false;
      go();
    }
  });

  const spin = (on: boolean) => {
    turning = on;
    play.textContent = on ? say.pause : say.play;
    go();
  };
  play.addEventListener('click', () => spin(!turning));
  svg.addEventListener('keydown', (e) => {
    const side = ({ ArrowRight: 6, ArrowLeft: -6 } as Record<string, number>)[e.key],
      out = ({ ArrowUp: 1.5, ArrowDown: -1.5 } as Record<string, number>)[e.key];
    if (e.key === ' ') {
      e.preventDefault();
      spin(!turning);
      return;
    }
    if (!side && !out) return;
    e.preventDefault();
    if (turning) spin(false);
    if (side) turned = (turned + side + 360) % 360;
    else {
      root.classList.add('touched');
      bend(start(90 + turned), 90 + turned, clamp(radius(edge, 90 + turned) + out!, LEAST, MOST));
      shape();
    }
    speed ||= 0.001;
    go();
  });
  root.querySelectorAll<HTMLInputElement>('input[name=cam]').forEach((r) =>
    r.addEventListener('change', () => {
      const source = cams[r.value as keyof typeof cams];
      const to = new Float32Array(N).map((_, i) =>
        source ? (radius(source, (i * 360) / N) * 45) / Math.max(...source) : BASE,
      );
      if (source) root.classList.add('touched');
      if (calm.matches) {
        edge = to;
        shape();
        speed = 0.001;
      } else morph = { from: edge.slice(), to, t: 0 };
      go();
    }),
  );

  const open = (type: string, text: string) => URL.createObjectURL(new Blob([text], { type }));
  get('[data-print]').addEventListener('click', () => {
    window.open(open('text/html', sheet(outline(), say)), '_blank');
  });
  get('[data-save]').addEventListener('click', () => {
    const a = document.createElement('a');
    a.href = open('image/svg+xml', cutfile(outline(), say));
    a.download = 'cam-and-arm.svg';
    a.click();
  });

  new ResizeObserver(() => {
    layout();
    paint();
  }).observe(svg);
  new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    go();
  }).observe(svg);
  document.addEventListener('visibilitychange', go);
  play.textContent = turning ? say.pause : say.play;
  layout();
  shape();
  paint();
  root.dataset.ready = '';
}
