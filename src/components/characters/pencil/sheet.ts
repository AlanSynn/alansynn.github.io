import { leadPoints, type Point } from './bori';
import { frame, greeting, lengthOf, rabbit, settle, studyTimes, type Sample } from './gesture';
import { invent } from './outline';
import { artwork, download, update } from './print';

export function setup(root: HTMLElement) {
  function get<T extends Element = HTMLElement>(selector: string) {
    return root.querySelector<T>(selector)!;
  }
  const svg = get<SVGSVGElement>('.sheet-art');
  const actor = get<SVGGElement>('[data-character]');
  const paint = get<SVGGElement>('[data-paint]');
  const board = get('.board');
  const tug = get<HTMLButtonElement>('[data-tug]');
  const play = get<HTMLButtonElement>('[data-play]');
  const draw = get<HTMLButtonElement>('[data-draw]');
  const reshape = get<HTMLButtonElement>('[data-ears]');
  const save = get<HTMLButtonElement>('[data-save]');
  const title = get('[data-subject]');
  const status = get('[data-status]');
  const tip = get('[data-tip]');
  const pad = get('.pad');
  const stroke = get<SVGPathElement>('[data-stroke]');
  const pencil = get<SVGCircleElement>('[data-point]');
  const rays = get<SVGGElement>('.rays');
  const studies = root.querySelectorAll('[data-study]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let model = rabbit();
  let paths = [...paint.querySelectorAll('path')];
  let take = greeting;
  let own = false,
    long = false,
    making = false;
  let cursor: Point = { x: 458, y: 352 };
  let raw: Point[] = [];
  let pointer: number | undefined;
  let delegated: Point | undefined;
  let contact: Point | undefined;
  let started = 0;
  let draft: Sample[] = [];
  let running = false,
    visible = false;
  let elapsed = 0,
    previous = 0,
    job = 0;
  let activeKey = 0;

  function pose(t: number) {
    const f = draft.length ? frame(model, draft, t, false) : frame(model, take, t);
    update(paths, model, f);
    const x = 204 + f.grip.x,
      y = 64 + f.grip.y;
    tug.style.left = x / 9.16 + '%';
    tug.style.top = y / 7.04 + '%';
    rays.setAttribute('transform', `translate(${x} ${y}) rotate(${y < 145 ? -48 : 0})`);
  }
  function frames() {
    studyTimes(take).forEach((t, i) => {
      studies[i].innerHTML = artwork(model, frame(model, take, t), true);
    });
  }
  function hint() {
    if (making)
      tip.textContent = pad.matches(':focus-visible') ? tip.dataset.up! : tip.dataset.sketch!;
    else if (tug.matches(':focus-visible')) tip.textContent = tip.dataset.key!;
    else if (own) tip.textContent = tip.dataset.own!;
    else tip.textContent = take === greeting ? tip.dataset.start! : tip.dataset.transfer!;
  }
  function controls() {
    play.classList.toggle('playing', running);
    root.classList.toggle('running', running || draft.length > 0);
    const idle = take === greeting ? play.dataset.idle : play.dataset.replay;
    play.querySelector('span')!.textContent = (
      running ? play.dataset.stop : elapsed ? play.dataset.resume : idle
    )!;
    draw.querySelector('span')!.textContent = (
      making ? draw.dataset.cancel : own ? draw.dataset.redraw : draw.dataset.start
    )!;
    play.hidden = making;
    reshape.hidden = own;
    reshape.querySelector('span')!.textContent = (
      long ? reshape.dataset.long : reshape.dataset.short
    )!;
    title.textContent = (own ? title.dataset.new : title.dataset.start)!;
    hint();
    svg.setAttribute('aria-label', (own ? svg.dataset.new : svg.dataset.bori)!);
    root.classList.toggle('making', making);
    pad.hidden = !making;
  }
  function tick(now: number) {
    if (previous) elapsed += now - previous;
    previous = now;
    if (elapsed >= lengthOf(take)) {
      running = false;
      elapsed = 0;
      controls();
    }
    pose(elapsed);
    if (running) job = requestAnimationFrame(tick);
  }
  function sync() {
    previous = 0;
    cancelAnimationFrame(job);
    job = 0;
    if (running && visible && !document.hidden) job = requestAnimationFrame(tick);
  }
  function start(t = 0) {
    elapsed = t;
    running = true;
    controls();
    sync();
  }
  function stop() {
    running = false;
    elapsed = 0;
    sync();
  }
  function redraw() {
    paint.innerHTML = artwork(model, frame(model, take, 0));
    paths = [...paint.querySelectorAll('path')];
    const offset = model.groundOffset ?? 0;
    get('.ground').setAttribute('transform', 'translate(0 ' + offset + ')');
    get('[data-bases]').setAttribute('transform', 'translate(0 ' + offset / 2 + ')');
    pose(0);
    frames();
    controls();
  }
  function clearInput() {
    stop();
    root.classList.remove('marking');
    draft = [];
    contact = undefined;
    raw = [];
    stroke.removeAttribute('d');
    if (pointer !== undefined && board.hasPointerCapture(pointer))
      board.releasePointerCapture(pointer);
    pointer = undefined;
  }
  function setDrawing(on: boolean) {
    clearInput();
    making = on;
    cursor = { x: 458, y: 352 };
    pencil.setAttribute('cx', '458');
    pencil.setAttribute('cy', '352');
    pose(0);
    controls();
    if (on) pad.focus({ preventScroll: true });
  }
  function finishDrawing() {
    const drawn = invent(raw);
    root.classList.remove('marking');
    raw = [];
    if (!drawn) {
      tip.textContent = tip.dataset.error!;
      status.textContent = tip.textContent;
      stroke.removeAttribute('d');
      return;
    }
    making = false;
    own = true;
    delegated = undefined;
    activeKey = 0;
    model = drawn;
    redraw();
    status.textContent = status.dataset.made!;
    if (!reduced.matches) start();
  }
  function plot(p: Point, ink: boolean) {
    cursor = p;
    root.classList.add('marking');
    pencil.setAttribute('cx', String(p.x));
    pencil.setAttribute('cy', String(p.y));
    if (!ink) return;
    const command = raw.length ? stroke.getAttribute('d') + 'L' : 'M';
    raw.push(p);
    stroke.setAttribute('d', command + p.x.toFixed(1) + ' ' + p.y.toFixed(1));
  }
  function begin(t: number) {
    stop();
    started = t;
    draft = [{ x: 0, y: 0, t: 0 }];
    controls();
    pose(0);
  }
  // Let the rest of the body catch up while the pointer is held still.
  function follow(now: number) {
    job = 0;
    if (!draft.length || !visible || document.hidden) return;
    const last = draft[draft.length - 1].t;
    const t = Math.max(last, now - started);
    pose(t);
    if (t < last + 215) job = requestAnimationFrame(follow);
  }
  function tugTo(p: Point, time: number) {
    const t = Math.max(1, time - started);
    const previous = draft[draft.length - 1];
    // Pointer events stop during a hold. Keep the pause before the next key.
    if (t - previous.t > 32) draft.push({ ...previous, t: t - 16 });
    draft.push({ ...p, t });
    if (reduced.matches) pose(t + 215);
    else if (!job) job = requestAnimationFrame(follow);
  }
  function release(time: number) {
    const t = Math.max(time - started, draft[draft.length - 1].t);
    const moved = draft.some((p) => Math.hypot(p.x, p.y) > 4);
    if (moved) {
      settle(draft, t);
      take = draft;
    }
    draft = [];
    contact = undefined;
    frames();
    controls();
    if (reduced.matches && moved) pose(0);
    else start(moved ? t : 0);
    if (moved) status.textContent = status.dataset.recorded!;
  }
  function point(e: PointerEvent) {
    const view = making ? svg : actor;
    return new DOMPoint(e.clientX, e.clientY).matrixTransform(view.getScreenCTM()!.inverse());
  }
  // Some touch browsers reserve pans begun on inline SVG paths for scrolling.
  // Leave the surrounding paper free to scroll.
  paint.addEventListener(
    'touchstart',
    (e) => {
      if (e.cancelable) e.preventDefault();
    },
    { passive: false },
  );
  board.addEventListener('pointerdown', (e) => {
    if (pointer !== undefined || !e.isPrimary || e.button !== 0) return;
    const part = e.target as Element;
    if (!making && !part.closest('[data-paint],[data-tug]')) return;
    const p = point(e);
    pointer = e.pointerId;
    board.setPointerCapture(pointer);
    if (making) {
      raw = [];
      plot(p, true);
    } else {
      if (!part.closest('[data-tug]')) {
        delegated = p;
        model.choose(p);
      }
      contact = p;
      begin(e.timeStamp);
    }
  });
  board.addEventListener('pointermove', (e) => {
    if (pointer !== e.pointerId) return;
    const p = point(e);
    if (making) plot(p, true);
    else if (contact)
      tugTo(
        {
          x: 107 * Math.tanh((p.x - contact.x) / 107),
          y: 108 * Math.tanh((p.y - contact.y) / 108),
        },
        e.timeStamp,
      );
  });
  board.addEventListener('pointerup', (e) => {
    if (pointer !== e.pointerId) return;
    pointer = undefined;
    if (making) {
      plot(point(e), true);
      finishDrawing();
    } else release(e.timeStamp);
  });
  board.addEventListener('lostpointercapture', (e) => {
    if (pointer === e.pointerId) {
      clearInput();
      pose(0);
      controls();
    }
  });

  const keys: Record<string, number[]> = {
    ArrowLeft: [-1, 0],
    ArrowRight: [1, 0],
    ArrowUp: [0, -1],
    ArrowDown: [0, 1],
  };
  for (const target of [pad, tug]) {
    target.addEventListener('focus', hint);
    target.addEventListener('blur', hint);
  }
  pad.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      setDrawing(false);
      draw.focus();
      return;
    }
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      if (raw.length > 1) {
        finishDrawing();
        if (!making) tug.focus({ preventScroll: true });
      } else if (!raw.length) {
        plot(cursor, true);
        tip.textContent = tip.dataset.down!;
      }
    } else if (Object.hasOwn(keys, e.key)) {
      e.preventDefault();
      const d = e.shiftKey ? 48 : 18;
      plot(
        {
          x: Math.min(842, Math.max(74, cursor.x + keys[e.key][0] * d)),
          y: Math.min(635, Math.max(70, cursor.y + keys[e.key][1] * d)),
        },
        !!raw.length,
      );
      if (!raw.length) tip.textContent = tip.dataset.up!;
    }
  });
  tug.addEventListener('keydown', (e) => {
    if (Object.hasOwn(keys, e.key)) {
      e.preventDefault();
      if (!draft.length) begin(e.timeStamp);
      const last = draft[draft.length - 1];
      const [x, y] = keys[e.key];
      tugTo(
        {
          x: Math.max(-107, Math.min(107, last.x + 32 * x)),
          y: Math.max(-108, Math.min(108, last.y + 32 * y)),
        },
        e.timeStamp,
      );
    } else if (e.key === ' ') {
      e.preventDefault();
      stop();
      const targets = own
        ? [
            { x: 260, y: 84 },
            { x: 64, y: 266 },
            { x: 458, y: 260 },
          ]
        : [leadPoints.paw, leadPoints.ear, leadPoints.bag];
      activeKey = (activeKey + 1) % targets.length;
      delegated = targets[activeKey];
      model.choose(delegated);
      status.textContent = JSON.parse((own ? status.dataset.regions : status.dataset.joints)!)[
        activeKey
      ];
      pose(0);
      frames();
      controls();
    }
  });
  tug.addEventListener('keyup', (e) => {
    if (Object.hasOwn(keys, e.key) && draft.length && pointer === undefined) release(e.timeStamp);
  });
  tug.addEventListener('click', (e) => {
    if (!e.detail) {
      frames();
      start();
    }
  });
  draw.addEventListener('click', () => setDrawing(!making));
  play.addEventListener('click', () => {
    if (running) {
      running = false;
      controls();
      sync();
    } else start(elapsed);
  });
  reshape.addEventListener('click', () => {
    clearInput();
    long = !long;
    model = rabbit(long);
    if (delegated) model.choose(delegated);
    redraw();
    if (!reduced.matches) start();
  });
  save.addEventListener('click', () => download(model, take, save.dataset.file!));
  get('[data-reset]').addEventListener('click', () => {
    clearInput();
    activeKey = 0;
    delegated = undefined;
    long = own = making = false;
    model = rabbit();
    take = greeting;
    status.textContent = '';
    redraw();
  });
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(board);
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener('change', () => {
    stop();
    controls();
    pose(0);
  });
  get('.make').hidden = false;
  get('figcaption').hidden = false;
  tug.hidden = false;
  controls();
}
