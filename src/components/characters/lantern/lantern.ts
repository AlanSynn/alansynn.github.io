// The page around the clearing: the light in the visitor's hand, the two weights, and what the page says about it.
import { Play, calm, noseOf } from '../meeting/perform';
import { between, clamp, ease, long, mix, sub, type V3 } from '../stage/math';
import { BOTH, HOME, LanternFilm, PLANE, type Said } from './film';
import type { Name } from './insides';
import { shelf } from './shelf';
import { temper } from './temper';

const play = new Play<LanternFilm>(document.querySelector<HTMLElement>('[data-film]')!);
const { root, stage, words } = play;
const lamp = play.find('lamp');
const handles = Object.fromEntries(
  BOTH.map((who) => [who, root.querySelector<HTMLElement>(`[data-weight="${who}"]`)!]),
) as Record<Name, HTMLElement>;
const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (_, key) => String(values[key]));
const short = (seconds: number) => seconds.toFixed(1);

if (await play.open((painter, cast) => new LanternFilm(painter, cast))) {
  const { film } = play;
  type Spot = [number, number];
  /** Where the hand is while it has the light, and how far from there the light is, on the screen. */
  let hand: Spot | null = null;
  let grip: Spot = [0, 0];
  /** Where the light goes by itself, and whether it hangs somewhere without a hand. */
  let glide: { from: V3; to: V3; t: number; long: number } | null = null;
  let free = false;
  let start: V3 = [0.62, 1.05, PLANE];
  let time = 0;
  const keys = new Set<string>();
  const looked: Record<Name, number> = { bori: 0, mo: 0 };
  const seen: Record<Name, boolean> = { bori: false, mo: false };
  const moved: Record<Name, boolean> = { bori: false, mo: false };
  let dragging: Name | null = null;
  let met = false;
  /** What the last meeting left open. It is still the question when the two of them part. */
  let open = '';

  /** Halfway between the place where a paw rests and the place where a nose does. */
  const halfway = (): V3 => {
    const [x, y] = between([HOME - 0.4, 0.45, 0], film.mo.home, 0.54);
    return [x, y, PLANE];
  };
  const take = () => {
    if (!play.used) play.begin();
    film.held = null;
    film.aside = false;
  };
  /** Takes hold of the light where it is, so that it does not jump. */
  const hold = (at: Spot) => {
    take();
    const [u, v] = film.view.place(film.want);
    grip = [u - at[0], v - at[1]];
    hand = at;
    glide = null;
    free = false;
  };
  const held = () => film.view.reach(hand![0] + grip[0], hand![1] + grip[1], [0, 0, PLANE]);
  const let_ = () => {
    if (hand) film.want = held();
    hand = null;
  };
  /** Brings the light closer to the hand that has it. */
  const closer = (by: number) => {
    const k = Math.max(0, 1 - by / Math.max(Math.hypot(...grip), 1e-3));
    grip = [grip[0] * k, grip[1] * k];
  };
  /** Takes the light somewhere without startling anybody, and leaves it there. */
  const carry = (to: V3) => {
    const from = film.want;
    hand = null;
    free = true;
    film.aside = !film.between_(to);
    // Whoever asks twice for the same place does not make it start again.
    if (glide && long(sub(glide.to, to)) < 0.2) {
      glide.to = to;
      return;
    }
    glide = {
      from,
      to,
      t: 0,
      long: Math.max(0.7, long(sub(to, from)) / 0.52) / (film.aside ? 2 : 1),
    };
  };

  play.arrange = () => {
    film.settle(noseOf(play.marks[0]));
    const style = getComputedStyle(play.marks[0]);
    film.reach = +style.getPropertyValue('--reach');
    film.hang = +style.getPropertyValue('--hang');
    const [x, y] = style.getPropertyValue('--start').trim().split(/\s+/).map(Number);
    start = [x, y, PLANE];
    if (!play.used) film.want = start;
  };
  play.arrange();
  film.begin_(start);

  play.before = (seconds) => {
    time += seconds;
    const { view } = film;
    if (keys.size) {
      const k = 0.62 * seconds;
      const [x, y] = film.want;
      film.want = [
        x + (+keys.has('ArrowRight') - +keys.has('ArrowLeft')) * k,
        y + (+keys.has('ArrowUp') - +keys.has('ArrowDown')) * k,
        PLANE,
      ];
    } else if (hand) {
      // A light that comes to the mouse from somewhere else comes slowly enough for everybody.
      const unit = play.marks[0].offsetWidth;
      if (!tap && !lifted)
        closer(seconds * Math.min(0.6 * unit, 0.1 * unit + 0.8 * Math.hypot(...grip)));
      film.want = held();
    } else if (glide) {
      if (film.held) glide.to = place(film.held);
      glide.t += seconds / glide.long;
      film.want = between(glide.from, glide.to, ease(0, 1, glide.t));
      if (glide.t >= 1) glide = null;
    } else if (film.held) film.want = place(film.held);
    else if (film.aside) film.aside = false;
    else if (!play.used && !calm.matches)
      film.want = [
        start[0] + 0.05 * Math.sin(time * 0.8),
        start[1] + 0.02 * Math.sin(time * 1.3),
        PLANE,
      ];
    // The light stays in the picture and above the ground.
    const [[left, top], [right]] = [
      view.reach(0, 0, [0, 0, PLANE]),
      view.reach(play.width, 0, [0, 0, PLANE]),
    ];
    film.want = [
      clamp(film.want[0], left + 0.05, right - 0.05),
      clamp(film.want[1], 0.14, top - 0.05),
      PLANE,
    ];
  };

  play.after = (seconds) => {
    const { view } = film;
    const spot = view.place(film.place_);
    const flame = view.place(film.flame);
    play.put(lamp, [(spot[0] + flame[0]) / 2, (spot[1] + flame[1]) / 2]);
    const unit = view.place([0, 0, PLANE])[0] - view.place([-1, 0, PLANE])[0];
    for (const who of BOTH) {
      const { at, way } = film.weightAt(who);
      const [x, y] = view.place(at);
      const [u, v] = view.place([at[0] + way[0] * 0.1, at[1] + way[1] * 0.1, at[2] + way[2] * 0.1]);
      const handle = handles[who];
      play.put(handle, [x, y]);
      handle.style.setProperty('--x', `${x.toFixed(0)}px`);
      const angle = Math.atan2(v - y, u - x);
      handle.style.setProperty('--way', `${angle.toFixed(3)}rad`);
      // What it says stands beside the rail, on the side where the other one is.
      const side = who === 'mo' ? Math.abs(Math.sin(angle)) : -Math.abs(Math.sin(angle));
      handle.style.setProperty('--nx', side.toFixed(3));
      handle.style.setProperty('--ny', (-Math.cos(angle)).toFixed(3));
      // A weight can only be held where the light is, and by somebody who is not busy with the other one.
      const off = Math.hypot(x - spot[0], y - spot[1]) / unit;
      const free = film.dawn < 0.2 && film.minds[who].state === 'waiting';
      const lit = dragging === who || (free && off < film.bare * 0.86);
      handle.toggleAttribute('data-lit', lit);
      // Only somebody who stays there wants to hear about it.
      looked[who] = lit && !dragging && !glide && play.used ? looked[who] + seconds : 0;
      if (looked[who] > 0.45 && !seen[who] && (who === 'mo' || seen.mo || met)) {
        seen[who] = true;
        play.say(words[`look_${who}`]);
      }
      tell(who);
    }
    root.toggleAttribute('data-free', free);
  };
  /** What a weight does, next to it and for whoever listens to the page. */
  const told: Record<Name, string> = { bori: '', mo: '' };
  const tell = (who: Name) => {
    const now = String(Math.round(film.weights[who] * 100));
    if (told[who] === now) return;
    told[who] = now;
    const seconds = short(temper(film.weights[who]).patience);
    const handle = handles[who];
    handle.querySelector('b')!.textContent = fill(words.tag, { seconds });
    handle.ariaValueNow = now;
    handle.ariaValueText = fill(words.waits, { seconds });
  };

  // A mouse is the light, unless the light was left somewhere: then the mouse has to touch it again. A finger takes the
  // light along wherever it swipes sideways, or taps where the light should go, and can still scroll the page.
  let tap: Spot | null = null;
  let lifted = false;
  const mouse = (e: PointerEvent) => e.pointerType === 'mouse';
  stage.addEventListener('pointermove', (e) => {
    if (dragging || lifted) return;
    const at = play.here(e);
    if (!mouse(e)) {
      if (tap && !hand && Math.abs(at[0] - tap[0]) > Math.max(10, Math.abs(at[1] - tap[1])))
        hold(at);
      if (tap && hand) hand = at;
      return;
    }
    if (film.dawn > 0.6) film.stroke(...at);
    else film.calm();
    if (free && (glide || e.target !== lamp)) return;
    if (!hand) hold(at);
    else closer(0.3 * Math.hypot(at[0] - hand[0], at[1] - hand[1]));
    hand = at;
  });
  stage.addEventListener('pointerleave', (e) => {
    film.calm();
    if (mouse(e) && !dragging) let_();
  });
  stage.addEventListener('pointerdown', (e) => {
    if (free || !mouse(e)) tap = play.here(e);
  });
  stage.addEventListener('pointerup', () => {
    if (tap && !hand) {
      take();
      const who = BOTH.find((name) => {
        const [x, y] = film.view.place(film.weightAt(name).at);
        return Math.hypot(x - tap![0], y - tap![1]) < 0.3 * play.marks[0].offsetWidth;
      });
      if (who) look(who);
      else carry(film.view.reach(tap[0], tap[1], [0, 0, PLANE]));
    } else if (tap) let_();
    tap = null;
  });
  stage.addEventListener('pointercancel', () => {
    if (tap) let_();
    tap = null;
  });
  play.drag(
    lamp,
    (at, e) => {
      e.stopPropagation();
      hold(at);
      if (mouse(e)) return false;
      lifted = true;
    },
    (at) => {
      // Under a finger nobody could see the place it shows.
      grip[1] = mix(grip[1], Math.min(grip[1], -34), 0.12);
      hand = at;
    },
    () => {
      let_();
      lifted = false;
    },
  );
  lamp.addEventListener('keydown', (e) => {
    if (!e.key.startsWith('Arrow')) return;
    e.preventDefault();
    take();
    let_();
    glide = null;
    free = true;
    keys.add(e.key);
  });
  lamp.addEventListener('keyup', (e) => keys.delete(e.key));
  lamp.addEventListener('blur', () => keys.clear());

  const place = (who: Name): V3 => {
    const { at } = film.weightAt(who);
    return [at[0], at[1] - 0.06, PLANE];
  };
  /** Takes the light to a weight, and along with it when its owner moves. */
  const look = (who: Name) => {
    film.held = who;
    carry(place(who));
  };
  const slid = (who: Name) => {
    moved[who] = seen[who] = true;
    play.say(fill(words[`slid_${who}`], { seconds: short(temper(film.weights[who]).patience) }));
    shelf.put(film.weights);
  };
  for (const who of BOTH) {
    const handle = handles[who];
    let off: [number, number] = [0, 0];
    let before = 0;
    play.drag(
      handle,
      ([x, y], e) => {
        e.stopPropagation();
        take();
        const [u, v] = film.view.place(film.weightAt(who).at);
        off = [u - x, v - y];
        // The light goes where the weight goes.
        dragging = film.held = who;
        hand = glide = null;
        before = film.weights[who];
      },
      ([x, y]) => {
        film.slide(who, x + off[0], y + off[1]);
        tell(who);
      },
      () => {
        dragging = film.held = null;
        if (Math.abs(film.weights[who] - before) > 0.01) slid(who);
      },
    );
    handle.addEventListener('focus', () => {
      if (!dragging && handle.matches(':focus-visible')) {
        take();
        look(who);
      }
    });
    handle.addEventListener('blur', () => {
      if (film.held === who) film.held = null;
    });
    handle.addEventListener('keydown', (e) => {
      const step = { ArrowRight: 0.05, ArrowUp: 0.05, ArrowLeft: -0.05, ArrowDown: -0.05 }[e.key];
      const to = e.key === 'Home' ? 0 : e.key === 'End' ? 1 : step && film.weights[who] + step;
      if (to === undefined) return;
      e.preventDefault();
      take();
      film.held = who;
      film.weights[who] = clamp(to, 0, 1);
      hand = null;
      free = true;
      slid(who);
    });
  }

  play.find('hold').addEventListener('click', () => {
    take();
    carry(halfway());
  });
  play.find('swap').addEventListener('click', () => {
    take();
    const { bori, mo } = film.weights;
    Object.assign(film.weights, { bori: mo, mo: bori });
    moved.bori = moved.mo = true;
    shelf.put(film.weights);
    open = '';
    play.say(words.swapped);
    if (film.met) carry(start);
  });
  // The drawing further down the page holds the same two weights.
  shelf.on((weights) => {
    for (const who of BOTH) moved[who] ||= film.weights[who] !== weights[who];
    Object.assign(film.weights, weights);
  });

  film.onsaid = ({ what, who, seconds, light }: Said) => {
    if (!play.used) return;
    if (what === 'startled') play.say(words[`${light ? 'fast' : 'loom'}_${who}`]);
    else if (what === 'left') play.say(words[`far_${who}`]);
    else if (what === 'parted' && open) play.say(open);
    else if (what === 'met') {
      met = true;
      const values = { bori: short(seconds.bori), mo: short(seconds.mo) };
      const first: Name = seconds.bori < seconds.mo ? 'bori' : 'mo';
      const same = Math.abs(seconds.bori - seconds.mo) < 0.35;
      open =
        !moved.mo && first === 'bori' && !same
          ? words.why_mo
          : moved.bori
            ? words.more
            : words.why_bori;
      // Somebody who had the light right away did not come to it.
      const text = seconds[first] < 0.1 ? `to_${first}` : same ? 'same' : `first_${first}`;
      play.say(fill(words[text], values), open, 4600);
    }
  };
  play.say(words.hint);
  play.start();
}
