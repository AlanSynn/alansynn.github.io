// Twelve evenings under one board. Pull its flat part longer or shorter, and every Mo comes as far as it would by then.
import { clamp, mix } from '../stage/math';
import type { Hello } from '../stage/take';
import { giant, print, rabbit } from '../meeting/paper';
import { calm, save } from '../meeting/perform';
import { BORI, ROD } from '../table/bori';
import { cutfile } from '../table/cut';
import { REST, SPEED, finish } from '../table/line';
import { pages } from '../table/sheet';
import { squeeze } from '../table/short';
import { approach, board, needs, run, type Outcome } from './alone';
import { lasts, lift, type Cam } from './board';
import { SEED, evenings, type Evening } from './evening';
import { FIRST, NOTCH } from './film';
import { shared } from './shared';

const root = document.querySelector<HTMLElement>('[data-twelve]')!;
const plan = document.querySelector<HTMLElement>('[data-plan]')!;
const film = document.querySelector<HTMLElement>('[data-film]')!;
const get = <T extends Element = HTMLElement>(name: string, from: Element = root) =>
  from.querySelector<T>(`[data-${name}]`)!;
const words: Record<string, string> = JSON.parse(get('say', film).textContent!);
const labels: Record<string, string> = JSON.parse(get('labels', plan).textContent!);
const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (all, key) => String(values[key] ?? all));
/** The longest wait that can be pulled, and pixels for each unit of the clearing in the small pictures. */
const MOST = 5,
  SCALE = 74;

interface Tile {
  n: number;
  mood: Evening;
  /** How long this Mo needs, where it is until then, and how it goes with the whisker. */
  need: number | null;
  way: [number, number][];
  wire: Outcome | null;
  ready: boolean;
  at: [number, number];
  button: HTMLElement;
  mo: SVGGElement;
  name: HTMLElement;
  state: HTMLElement;
}
// The two of them in card, as on the paper toy, and a cart.
const wheel = (x: number) =>
  `<circle cx="${x}" cy="33" r="6.5" fill="#d9a544"/><circle cx="${x}" cy="33" r="3.6" fill="#3a2c14"/>`;
const defs = `<svg width="0" height="0" aria-hidden="true" style="position:absolute"><g id="twin-mo">${giant.svg}</g><g id="twin-wood">${rabbit(BORI, 0.33).svg}<path d="M-25 17H27V22H-25Z" fill="#e2bd8a"/><path d="M-22 22H24V32H-22Z" fill="#cfa36c"/><path d="M-29 21H12V32H-29Z" fill="#2f59dd"/><path d="M-29 21H12" stroke="#ff682e" stroke-width="3"/>${wheel(-16)}${wheel(18)}</g></svg>`;
root.insertAdjacentHTML('afterbegin', defs);
const moods = evenings(SEED);
let count = 2;
const tiles: Tile[] = Array.from({ length: 12 }, () => {
  const li = document.createElement('li');
  li.innerHTML = `<button type="button"><svg viewBox="0 0 150 96" aria-hidden="true"><path class="ground" d="M0 78Q75 70 150 77V96H0Z"/><circle class="light" cx="77" cy="46" r="13"/><g data-mo><use href="#twin-mo"/></g><use href="#twin-wood" x="109" y="50"/><path class="wire" d="M81 80C66 84 62 66 72 50" fill="none" stroke="#e7b957" stroke-width="2" stroke-linecap="round"/><circle class="wire" cx="72" cy="49" r="2.6" fill="#e7b957"/></svg><span data-n></span><b data-state></b></button>`;
  get('tiles').append(li);
  return {
    n: count++,
    mood: moods.next().value,
    need: null,
    way: [],
    wire: null,
    ready: false,
    at: [0.4, 0],
    button: get('n', li).parentElement!,
    mo: get<SVGGElement>('mo', li),
    name: get('n', li),
    state: get('state', li),
  };
});
const [cut, art, end, box] = [
  get('cut'),
  get<SVGSVGElement>('art'),
  get('end'),
  get<HTMLInputElement>('with'),
];

