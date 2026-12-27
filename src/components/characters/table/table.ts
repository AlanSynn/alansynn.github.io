// The bench. Pull the board and she says hello. Take her paw, and the board is cut as you wave.

import {
  BORI,
  PARTS,
  REST,
  ROD,
  SHOULDER,
  WHEEL,
  earTip,
  lift,
  pose,
  type Part,
  type Pose,
} from './bori';
import {
  cm,
  BLANK,
  HELLO,
  HIGH,
  LOW,
  SPEED,
  Track,
  begin,
  finish,
  wheel,
  type Piece,
} from './line';
import { Loose } from './loose';
import type { Maker } from './maker';
import type { View } from './render';
import { Paper } from './paper';
import { Stage, type Mark, type Scene, type Show } from './stage';

const calm = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const FAR = 1500,
  LONGEST = 900; // where the eye is, and the longest hello anybody may cut
const fall = 9810; // gravity in millimetres

export function start(root: HTMLElement, maker: Maker) {
  const get = <T extends HTMLElement>(q: string) => root.querySelector<T>(q)!;
  const words = get('[data-words]'),
    foot = get('[data-foot]'),
    cue = get('[data-cue]');
  const board = get('[data-board]'),
    paw = get('[data-paw]'),
    ear = get('[data-ear]'),
    play = get('[data-play]'),
    over = get('[data-over]');
  const wheels = Object.fromEntries(PARTS.map((p) => [p, get(`[data-wheel="${p}"]`)])) as Record<
    Part,
    HTMLElement
  >;
  const say = JSON.parse(root.querySelector('[data-say]')!.textContent!) as Record<string, string>;
  let canvas = root.querySelector('canvas')!,
    stage: Show;
  const marks = new Map<number, Mark>(),
    mark = (row: number, draw: Mark) => {
      marks.set(row, draw);
      stage.mark(row, draw);
    };
  /** Without WebGL, or once it is lost, everything goes on in cut paper. A canvas keeps its first kind of context, so it needs a new one. */
  function flatten() {
    const fresh = canvas.cloneNode() as HTMLCanvasElement;
    canvas.replaceWith(fresh);
    canvas = fresh;
    stage = new Paper(canvas);
    stage.shape(maker.body);
    marks.forEach((draw, row) => stage.mark(row, draw));
    root.dataset.flat = '';
  }
  try {
    stage = new Stage(canvas);
    canvas.addEventListener('webglcontextlost', () => {
      flatten();
      resize();
      go();
    });
  } catch {
    flatten();
  }

  const first: Piece = { line: HELLO, paint: Infinity, stamp: 0 };
  let track = new Track(first),
    latest = first,
    stamps = 0;
  const crest = (line: Float32Array) => line.indexOf(Math.max(...line));
  let shift = crest(HELLO) - ROD.paw - 5,
    speed = 0,
    going: { to: number } | null = null,
    glide: number | null = null;
  let W = 0,
    H = 0,
    scale = 1,
    share = 1,
    view: View,
    mouse = [0, 0],
    look = [0, 0];
  let up = { paw: 0, ear: 0, head: 0 },
    body: Pose = { paw: 0, head: 0, ear: 0, flop: 0, bag: 0, lean: 0 };
  const loose = new Loose();
  let cut: {
      from: number;
      t: number;
      lag: number;
      line: number[];
      angle: number;
      hand: number;
      until: number;
    } | null = null,
    wet: Piece | null = null,
    dry = 0;
  let chips: (Scene['chips'][number] & { vx: number; vy: number; vz: number; spin: number })[] = [];
  let request = 0,
    last = 0,
    shown = true,
    pulled = 0,
    slow = 0,
    crawl = 0,
    drag: { x: number; shift: number; id: number; at: number; when: number } | null = null;

  const tell = (text: string) => {
    if (cue.textContent !== text) cue.textContent = text;
  };
  const named = (text: string) => text.replaceAll('{name}', maker.name);

  // Where things are on the page. The board stands in the picture plane, so there a millimetre is always `scale` pixels
  const spot = (x: number, y: number, z: number) => {
    const k = FAR / (FAR - z),
      [ex, ey] = view.eye;
    return [
      (ex + (x - ex) * k - view.middle[0]) * scale + W / 2,
      H / 2 - (ey + (y - ey) * k - view.middle[1]) * scale,
    ];
  };
  const aim = () => {
    view.eye = [view.middle[0] + 60 + look[0] * 60, 430 + look[1] * 40, FAR];
  };
  function layout() {
    W = root.clientWidth;
    H = root.clientHeight;
    const wide = W >= 860,
      low = foot.offsetHeight + (wide ? 14 : 6),
      top = wide ? 12 : words.offsetTop + words.offsetHeight + 6;
    scale = Math.min((H - low - top) / 391, W / (wide ? 440 : 236));
    const x = wide ? (-W * 0.2) / scale : 0;
    view = {
      eye: [0, 0, FAR],
      middle: [x, H / 2 / scale - low / scale],
      width: W / scale,
      height: H / scale,
    };
    aim();
    resize();
  }
  function resize() {
    stage.size(W, H, Math.min(devicePixelRatio, 2) * share);
  }
  function press(row: number, line: Float32Array) {
    mark(row, (g, w) => {
      g.font = '700 11.6px "Hanken Grotesk"';
      g.textBaseline = 'alphabetic';
      g.letterSpacing = '-0.2px';
      const text = named(say.stamp),
        size = `${cm(line.length)} cm`,
        room = Math.min(w, line.length - 76);
      const long = g.measureText(`${text}   ${size}`).width;
      if (long > room) g.scale(Math.max(0.3, room / long), 1);
      g.fillText(text, 0, 10.6);
      g.globalAlpha = 0.72;
      g.fillText(size, g.measureText(text + '  ').width, 10.6);
    });
  }
  function brand() {
    mark(4, (g) => {
      g.font = '700 10px "Hanken Grotesk"';
      g.textAlign = 'center';
      for (const p of PARTS) g.fillText(say[p], 95 + ROD[p], 10);
    });
  }

  function measure(dt: number) {
    for (const p of PARTS)
      up[p] = wheel((x) => track.height(x), maker.wheels[p] + shift, WHEEL[p]) - REST;
    if (cut) up.paw = lift(cut.hand);
    const held = pose(up),
      swings = loose.step(held, maker.body, dt);
    body = loose.pose(held);
    return swings;
  }

  // Cutting. The blank comes in from the right, and what the paw does is cut into it as it passes
  function take(until = Infinity) {
    if (cut) {
      cut.until = until;
      return;
    }
    const edge = shift + view.middle[0] + view.width / 2 + 10,
      { start: s, piece } = track.find(edge),
      from = s + piece.line.length;
    going = glide = null;
    speed = 0;
    cut = {
      from,
      t: 0,
      lag: from - maker.wheels.paw - shift,
      line: [],
      angle: body.paw,
      hand: body.paw,
      until,
    };
    track.lay(from, { line: new Float32Array(LONGEST + 1400).fill(BLANK), paint: 0, stamp: 9 });
    tell(say.cutting.replace('{cm}', '0'));
    root.dataset.cutting = '';
  }
  function saw(dt: number) {
    const c = cut!,
      had = c.line.length;
    c.t += dt;
    c.lag *= Math.exp(-dt * 11);
    c.hand += (c.angle - c.hand) * (1 - Math.exp(-dt * 30));
    const h = clamp(REST + lift(c.hand), LOW, HIGH),
      to = Math.min(LONGEST, Math.floor(c.t * SPEED)),
      was = had ? c.line[had - 1] : h,
      blank = track.find(c.from + 1).piece.line;
    for (let i = had; i < to; i++) {
      c.line.push(was + ((h - was) * (i - had + 1)) / (to - had));
      blank[i] = begin(c.line[i], i);
    }
    shift = c.from + c.t * SPEED - maker.wheels.paw - c.lag;
    if (c.lag < 12)
      for (let i = 0; i < 2 && !calm.matches; i++) spark(maker.wheels.paw + c.lag + 3, h + 4);
    tell(say.cutting.replace('{cm}', cm(to)));
    if (to >= LONGEST || c.t > c.until) drop();
  }
  function drop() {
    const c = cut;
    if (!c) return;
    cut = null;
    delete root.dataset.cutting;
    if (c.line.length < 40 || Math.max(...c.line) - Math.min(...c.line) < 7) {
      track.lay(c.from, latest);
      going = { to: c.from + crest(latest.line) - maker.wheels.paw };
      tell(say.small);
      return;
    }
    const line = finish(c.line);
    latest = { line, paint: 0, stamp: (stamps = (stamps + 1) % 4) };
    press(latest.stamp, line);
    track.lay(c.from, latest);
    wet = latest;
    dry = -0.45;
    going = { to: c.from + line.length + crest(line) - maker.wheels.paw };
    maker.hello = line;
    maker.say('hello');
    tell(named(say.cut).replace('{cm}', cm(line.length)));
    over.hidden = false;
  }
  function spark(x: number, y: number) {
    if (chips.length > 88) chips.shift();
    chips.push({
      x,
      y,
      z: 6 + Math.random() * 5,
      turn: Math.random() * 6,
      size: 0.9 + Math.random() * 1.5,
      vx: 60 + Math.random() * 190,
      vy: 90 + Math.random() * 230,
      vz: 30 + Math.random() * 80,
      spin: (Math.random() - 0.5) * 30,
    });
  }

  function tick(ms: number) {
    request = 0;
    const now = ms / 1000,
      gap = now - last,
      dt = Math.min(0.04, Math.max(0.001, gap));
    last = now;
    let busy = false;
    if (cut) {
      saw(dt);
      busy = true;
    } else if (drag) busy = true;
    else if (going) {
      const left = going.to - shift;
      speed += (Math.min(SPEED, left * 5 + 6) - speed) * (1 - Math.exp(-dt * 9));
      shift += speed * dt;
      if (left < 0.4) {
        going = null;
        speed = 0;
      }
      busy = true;
    } else if (glide !== null) {
      shift += (glide - shift) * (1 - Math.exp(-dt * 13));
      if (Math.abs(glide - shift) < 0.1) glide = null;
      busy = true;
    } else if (Math.abs(speed) > 3) {
      shift += speed * dt;
      speed *= Math.exp(-dt / 0.3);
      busy = true;
    }
    if (wet) {
      dry += dt;
      wet.paint = Math.max(0, dry) * 620;
      if (wet.paint > wet.line.length + 30) {
        wet.paint = Infinity;
        wet = null;
      }
      busy = true;
    }
    for (let i = 0; i < 2; i++) {
      const gap = mouse[i] - look[i];
      look[i] += gap * (1 - Math.exp(-dt * 5));
      if (Math.abs(gap) > 0.004) busy = true;
    }
    chips = chips.filter((c) => c.y > -60 && (c.y > 0.6 || (c.size -= dt * 0.7) > 0.1));
    for (const c of chips) {
      c.vy -= fall * 0.16 * dt;
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.z += c.vz * dt;
      c.turn += c.spin * dt;
      if (c.y < 0.6 && c.z > 20) {
        c.y = 0.6;
        c.vx *= 0.6;
        c.vz *= 0.5;
        c.spin *= 0.6;
      }
    }
    const swings = measure(dt);
    paint();
    // A slower machine gets a coarser picture before a jerky one. One that still crawls has no graphics chip to speak of, and gets paper
    slow = slow * 0.94 + (gap > 0.024 ? 0.06 : 0);
    crawl = gap > 0.16 ? crawl + 1 : 0;
    if (slow > 0.8 && share > 0.55) {
      share *= 0.8;
      slow = 0;
      resize();
    } else if (crawl > 12 && share <= 0.55 && !('flat' in root.dataset)) {
      share = 1;
      flatten();
      resize();
    }
    if (busy || swings || chips.length) go();
  }
  function go() {
    if (request || !shown || document.hidden) return;
    if (performance.now() / 1000 - last > 0.1) last = performance.now() / 1000 - 0.016;
    request = requestAnimationFrame(tick);
  }
  function paint() {
    aim();
    stage.draw({ track, shift, wheels: maker.wheels, up, pose: body, view, chips });
    const put = (el: HTMLElement, [x, y]: number[]) => {
      el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`;
    };
    put(
      paw,
      spot(SHOULDER[0] + 50 * Math.cos(body.paw), SHOULDER[1] + 50 * Math.sin(body.paw), 16),
    );
    put(ear, spot(...earTip(maker.body, body.head, body.ear)[0], -21));
    for (const p of PARTS) put(wheels[p], spot(maker.wheels[p], REST + up[p] + WHEEL[p], 6));
    const { x, piece } = track.find(maker.wheels.paw + shift);
    board.setAttribute('aria-valuenow', String(Math.round((x / piece.line.length) * 100)));
    paw.setAttribute('aria-valuenow', String(Math.round((body.paw * 180) / Math.PI)));
  }

  // Pulling the board. A finger has to go sideways first, so the page still scrolls
  const stop = () => {
    going = glide = null;
    speed = 0;
  };
  board.addEventListener('pointerdown', (e) => {
    if (e.button || cut) return;
    stop();
    board.setPointerCapture(e.pointerId);
    root.dataset.pulling = '';
    drag = { x: e.clientX, shift, id: e.pointerId, at: e.clientX, when: e.timeStamp };
  });
  board.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const moved = (e.clientX - drag.at) / scale,
      dt = Math.max(1, e.timeStamp - drag.when) / 1000;
    shift = drag.shift - (e.clientX - drag.x) / scale;
    speed = speed * 0.6 - (moved / dt) * 0.4;
    pulled += Math.abs(moved);
    drag.at = e.clientX;
    drag.when = e.timeStamp;
    if (pulled > 130 && latest === first) tell(say.take);
    go();
  });
  const free = (e: PointerEvent) => {
    if (!drag || e.pointerId !== drag.id) return;
    if (e.timeStamp - drag.when > 90 || calm.matches) speed = 0;
    speed = clamp(speed, -1600, 1600);
    drag = null;
    delete root.dataset.pulling;
    go();
  };
  board.addEventListener('pointerup', free);
  board.addEventListener('pointercancel', free);
  board.addEventListener('keydown', (e) => {
    const by = (
      {
        ArrowLeft: 12,
        ArrowUp: 12,
        ArrowRight: -12,
        ArrowDown: -12,
        PageUp: 60,
        PageDown: -60,
      } as Record<string, number>
    )[e.key];
    if (e.key === ' ' || e.key === 'Enter') hello();
    else if (by) {
      going = null;
      speed = 0;
      glide = (glide ?? shift) + by;
    } else return;
    e.preventDefault();
    go();
  });
  /** Once through, from wherever she is, ending with her paw in the air. */
  function hello() {
    if (cut) return;
    const { start: s, piece } = track.find(maker.wheels.paw + shift);
    glide = null;
    going = {
      to:
        s +
        piece.line.length * 2 +
        crest(track.find(s + piece.line.length + 1).piece.line) -
        maker.wheels.paw,
    };
    go();
  }
  play.addEventListener('click', hello);

  // Her paw
  const angle = (e: PointerEvent) => {
    const r = root.getBoundingClientRect(),
      k = (FAR - 16) / FAR,
      x = (e.clientX - r.left - W / 2) / scale + view.middle[0],
      y = view.middle[1] - (e.clientY - r.top - H / 2) / scale,
      [ex, ey] = view.eye;
    return clamp(
      Math.atan2(ey + (y - ey) * k - SHOULDER[1], Math.max(4, ex + (x - ex) * k - SHOULDER[0])),
      -1.2,
      1.045,
    );
  };
  paw.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    paw.setPointerCapture(e.pointerId);
    take();
    cut!.angle = angle(e);
    go();
  });
  paw.addEventListener('pointermove', (e) => {
    if (cut && cut.until === Infinity) cut.angle = angle(e);
  });
  for (const type of ['pointerup', 'pointercancel'])
    paw.addEventListener(type, () => {
      if (cut?.until === Infinity) {
        drop();
        go();
      }
    });
  paw.addEventListener('keydown', (e) => {
    const by = (
      { ArrowUp: 0.42, ArrowRight: 0.42, ArrowDown: -0.42, ArrowLeft: -0.42 } as Record<
        string,
        number
      >
    )[e.key];
    if (!by) return;
    e.preventDefault();
    take();
    cut!.until = cut!.t + 1.1;
    cut!.angle = clamp(cut!.angle + by, -1.2, 1.045);
    go();
  });

  // Her timing: a wheel further along hears the hello sooner
  function slide(p: Part, x: number) {
    maker.wheels[p] = clamp(x, -118, 118);
    maker.say('wheels');
    over.hidden = false;
    const late = (maker.wheels.paw - maker.wheels[p === 'paw' ? 'head' : p]) / SPEED,
      who = p === 'ear' ? say.ear : say.head;
    tell(
      (Math.abs(late) < 0.05 ? say.together : late > 0 ? say.after : say.earlier)
        .replace('{part}', who)
        .replace('{s}', Math.abs(late).toFixed(1)),
    );
    wheels[p].setAttribute('aria-valuenow', String(Math.round(maker.wheels[p])));
    go();
  }
  for (const p of PARTS) {
    let from: { x: number; at: number } | null = null;
    wheels[p].addEventListener('pointerdown', (e) => {
      if (e.button || cut) return;
      wheels[p].setPointerCapture(e.pointerId);
      from = { x: e.clientX, at: maker.wheels[p] };
    });
    wheels[p].addEventListener('pointermove', (e) => {
      if (from) slide(p, from.at + (e.clientX - from.x) / scale);
    });
    for (const type of ['pointerup', 'pointercancel'])
      wheels[p].addEventListener(type, () => {
        from = null;
      });
    wheels[p].addEventListener('keydown', (e) => {
      const by = ({ ArrowLeft: -6, ArrowRight: 6 } as Record<string, number>)[e.key];
      if (by) {
        e.preventDefault();
        slide(p, maker.wheels[p] + by);
      }
    });
  }
  // Who she is: her ears are cut longer, shorter, wider or narrower as they are pulled
  function trim(long: number, wide: number) {
    const had = maker.body.ear;
    maker.body = { ...maker.body, ear: clamp(long, 26, 100), wide: clamp(wide, 18, 62) };
    over.hidden = false;
    if (Math.abs(maker.body.ear - had) > 0.2) tell(maker.body.ear > had ? say.longer : say.shorter);
    ear.setAttribute('aria-valuenow', String(Math.round(maker.body.ear)));
    maker.say('body');
  }
  let pull: { x: number; y: number; long: number; wide: number; angle: number } | null = null;
  ear.addEventListener('pointerdown', (e) => {
    if (e.button || cut) return;
    stop();
    ear.setPointerCapture(e.pointerId);
    pull = {
      x: e.clientX,
      y: e.clientY,
      long: maker.body.ear,
      wide: maker.body.wide,
      angle: body.ear,
    };
  });
  ear.addEventListener('pointermove', (e) => {
    if (!pull) return;
    const dx = (e.clientX - pull.x) / scale,
      dy = (pull.y - e.clientY) / scale,
      c = Math.cos(pull.angle),
      s = Math.sin(pull.angle);
    trim(pull.long + dy * c - dx * s, pull.wide - (dx * c + dy * s) * 1.1);
  });
  for (const type of ['pointerup', 'pointercancel'])
    ear.addEventListener(type, () => {
      pull = null;
    });
  ear.addEventListener('keydown', (e) => {
    const by = (
      { ArrowUp: [6, 0], ArrowDown: [-6, 0], ArrowLeft: [0, 5], ArrowRight: [0, -5] } as Record<
        string,
        number[]
      >
    )[e.key];
    if (by) {
      e.preventDefault();
      trim(maker.body.ear + by[0], maker.body.wide + by[1]);
    }
  });
  over.addEventListener('click', () => {
    maker.body = { ...maker.body, ear: BORI.ear, wide: BORI.wide };
    maker.say('body');
    maker.wheels = { ...ROD };
    maker.hello = HELLO;
    maker.say('wheels');
    maker.say('hello');
    const edge = shift + view.middle[0] + view.width / 2 + 10,
      { start: s, piece } = track.find(edge),
      from = s + piece.line.length;
    press(0, HELLO);
    latest = first;
    track.lay(from, first);
    going = { to: from + crest(HELLO) - ROD.paw - 5 };
    glide = null;
    over.hidden = true;
    pulled = 0;
    tell(named(say.pull));
    play.focus({ preventScroll: true });
    go();
  });

  root.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse' && !calm.matches) {
      mouse = [(e.clientX / W) * 2 - 1, 1 - (e.clientY / H) * 2];
      go();
    }
  });
  maker.on((news) => {
    if (news === 'body') stage.shape(maker.body);
    if (news === 'name') {
      press(latest.stamp, latest.line);
      if (latest === first && pulled < 1) tell(named(say.pull));
    }
    if (news !== 'hello') go();
  });
  const sizes = new ResizeObserver(() => {
    layout();
    measure(0);
    paint();
  });
  sizes.observe(root);
  sizes.observe(words);
  sizes.observe(foot);
  new IntersectionObserver(([e]) => {
    shown = e.isIntersecting;
    go();
  }).observe(root);
  document.addEventListener('visibilitychange', go);
  press(0, HELLO);
  brand();
  document.fonts.ready.then(() => {
    press(latest.stamp, latest.line);
    brand();
    go();
  });
  layout();
  if (!calm.matches) {
    shift -= HELLO.length;
    going = { to: shift + HELLO.length };
  }
  measure(0);
  paint();
  tell(named(say.pull));
  root.dataset.ready = '';
  go();
  return { hello };
}
