import {
  pose,
  sample,
  names,
  end,
  clamp,
  encode,
  decode,
  type Role,
  type Pose,
  type Take,
} from './performance';
import { paper } from './paper';

type Paint = (role: Role, v: Pose, size: number) => void;
const node = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector<T>(s)!;
const action = (name: string) => node<HTMLButtonElement>('[data-action="' + name + '"]');

export function start() {
  const words: Record<string, string> = JSON.parse(node('[data-hello-copy]').textContent!);
  const view = node('[data-view]'),
    pad = node('[data-pad]'),
    cue = node('[data-cue]'),
    status = node('[data-status]');
  const line = node<HTMLCanvasElement>('[data-trace]'),
    field = node<HTMLCanvasElement>('[data-model]');
  const output = node<HTMLCanvasElement>('[data-poses] canvas');
  const selected = [...document.querySelectorAll<HTMLButtonElement>('[data-cast]')];
  const slider = node<HTMLInputElement>('[data-time]'),
    seconds = node('[data-seconds]');
  const play = action('play'),
    scrubPlay = action('scrubPlay'),
    reset = action('reset'),
    send = action('send'),
    save = action('save');
  const manual = node<HTMLInputElement>('[data-link]'),
    sent = node('[data-copy-status]');
  const normalSend = send.innerHTML;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const incoming = decode(location.hash);
  let role: Role = incoming?.role ?? 'bori',
    take = incoming?.take ?? sample,
    size = 0;
  const posterTime = 1.64;
  let duration = end(take),
    time = take === sample ? posterTime : duration * 0.55;
  let isPlaying = !calm.matches,
    visible = true,
    below = false,
    previous = 0,
    frame = 0,
    initialPass = true;
  let preview = take === sample && isPlaying;
  let offscreen = document.createElement('canvas');
  let draw: Paint = paper(offscreen);
  const brush = field.getContext('2d')!,
    poses = output.getContext('2d')!,
    pen = line.getContext('2d')!;
  let active: number | null = null,
    start = 0,
    travel: Take = [],
    edit: Take | null = null;
  const keys = new Set<string>();
  let keyAt = 0,
    leave = 0;
  const blankLink = () => {
    send.innerHTML = normalSend;
    manual.hidden = true;
    sent.textContent = '';
  };
  const label = (key: string) => words[key].replace('{name}', words[role]);

  function setRole() {
    selected.forEach((el) => el.setAttribute('aria-pressed', String(el.dataset.cast === role)));
    pad.setAttribute('aria-label', label('drawMore'));
    node<HTMLImageElement>('.poster').alt =
      words[{ bori: 'rabbit', pip: 'bird', kit: 'robot' }[role]];
  }
  function controls() {
    for (const button of [play, scrubPlay]) {
      button.toggleAttribute('data-playing', isPlaying);
      button.setAttribute('aria-label', isPlaying ? words.pause : words.replay);
    }
    reset.hidden = take === sample;
    view.dataset.ready = edit ? 'performing' : take === sample ? 'example' : 'directed';
    cue.innerText = edit ? words.recording : label(take === sample ? 'draw' : 'audition');
    blankLink();
  }
  setRole();
  controls();
  if (incoming) status.textContent = words.received;
  function mainPaint() {
    const pos = pose(role, edit ?? take, edit ? end(edit) : time);
    if (edit || take !== sample) pos.blink = 1;
    else view.style.setProperty('--wave', String(clamp((pos.focus - 0.43) * 3)));
    draw(role, pos, size);
    brush.clearRect(0, 0, size, size);
    brush.drawImage(offscreen, 0, 0);
  }
  function three(ctx: CanvasRenderingContext2D, tile: number, second: number, resolution = tile) {
    for (const [i, name] of names.entries()) {
      const pos = pose(name, take, second);
      if (take !== sample) pos.blink = 1;
      draw(name, pos, resolution);
      ctx.drawImage(offscreen, i * tile, 0, tile, tile);
    }
  }
  function proof() {
    const tile = Math.min(
      720,
      Math.max(
        200,
        Math.round((output.getBoundingClientRect().width * Math.min(devicePixelRatio, 2)) / 3),
      ),
    );
    if (tile !== output.height) {
      output.width = tile * 3;
      output.height = tile;
    } else poses.clearRect(0, 0, tile * 3, tile);
    // When both views are visible, keep the shared WebGL drawing buffer stable.
    three(poses, tile, time, visible ? size : tile);
  }
  function paint() {
    if (visible || !below) mainPaint();
    if (below) proof();
    if (!edit) {
      slider.value = String(Math.round((time / duration) * 1000));
      seconds.textContent = time.toFixed(2) + ' s';
      slider.setAttribute('aria-valuetext', seconds.textContent);
    }
  }
  function resize() {
    const old = size;
    size = clamp(
      Math.round(view.getBoundingClientRect().width * Math.min(devicePixelRatio, 2)),
      256,
      1380,
    );
    if (size !== old) {
      field.width = field.height = line.width = line.height = size;
    }
    paint();
  }
  function animate(now: number) {
    frame = 0;
    if (document.hidden || (!visible && !below)) return;
    const elapsed = previous ? Math.min((now - previous) / 1000, 0.15) : 0;
    previous = now;
    if (edit) {
      if (active === -1 && keys.size) steer(now);
      if (edit && now - start > 12000) finish();
    } else if (isPlaying) {
      time += elapsed;
      if (preview && !initialPass && time >= posterTime) {
        time = posterTime;
        stop();
      } else if (time >= duration + 0.28) {
        if (initialPass) {
          time = 0;
          initialPass = false;
        } else {
          stop();
          time = duration;
        }
      }
    }
    paint();
    schedule();
  }
  function schedule() {
    if (!frame && (isPlaying || edit) && (visible || below) && !document.hidden)
      frame = requestAnimationFrame(animate);
  }
  function stop() {
    preview = false;
    isPlaying = false;
    initialPass = false;
    previous = 0;
    controls();
  }
  function begin(from = 0) {
    preview = false;
    time = from;
    isPlaying = true;
    initialPass = false;
    previous = 0;
    controls();
    paint();
    schedule();
  }
  function toggle() {
    if (edit) finish();
    if (isPlaying) stop();
    else begin(time >= duration ? 0 : time);
  }
  play.onclick = toggle;
  scrubPlay.onclick = toggle;
  slider.addEventListener('input', () => {
    stop();
    time = duration * (Number(slider.value) / 1000);
    paint();
  });
  for (const el of selected)
    el.addEventListener('click', () => {
      role = el.dataset.cast as Role;
      setRole();
      if (location.hash.startsWith('#wave=')) history.replaceState(null, '', encode(take, role));
      status.textContent = label(take === sample ? 'wave' : 'yours');
      begin();
    });
  reset.onclick = () => {
    cancelInput();
    take = sample;
    duration = end(take);
    if (location.hash.startsWith('#wave='))
      history.replaceState(null, '', location.pathname + location.search);
    status.textContent = words.reset;
    if (calm.matches) {
      time = posterTime;
      stop();
      paint();
    } else begin();
  };

  // Fit the visitor's whole trace into the reachable region. The same scale
  // applies to both axes, with a minimum span so a small wave can stay small.
  function trace(x: number, y: number, now: number) {
    const last = travel[travel.length - 1];
    const t = clamp((now - start) / 1000, 0, 12);
    if (last && t > last.t + 0.063) travel.push({ ...last, t: t - 0.016 });
    if (last && last.t === t) travel.pop();
    travel.push({ x, y, t });
    let loX = 0,
      hiX = 0,
      loY = 0,
      hiY = 0;
    for (const p of travel) {
      loX = Math.min(loX, p.x);
      hiX = Math.max(hiX, p.x);
      loY = Math.min(loY, p.y);
      hiY = Math.max(hiY, p.y);
    }
    const span = Math.max(0.335, (hiX - loX) / 0.94, (hiY - loY) / 0.94);
    const shiftX = clamp(0.58, 0.03 + hiX / span, 0.97 + loX / span);
    const shiftY = clamp(0.58, 0.03 + hiY / span, 0.97 + loY / span);
    edit = travel.map((p) => ({
      x: clamp(shiftX - p.x / span),
      y: clamp(shiftY - p.y / span),
      t: p.t,
    }));
    schedule();
  }
  let originX = 0,
    originY = 0;
  function down(pointer: number, x: number, y: number) {
    stop();
    active = pointer;
    start = performance.now();
    travel = [];
    originX = x;
    originY = y;
    trace(0, 0, start);
    status.textContent = words.live;
    controls();
  }
  function ink() {
    pen.clearRect(0, 0, size, size);
    pen.lineJoin = 'round';
    pen.lineCap = 'round';
    pen.beginPath();
    for (const p of travel) pen.lineTo((originX + p.x) * size, (originY + p.y) * size);
    pen.lineWidth = size * 0.014;
    pen.strokeStyle = 'rgba(255,255,255,.94)';
    pen.stroke();
    pen.lineWidth = size * 0.006;
    pen.strokeStyle = '#094dee';
    pen.stroke();
    const p = travel[travel.length - 1];
    pen.beginPath();
    pen.arc((originX + p.x) * size, (originY + p.y) * size, size * 0.016, 0, Math.PI * 2);
    pen.fillStyle = '#ffd94c';
    pen.fill();
    pen.lineWidth = size * 0.004;
    pen.stroke();
  }
  function cancelInput() {
    if (active !== null && active >= 0 && pad.hasPointerCapture(active))
      pad.releasePointerCapture(active);
    active = null;
    edit = null;
    keys.clear();
    clearTimeout(leave);
    pen.clearRect(0, 0, size, size);
  }
  function finish() {
    if (!edit) return;
    const last = travel[travel.length - 1];
    trace(last.x, last.y, performance.now());
    const next = edit;
    cancelInput();
    if (end(next) < 0.055 || !travel.some((p) => Math.hypot(p.x, p.y) > 0.012)) {
      status.textContent = label('wave');
      begin();
      return;
    }
    take = next;
    duration = end(take);
    if (location.hash.startsWith('#wave='))
      history.replaceState(null, '', location.pathname + location.search);
    status.textContent = label('yours');
    begin();
  }
  function point(e: PointerEvent) {
    const r = view.getBoundingClientRect();
    return [clamp((e.clientX - r.left) / r.width), clamp((e.clientY - r.top) / r.height)];
  }
  pad.onpointerdown = (e) => {
    if (active !== null || e.button !== 0) return;
    pad.setPointerCapture(e.pointerId);
    const [x, y] = point(e);
    down(e.pointerId, x, y);
  };
  pad.onpointermove = (e) => {
    if (e.pointerId !== active) return;
    const [x, y] = point(e);
    trace(x - originX, y - originY, performance.now());
    ink();
  };
  pad.onpointerup = (e) => {
    if (e.pointerId === active) finish();
  };
  pad.onpointercancel = pad.onlostpointercapture = (e) => {
    if (e.pointerId === active) {
      cancelInput();
      stop();
      paint();
    }
  };
  function steer(now: number) {
    const offset = (a: string, b: string) => Number(keys.has(a)) - Number(keys.has(b));
    const dt = clamp((now - keyAt) / 1000, 0.004, 0.065) * 0.46;
    keyAt = now;
    const last = travel[travel.length - 1];
    trace(
      clamp(last.x + dt * offset('ArrowRight', 'ArrowLeft'), -0.4, 0.4),
      clamp(last.y + dt * offset('ArrowDown', 'ArrowUp'), -0.4, 0.4),
      now,
    );
    ink();
  }
  pad.onkeydown = (e) => {
    if (e.key === 'Escape') {
      cancelInput();
      stop();
      paint();
      return;
    }
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (!e.repeat) {
        if (edit) finish();
        else begin();
      }
      return;
    }
    if (!e.key.startsWith('Arrow') || (active !== null && active !== -1)) return;
    e.preventDefault();
    clearTimeout(leave);
    if (active === null) down(-1, 0.5, 0.5);
    keys.add(e.key);
    if (!e.repeat) {
      keyAt = performance.now() - 58;
      steer(performance.now());
    }
  };
  pad.onkeyup = (e) => {
    if (!keys.delete(e.key)) return;
    if (!keys.size) leave = window.setTimeout(finish, 380);
  };
  pad.onblur = () => {
    if (active === -1) finish();
  };

  send.onclick = async () => {
    const url = location.origin + location.pathname + encode(take, role);
    try {
      await navigator.clipboard.writeText(url);
      send.textContent = words.copied;
      sent.textContent = words.copied;
    } catch {
      manual.value = url;
      manual.hidden = false;
      manual.select();
      sent.textContent = words.manual;
    }
  };
  save.onclick = () => {
    if (isPlaying) stop();
    const poster = document.createElement('canvas');
    poster.width = 2160;
    poster.height = 1030;
    const ctx = poster.getContext('2d')!;
    ctx.fillStyle = '#fffaf0';
    ctx.fillRect(0, 0, 2160, 1030);
    ctx.fillStyle = '#112442';
    ctx.font = 'bold 76px "Hanken Grotesk", sans-serif';
    ctx.fillText(words.printTitle, 67, 113);
    ctx.font = '500 43px "Hanken Grotesk", sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(seconds.textContent, 2080, 110);
    ctx.translate(0, 133);
    three(ctx, 720, time);
    ctx.translate(0, -133);
    ctx.textAlign = 'center';
    ctx.font = 'bold 48px "Hanken Grotesk",sans-serif';
    names.forEach((id, i) => ctx.fillText(words[id], 360 + i * 720, 880));
    ctx.font = '500 31px "Hanken Grotesk", sans-serif';
    ctx.fillText(words.printNote, 1080, 982);
    poster.toBlob((blob) => {
      if (!blob) return;
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'three-hellos.png';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 20000);
    });
  };
  window.addEventListener('hashchange', () => {
    const restored = decode(location.hash);
    if (!restored) return;
    role = restored.role;
    take = restored.take;
    duration = end(take);
    setRole();
    status.textContent = words.received;
    if (!calm.matches) begin();
    else {
      stop();
      time = 0.5 * duration;
      paint();
    }
  });
  const observer = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.target === view) visible = e.isIntersecting;
      else below = e.isIntersecting;
    }
    previous = 0;
    if ((visible || below) && !document.hidden) {
      paint();
      schedule();
    }
  });
  observer.observe(view);
  observer.observe(output);
  document.addEventListener('visibilitychange', () => {
    previous = 0;
    if (document.hidden && edit) {
      cancelInput();
      stop();
    }
    if (!document.hidden) {
      paint();
      schedule();
    }
  });
  calm.addEventListener('change', () => {
    if (calm.matches) stop();
  });
  new ResizeObserver(resize).observe(view);
  resize();
  // Keep the hand-drawn renderer interactive on devices without WebGL 2.
  // Use one 3D context for the stage and the three frames in the proof.
  const model = document.createElement('canvas');
  view.dataset.renderer = 'paper';
  const gl = model.getContext('webgl2', { antialias: true, alpha: true });
  if (gl) {
    model.addEventListener('webglcontextlost', () => {
      offscreen = document.createElement('canvas');
      draw = paper(offscreen);
      view.dataset.renderer = 'paper';
      paint();
    });
    import('./figure')
      .then(({ studio }) => {
        if (gl.isContextLost()) return;
        const render = studio(model, gl);
        draw = (r, v, w) => render(r, v, w, w);
        offscreen = model;
        view.dataset.renderer = 'studio';
        previous = 0;
        paint();
      })
      .catch(() => {
        offscreen = document.createElement('canvas');
        draw = paper(offscreen);
        paint();
      });
  }
  schedule();
}