/** The evening under the pointer. Its dot over the board gets bigger. */
let hot: Tile | null = null;
let near = false;
let request = 0;
let last = 0;
let flat = shared.hello.wait; // as long as the flat part is drawn now
let line: Cam = board(shared.hello, 0, shared.nose);
let path = shared.hello.path;
let job = 0;

const wired = () => shared.feeler !== null;
const goal = () => (wired() ? NOTCH : shared.hello.wait);
const met = (t: Tile) =>
  wired() ? t.wire?.what === 'met' : t.need !== null && t.need <= shared.hello.wait;

/** Works out one evening after the other, and lets the page breathe in between. */
function work(all: boolean) {
  const mine = ++job;
  const { hello, feeler, nose } = shared;
  const todo = [...tiles];
  if (all) for (const t of tiles) t.ready = false;
  const next = () => {
    if (mine !== job) return;
    const t = todo.shift();
    if (!t) return tell();
    if (!t.ready) {
      t.need = needs(hello, t.mood, nose);
      t.way = approach(hello, t.mood, nose);
      t.ready = true;
    }
    t.wire = feeler === null ? null : run(hello, t.mood, feeler, nose);
    go();
    setTimeout(next);
  };
  next();
}
function tell() {
  const n = tiles.filter(met).length;
  const text = fill(words.count, { n });
  if (get('count').textContent !== text) get('count').textContent = text;
}

