// Three boards standing on a studio floor. The front one can be taken by the
// edge and turned around. Everything on them is a photograph of the real thing.

const REST = -21; // degrees, so the board's thickness shows
const SLOTS = [
  [0, 0, REST],
  [0.52, -0.52, -31],
  [0.89, -1.06, -38],
]; // sideways, away and angle, in board heights
const SUN = [-0.36, 0.82]; // light from the left, over the viewer's shoulder
const calm = matchMedia('(prefers-reduced-motion: reduce)');

export function boards(root: HTMLElement) {
  const floor = root.querySelector<HTMLElement>('[data-floor]')!;
  const word = root.querySelector<HTMLElement>('[data-word]')!;
  const note = root.querySelector<HTMLElement>('[data-note]')!;
  const turn = root.querySelector<HTMLButtonElement>('[data-turn]')!;
  const say = JSON.parse(root.querySelector('[data-say]')!.textContent!) as Record<string, string>;
  const list = [...floor.querySelectorAll<HTMLElement>('[data-board]')].map((el) => ({
    el,
    name: el.dataset.board!,
    at: [0, 0, 0],
    speed: [0, 0, 0],
  }));
  let front = 0,
    half = 0; // half turns made by the front board
  let held: {
    x: number;
    from: number;
    moved: boolean;
    at: number;
    time: number;
    pace: number;
  } | null = null;
  let request = 0,
    last = 0,
    seen = true,
    eye = [0, 1900];

  const goal = (i: number) => {
    const slot = (i - front + list.length) % list.length,
      H = list[0].el.offsetHeight;
    const [x, z, a] = SLOTS[slot];
    return [
      x * H,
      z * H,
      slot ? a + 360 * Math.round((list[i].at[2] - a) / 360) : REST + 180 * half,
    ];
  };

  function paint() {
    for (const {
      el,
      at: [x, z, a],
    } of list) {
      const t = (a * Math.PI) / 180,
        lit = SUN[0] * Math.sin(t) + SUN[1] * Math.cos(t);
      el.classList.toggle('away', Math.sin(t) * (eye[0] - x) + Math.cos(t) * (eye[1] - z) < 0);
      el.style.transform = `translate3d(${x.toFixed(2)}px,0,${z.toFixed(2)}px) rotateY(${a.toFixed(3)}deg)`;
      el.style.setProperty(
        '--front',
        String(Math.max(0, Math.min(0.5, (0.86 - lit) * 0.42)).toFixed(3)),
      );
      el.style.setProperty(
        '--back',
        String(Math.max(0, Math.min(0.5, (0.86 + lit) * 0.42)).toFixed(3)),
      );
    }
  }

  function tick(now: number) {
    request = 0;
    const dt = Math.min((now - last) / 1000, 0.04);
    last = now;
    let moving = false;
    list.forEach((b, i) => {
      goal(i).forEach((to, k) => {
        if (held && i === front && k === 2) {
          moving = true;
          return;
        }
        for (let n = 0; n < 4; n++) {
          b.speed[k] += (((to - b.at[k]) * 62 - b.speed[k] * 13) * dt) / 4;
          b.at[k] += (b.speed[k] * dt) / 4;
        }
        if (Math.abs(to - b.at[k]) < 0.04 && Math.abs(b.speed[k]) < 0.4) {
          b.at[k] = to;
          b.speed[k] = 0;
        } else moving = true;
      });
    });
    paint();
    if (moving && seen) request = requestAnimationFrame(tick);
  }
  function go() {
    if (calm.matches && !held) {
      list.forEach((b, i) => {
        b.at = goal(i);
        b.speed = [0, 0, 0];
      });
      paint();
      return;
    }
    if (!request) {
      last = performance.now();
      request = requestAnimationFrame(tick);
    }
  }

  function tell() {
    const { name } = list[front],
      turned = Math.abs(half % 2) === 1;
    note.innerHTML = '';
    if (turned) {
      const b = document.createElement('b');
      b.className = 'visually-hidden';
      b.textContent = say[name + 'Answer'] + ' ';
      note.append(b, say[name + 'How']);
    } else note.append(say[name + 'Made']);
    turn.firstElementChild!.textContent = turned ? say.turnBack : say.turn;
    turn.setAttribute('aria-pressed', String(turned));
    root.dataset.side = turned ? 'back' : 'front';
    root.dataset.board = name;
    list.forEach(({ el }, i) => {
      el.style.zIndex = String(-((i - front + list.length) % list.length));
    });
  }
  function select(name: string) {
    const next = list.findIndex((b) => b.name === name);
    if (next === front) return;
    front = next;
    half = 2 * Math.round((list[front].at[2] - REST) / 360);
    word.textContent = say[name];
    if (!calm.matches)
      word.animate(
        [
          { opacity: 0, translate: '0 .22em' },
          { opacity: 1, translate: '0 0' },
        ],
        { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' },
      );
    root.querySelector<HTMLInputElement>(`input[value="${name}"]`)!.checked = true;
    tell();
    go();
  }
  function flip() {
    half += Math.abs(half % 2) === 1 ? -1 : 1;
    tell();
    go();
  }

  turn.addEventListener('click', flip);
  root
    .querySelectorAll<HTMLInputElement>('input[name=board]')
    .forEach((r) => r.addEventListener('change', () => select(r.value)));

  floor.addEventListener('pointerdown', (e) => {
    const board = (e.target as HTMLElement).closest<HTMLElement>('[data-board]');
    if (!board || e.button) return;
    if (board !== list[front].el) {
      select(board.dataset.board!);
      return;
    }
    floor.setPointerCapture(e.pointerId);
    held = {
      x: e.clientX,
      from: list[front].at[2],
      moved: false,
      at: e.clientX,
      time: e.timeStamp,
      pace: 0,
    };
  });
  floor.addEventListener('pointermove', (e) => {
    if (!held) return;
    const by = e.clientX - held.x;
    if (Math.abs(by) > 5) {
      held.moved = true;
      floor.classList.add('held');
    }
    if (!held.moved) return;
    const span = Math.max(1, e.timeStamp - held.time);
    held.pace = held.pace * 0.6 + ((e.clientX - held.at) / span) * 0.4;
    held.at = e.clientX;
    held.time = e.timeStamp;
    list[front].at[2] = held.from + (by * 200) / list[front].el.offsetWidth;
    list[front].speed[2] = 0;
    go();
    paint();
  });
  const drop = (e: PointerEvent) => {
    if (!held) return;
    const { moved, pace, time } = held,
      flick = e.timeStamp - time < 80 ? Math.max(-100, Math.min(100, pace * 90)) : 0;
    held = null;
    floor.classList.remove('held');
    if (e.type === 'pointerup' && !moved) {
      flip();
      return;
    }
    half = Math.round((list[front].at[2] + flick - REST) / 180); // a flick adds a half turn at most
    tell();
    go();
  };
  floor.addEventListener('pointerup', drop);
  floor.addEventListener('pointercancel', drop);

  new ResizeObserver(() => {
    const { perspective, perspectiveOrigin } = getComputedStyle(floor),
      { offsetLeft, offsetWidth } = list[0].el;
    eye = [parseFloat(perspectiveOrigin) - offsetLeft - offsetWidth / 2, parseFloat(perspective)];
    list.forEach((b, i) => {
      const g = goal(i);
      b.at[0] = g[0];
      b.at[1] = g[1];
    });
    paint();
  }).observe(floor);
  new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    if (seen) go();
  }).observe(root);

  list.forEach((b, i) => {
    b.at = goal(i);
  });
  if (!calm.matches) list[0].at[2] += 178; // it arrives with its back to you and turns around
  tell();
  paint();
  go();
  root.dataset.ready = '';
}
