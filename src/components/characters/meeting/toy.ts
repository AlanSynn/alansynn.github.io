// The paper toy on the page. Pull the strip, and the two figures do what they will do on the table.
import { plain } from '../stage/take';
import { SPEED } from '../table/line';
import { giant, pages, print, rabbit, strip, together, type Toy } from './paper';
import { calm, save } from './perform';
import { shelf } from './shelf';
import { long, rehearse } from './tape';

export function toy(root: HTMLElement) {
  const get = <T extends Element>(name: string) => root.querySelector<T>(`[data-${name}]`)!;
  const say = JSON.parse(get('toy-say').textContent!) as Record<string, string>;
  const [art, grip] = [get<SVGGElement>('art'), get<HTMLElement>('pull')];
  const svg = art.ownerSVGElement!;
  const first = rehearse(plain(0.6, 0.02, 1.9));
  const own = rabbit();
  let t = 0;
  let goal: number | null = null;
  let last = 0;
  let request = 0;
  let near = false;
  const now = (): Toy => ({
    meeting: shelf.meeting ?? first,
    left: giant,
    right: shelf.guest ?? own,
  });
  let made = now();

  const draw = () => {
    const T = long(made.meeting);
    t = Math.min(Math.max(t, 0), T);
    art.innerHTML = together(made, t);
    grip.setAttribute('aria-valuenow', String(Math.round((t / T) * 100)));
    grip.setAttribute('aria-valuetext', `${t.toFixed(1)} s`);
    const { end, stop } = made.meeting;
    get('size').textContent = say.size
      .replace('{seconds}', (end - stop).toFixed(1))
      .replace('{mm}', ((end - stop) * strip(made).pace).toFixed(0))
      .replace('{cm}', (((end - stop) * SPEED) / 10).toFixed(0));
  };
  const tick = (at: number) => {
    request = 0;
    const seconds = last ? Math.min((at - last) / 1000, 0.05) : 1 / 60;
    last = at;
    if (goal !== null) {
      t = goal > t ? Math.min(goal, t + seconds) : goal;
      if (t === goal) goal = null;
    }
    draw();
    if (goal !== null && near) request = requestAnimationFrame(tick);
    else last = 0;
  };
  const go = () => (request ||= requestAnimationFrame(tick));
  const play = () => {
    t = 0;
    goal = long(made.meeting);
    go();
  };

  let held: { y: number; t: number } | null = null;
  const unit = () => svg.getBoundingClientRect().height / svg.viewBox.baseVal.height;
  grip.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    grip.setPointerCapture(e.pointerId);
    goal = null;
    held = { y: e.clientY, t };
  });
  grip.addEventListener('pointermove', (e) => {
    if (!held) return;
    t = held.t + (e.clientY - held.y) / unit() / strip(made).pace;
    go();
  });
  for (const type of ['pointerup', 'pointercancel'])
    grip.addEventListener(type, () => (held = null));
  grip.addEventListener('keydown', (e) => {
    const by = { ArrowDown: 0.15, ArrowRight: 0.15, ArrowUp: -0.15, ArrowLeft: -0.15 }[e.key];
    if (!by) return;
    e.preventDefault();
    goal = null;
    t += by;
    go();
  });
  get<HTMLButtonElement>('toy-play').addEventListener('click', play);
  get<HTMLButtonElement>('print').addEventListener('click', () => print(pages(made, say)));
  get<HTMLButtonElement>('save').addEventListener('click', () =>
    pages(made, say).forEach((page, i) =>
      save(`${say.file}-${i + 1}.svg`, page.replace('<svg ', '<svg width="190mm" height="259mm" ')),
    ),
  );
  shelf.heard.push(() => {
    made = now();
    if (near) go();
  });
  let shown = false;
  new IntersectionObserver(
    ([entry]) => {
      near = entry.isIntersecting;
      if (!near) return;
      made = now();
      if (!shown && !calm.matches) play();
      else go();
      shown = true;
    },
    { threshold: 0.35 },
  ).observe(root);
  draw();
}