// ---- the board, drawn at the size it has on the page
const place = () => {
  const [w, h] = [cut.clientWidth, cut.clientHeight];
  const { stop } = shared.hello;
  const all = Math.max(lasts(line) + MOST + 0.3, 6.6);
  const pace = (w - 8) / all;
  // A paw that goes up high needs a high board.
  const high = Math.max(44, ...line.up) + 14;
  return { w, h, stop, pace, low: h - 44, k: (h - 44 - 40) / high };
};
function draw() {
  const { w, h, stop, pace, low, k } = place();
  const x = (t: number) => 4 + t * pace;
  const T = lasts(line) + flat;
  const up = (t: number) => lift(line, t <= stop ? t : Math.max(stop, t - flat));
  const y = (t: number) => low - (up(t) + 14) * k;
  const along = (by: number) =>
    Array.from({ length: 200 }, (_, i) => {
      const t = (i / 199) * T;
      return `${x(t).toFixed(1)} ${(y(t) + by).toFixed(1)}`;
    }).join('L');
  const shape = (by: number, colour: string) =>
    `<path d="M${x(0).toFixed(1)} ${low}L${along(by)}L${x(T).toFixed(1)} ${low}Z" fill="${colour}"/>`;
  let ticks = '';
  for (let i = 1; i < T * 10; i++) ticks += `M${x(i / 10).toFixed(1)} ${low}v${i % 10 ? -5 : -12}`;
  const [a, b] = [x(stop), x(stop + flat)];
  const edge = y(stop + flat / 2);
  // Where each evening would have needed the flat part to end.
  const dots = wired()
    ? ''
    : tiles
        .filter((t) => t.ready && t.need !== null && t.need <= MOST)
        .map(
          (t) =>
            `<circle cx="${x(stop + t.need!).toFixed(1)}" cy="13" r="${t === hot ? 10 : 6}" fill="${met(t) ? '#2f7d55' : '#f3ecdc'}" stroke="#2f7d55" stroke-width="2"/>`,
        )
        .join('');
  const size = fill(wired() ? words.size_wire : words.size, {
    s: goal().toFixed(1),
    cm: ((goal() * SPEED) / 10).toFixed(0),
  });
  const half = size.length * 4.7;
  const middle = clamp((a + b) / 2, half, w - half);
  art.setAttribute('viewBox', `0 0 ${w} ${h}`);
  art.innerHTML =
    shape(0, '#ff682e') +
    shape(8, '#2148c7') +
    `<path d="${ticks}" stroke="#ffffffb0" stroke-width="1.5" fill="none"/>` +
    dots +
    (wired()
      ? `<path d="M${b.toFixed(1)} ${edge + 30}C${b + 44} ${edge + 64} ${b + 60} ${edge + 8} ${b + 26} 18" fill="none" stroke="#b98a2b" stroke-width="4" stroke-linecap="round"/><circle cx="${b.toFixed(1)}" cy="${edge + 30}" r="8" fill="#e7b957" stroke="#7d5a14" stroke-width="2"/><circle cx="${(b + 25).toFixed(1)}" cy="17" r="7" fill="#e7b957" stroke="#7d5a14" stroke-width="2"/>`
      : `<path d="M${b.toFixed(1)} 2V${low}" stroke="#1c1a14" stroke-width="2"/>`) +
    `<path d="M${a.toFixed(1)} ${low + 6}v12M${b.toFixed(1)} ${low + 6}v12M${a.toFixed(1)} ${low + 12}H${b.toFixed(1)}" stroke="#1c1a14" stroke-width="2" fill="none"/>` +
    `<text x="${middle.toFixed(1)}" y="${low + 38}" text-anchor="middle" font-family="Hanken Grotesk, sans-serif" font-size="18" font-weight="650" fill="#1c1a14">${size}</text>`;
  end.style.transform = `translate(${b.toFixed(1)}px, ${(edge + low) / 2 + 6}px)`;
  end.setAttribute('aria-valuenow', shared.hello.wait.toFixed(1));
  end.setAttribute(
    'aria-valuetext',
    size + '. ' + fill(words.count, { n: tiles.filter(met).length }),
  );
}
function stage(seconds: number) {
  let busy = false;
  const { wait } = shared.hello;
  for (const t of tiles) {
    const ok = met(t);
    const when = wired() ? (t.wire?.waited ?? 0) : wait;
    const to: [number, number] = ok
      ? [0, 0]
      : (t.way[Math.min(t.way.length - 1, Math.round(when * 30))] ?? [0.4, 0]);
    const k = calm.matches ? 1 : 1 - Math.exp(-seconds * 15);
    t.at = [mix(t.at[0], to[0], k), mix(t.at[1], to[1], k)];
    const [x, y] = t.at;
    if (Math.hypot(x - to[0], y - to[1]) > 0.002) busy = true;
    t.mo.setAttribute(
      'transform',
      `translate(${(41 - x * SCALE).toFixed(1)} ${(47 - y * SCALE).toFixed(1)}) rotate(${(-14 * x).toFixed(1)} -30 0)`,
    );
    t.button.toggleAttribute('data-met', ok);
    t.button.toggleAttribute('data-wait', !t.ready);
    const state = !t.ready
      ? ''
      : ok
        ? wired()
          ? fill(words.waited, { s: when.toFixed(1) })
          : words.touched
        : t.need === null
          ? words.never
          : wired()
            ? words.too_early
            : fill(words.short, { s: (t.need - wait).toFixed(1) });
    if (t.state.textContent !== state) t.state.textContent = state;
    const name = fill(words.evening, { n: t.n });
    if (t.name.textContent !== name) t.name.textContent = name;
  }
  return busy;
}
const tick = (now: number) => {
  request = 0;
  const seconds = last ? Math.min((now - last) / 1000, 0.05) : 1 / 60;
  last = now;
  flat = calm.matches ? goal() : mix(flat, goal(), 1 - Math.exp(-seconds * 22));
  if (Math.abs(flat - goal()) < 0.003) flat = goal();
  draw();
  const busy = stage(seconds) || flat !== goal();
  if (busy && near) request = requestAnimationFrame(tick);
  else last = 0;
};
const go = () => (request ||= requestAnimationFrame(tick));

// ---- pulling
const pull = (wait: number) => {
  shared.put({ hello: { ...shared.hello, wait: clamp(wait, 0, MOST) } });
  tell();
};
let grip: number | null = null;
const at = (e: PointerEvent) => {
  const { stop, pace } = place();
  return (e.clientX - cut.getBoundingClientRect().left - 4) / pace - stop;
};
cut.addEventListener('pointerdown', (e) => {
  if (e.button || wired()) return;
  const onEnd = end.contains(e.target as Node);
  if (!onEnd && e.pointerType === 'touch') return;
  cut.setPointerCapture(e.pointerId);
  grip = onEnd ? shared.hello.wait - at(e) : 0;
  pull(at(e) + grip);
});
cut.addEventListener('pointermove', (e) => grip !== null && pull(at(e) + grip));
for (const type of ['pointerup', 'pointercancel']) cut.addEventListener(type, () => (grip = null));
end.addEventListener('keydown', (e) => {
  const by = { ArrowRight: 0.1, ArrowUp: 0.1, ArrowLeft: -0.1, ArrowDown: -0.1 }[e.key];
  if (!by) return;
  e.preventDefault();
  pull(shared.hello.wait + by);
});
box.addEventListener('change', () => shared.put({ feeler: box.checked ? FIRST : null }));
get('more').addEventListener('click', () => {
  for (const t of tiles) {
    t.mood = moods.next().value;
    t.n = count++;
    t.way = [];
  }
  work(true);
});
for (const t of tiles) {
  t.button.addEventListener('click', () => {
    film.scrollIntoView({ behavior: calm.matches ? 'instant' : 'smooth' });
    shared.visit?.(t.mood, t.n);
  });
  for (const [type, on] of Object.entries({
    pointerenter: t,
    focus: t,
    pointerleave: null,
    blur: null,
  }))
    // prettier-ignore
    t.button.addEventListener(type, () => {
      hot = on;
      go();
    });
}

// ---- the drawings
/** The hello as heights of a board, one for every millimetre, the way the workbench cuts it. */
function heights({ wait, ...hello }: Hello) {
  const cam = board({ ...hello, wait }, wait, shared.nose);
  const n = Math.round(lasts(cam) * SPEED);
  const up = Array.from({ length: n }, (_, i) => REST + lift(cam, i / SPEED));
  const top = up[up.length - 1];
  // The paw stays with Mo for a moment, and comes down again.
  for (let i = 0; i < 60; i++) up.push(top);
  for (let i = 0; i < 80; i++)
    up.push(REST + (top - REST) * (0.5 + 0.5 * Math.cos((i / 79) * Math.PI)));
  return finish(up);
}
const kept = () => {
  const own = heights(shared.hello);
  return {
    name: words.rabbit,
    body: BORI,
    wheels: ROD,
    cut: squeeze(own, own.length),
    say: labels,
  };
};
let sheets = 0;
const show = () => {
  clearTimeout(sheets);
  sheets = window.setTimeout(() => {
    const { cut, ...rest } = kept();
    const all = pages({ ...rest, cut });
    // The parts, the hello itself, and how it goes together.
    get('sheets', plan).innerHTML = all[0] + all[all.length - 2] + all[all.length - 1];
    get('plan-size', plan).textContent = fill(' ' + words.plan_size, {
      cm: (cut.long / 10).toFixed(0),
      flat: ((shared.hello.wait * SPEED) / 10).toFixed(0),
    });
  }, 250);
};
get('print', plan).addEventListener('click', () => print(pages(kept())));
get('save', plan).addEventListener('click', () => {
  const { name, say, body, wheels, cut } = kept();
  save(words.file + '.svg', cutfile(name, say, body, wheels, cut));
});

// ---- the clearing above and the evenings below share one board and one whisker
let feeler = shared.feeler;
shared.heard.push(() => {
  box.checked = wired();
  root.toggleAttribute('data-with-wire', wired());
  const fresh = shared.hello.path !== path;
  if (fresh) {
    path = shared.hello.path;
    line = board(shared.hello, 0, shared.nose);
  }
  if (near && (fresh || feeler !== shared.feeler)) work(fresh);
  if (!near && fresh) for (const t of tiles) t.ready = false;
  feeler = shared.feeler;
  tell();
  if (near) go();
  if (seen) show();
});
let seen = false;
new IntersectionObserver(
  ([entry]) => {
    near = entry.isIntersecting;
    if (!near) return;
    root.dataset.live = '';
    work(false);
    go();
  },
  { rootMargin: '200px' },
).observe(root);
new IntersectionObserver(
  ([entry]) => {
    if (entry.isIntersecting && !seen) {
      seen = true;
      show();
    }
  },
  { rootMargin: '400px' },
).observe(plan);
new ResizeObserver(() => near && go()).observe(cut);
