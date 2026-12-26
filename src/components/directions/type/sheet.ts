// One sheet, shared by every letter on it. Nothing here can grow for free: a
// word that takes room takes it from the other words, a letter from its
// neighbours. The sheet is elastic, so you can feel where the room comes from.

import { appetite, glyph, supple } from './letters';
import type { Point } from './letters';

const { min, max, abs, exp, hypot, round, sin } = Math;
const clamp = (v: number, lo: number, hi: number) => min(hi, max(lo, v));

class Spring {
  v = 0;
  constructor(
    public x: number,
    public to = x,
  ) {}
  /** Stiffness as a frequency, damping as a ratio. Below one it overshoots. */
  step(dt: number, rate: number, damping: number) {
    let left = dt;
    while (left > 0) {
      const h = min(left, 1 / 180);
      this.v += (rate * rate * (this.to - this.x) - 2 * damping * rate * this.v) * h;
      this.x += this.v * h;
      left -= h;
    }
  }
  settle() {
    this.x = this.to;
    this.v = 0;
  }
}

interface Letter {
  text: string;
  /** Share of the line, all letters of a word adding up to one. */
  share: Spring;
  /** Sideways bend of the edge to the right of this letter. */
  bend: Spring;
}

export interface Row {
  word: string;
  letters: Letter[];
  /** Share of the height left for words, all words adding up to one. */
  share: Spring;
  /** The share the page last gave this word, before anyone pulled. */
  given: number;
  /** Downward bend of the edge below this word. */
  bend: Spring;
  /** Where along the edges the bends sit. */
  bendX: number;
  bendV: number;
  protected: boolean;
  /** Set once a visitor has shaped the letters of this word. */
  touched: boolean;
  panel: HTMLElement | null;
  panelHeight: Spring;
  natural: number;
  button: HTMLButtonElement;
  back: SVGRectElement;
  ink: SVGPathElement;
  cut: SVGPathElement;
  other: SVGGElement;
}

export interface Pull {
  row: number;
  letter: number;
  /** The one that gave up the most, or gained the most if this one shrank. */
  other: number;
  grew: boolean;
  axis: 'word' | 'letter';
}

interface Options {
  host: HTMLElement;
  svg: SVGSVGElement;
  gap: () => number;
  top: () => number;
  bottom: () => number;
  calm: () => boolean;
  onPull?: (pull: Pull, done: boolean) => void;
  onPress?: (row: number) => void;
  onStress?: (row: number) => void;
}

const NS = 'http://www.w3.org/2000/svg';
const make = <K extends keyof SVGElementTagNameMap>(name: K) =>
  document.createElementNS(NS, name) as SVGElementTagNameMap[K];

/** Set one share and let the others absorb the difference. */
export function give(
  shares: number[],
  index: number,
  value: number,
  least: number[],
  fixed: (i: number) => boolean,
) {
  const others = shares.map((_, i) => i).filter((i) => i !== index && !fixed(i));
  if (!others.length) return shares;
  const kept = shares.reduce((a, s, i) => (i !== index && fixed(i) ? a + s : a), 0);
  const floor = others.reduce((a, i) => a + min(least[i], shares[i]), 0);
  const target = clamp(value, min(least[index], shares[index]), 1 - kept - floor);
  const change = target - shares[index];
  const out = [...shares];
  out[index] = target;
  const room = others.map((i) => (change > 0 ? max(0, shares[i] - least[i]) : shares[i]));
  const total = room.reduce((a, b) => a + b, 0) || 1;
  others.forEach((i, k) => (out[i] = shares[i] - (change * room[k]) / total));
  return out;
}

/** Who paid for this change, or who gained from it? */
function settleUp(p: Pull, before: number[], after: number[], self: number) {
  p.grew = after[self] >= before[self];
  p.other = -1;
  let most = 0.002;
  before.forEach((share, i) => {
    const change = p.grew ? share - after[i] : after[i] - share;
    if (i !== self && change > most) {
      most = change;
      p.other = i;
    }
  });
}

export class Sheet {
  rows: Row[] = [];
  width = 0;
  height = 0;
  private running = false;
  private last = 0;
  private seen = true;
  private pull:
    | (Pull & {
        id: number;
        x: number;
        y: number;
        /** Which way pulling away from the middle of the letter points. */
        out: [number, number];
        shares: number[];
        letters: number[];
        area: number;
        moved: boolean;
        sideways: boolean;
        button: HTMLButtonElement;
      })
    | null = null;
  stress = -1;

  constructor(private o: Options) {
    new ResizeObserver(() => this.measure()).observe(o.host);
    new IntersectionObserver(([e]) => {
      this.seen = e.isIntersecting;
      if (this.seen) this.wake();
    }).observe(o.host);
  }

  /** Put words on the sheet. Buttons carry the words for people and for keys. */
  set(words: string[], buttons: HTMLButtonElement[], panels: (HTMLElement | null)[] = []) {
    this.o.svg.replaceChildren();
    this.stress = -1;
    this.pull = null;
    this.rows = words.map((word, i) => {
      const group = make('g');
      const [back, ink, cut, other] = [make('rect'), make('path'), make('path'), make('g')];
      back.setAttribute('class', 'back');
      ink.setAttribute('class', 'ink');
      cut.setAttribute('class', 'cut');
      other.setAttribute('class', 'ink');
      group.append(back, ink, other, cut);
      this.o.svg.append(group);
      const letters = [...word];
      const hunger = letters.map(appetite);
      const total = hunger.reduce((a, b) => a + b, 0) || 1;
      const row: Row = {
        word,
        letters: letters.map((text, k) => ({
          text,
          share: new Spring(hunger[k] / total),
          bend: new Spring(0),
        })),
        share: new Spring(1 / words.length),
        given: 0,
        bend: new Spring(0),
        bendX: 0,
        bendV: 0.5,
        protected: false,
        touched: false,
        panel: panels[i] ?? null,
        panelHeight: new Spring(0),
        natural: 0,
        button: buttons[i],
        back,
        ink,
        cut,
        other,
      };
      this.listen(row, i);
      return row;
    });
    this.measure();
  }

  // -------------------------------------------------------------- arrangement
  /** Small enough to feel squeezed, large enough to stay readable. */
  private least() {
    const area = max(1, this.wordArea(true));
    return this.rows.map((r) => {
      const wide = (0.1 * this.width) / r.letters.length;
      return min(0.8 / this.rows.length, max(this.width < 700 ? 30 : 42, wide) / area);
    });
  }

  private narrowest(row: Row) {
    const px = max(this.width < 700 ? 20 : 30, 0.2 * row.share.to * this.wordArea(true));
    return row.letters.map(() => min(0.6 / row.letters.length, px / this.width));
  }

  private wordArea(final = false) {
    const used = this.rows.reduce((a, r) => a + (final ? r.panelHeight.to : r.panelHeight.x), 0);
    return max(60, this.height - this.o.top() - this.o.bottom() - used);
  }

  /** Ask for heights in any unit. Protected words keep what they have. */
  arrange(wants: number[], instantly = false) {
    const least = this.least();
    const held = this.rows.reduce((a, r) => a + (r.protected ? r.share.to : 0), 0);
    const free = this.rows.map((r, i) => (r.protected ? 0 : max(0.001, wants[i])));
    const total = free.reduce((a, b) => a + b, 0);
    let shares = this.rows.map((r, i) =>
      r.protected ? r.share.to : (free[i] / total) * (1 - held),
    );
    // Nobody is squeezed below what can still be read.
    for (let pass = 0; pass < 3; pass++) {
      const short = shares.map((s, i) =>
        !this.rows[i].protected && s < least[i] ? least[i] - s : 0,
      );
      const need = short.reduce((a, b) => a + b, 0);
      if (need < 1e-5) break;
      const slack = shares.map((s, i) => (this.rows[i].protected ? 0 : max(0, s - least[i])));
      const rich = slack.reduce((a, b) => a + b, 0) || 1;
      shares = shares.map((s, i) => s + short[i] - (need * slack[i]) / rich);
    }
    this.rows.forEach((r, i) => {
      r.share.to = r.given = shares[i];
      if (instantly || this.o.calm()) r.share.settle();
    });
    this.wake();
  }

  /** A protected word gets back what the page gave it. The others pay instead. */
  protect(index: number, on: boolean) {
    const row = this.rows[index];
    row.protected = on;
    row.ink.parentElement!.classList.toggle('protected', on);
    if (!on) return;
    const given = this.rows.map((r) => r.given);
    row.share.to = max(row.share.to, row.given, 1 / this.rows.length);
    this.arrange(this.rows.map((r) => r.share.to));
    this.rows.forEach((r, i) => (r.given = given[i]));
    this.nudge(index, 260);
  }

  /** Give each letter of a word its own room. Skips words shaped by hand. */
  spread(index: number, wants: (letter: string, k: number) => number, force = false) {
    const row = this.rows[index];
    if (row.touched && !force) return;
    const w = row.letters.map((l, k) => max(0.05, wants(l.text, k)));
    const total = w.reduce((a, b) => a + b, 0) || 1;
    row.letters.forEach((l, k) => {
      l.share.to = w[k] / total;
      if (this.o.calm()) l.share.settle();
    });
    this.wake();
  }

  /** Open the text that belongs to one word, close the others. */
  open(index: number) {
    this.stress = index;
    this.rows.forEach((r, i) => {
      r.panelHeight.to = i === index && r.panel ? r.natural : 0;
      if (this.o.calm()) r.panelHeight.settle();
      if (r.panel) r.panel.classList.toggle('open', i === index);
      r.button.setAttribute('aria-pressed', String(i === index));
    });
    this.wake();
  }

  /** A small push, so that a change is felt across the whole sheet. */
  nudge(index: number, force: number) {
    if (this.o.calm()) return;
    const r = this.rows[index];
    r.bendX = this.width * 0.5;
    r.bend.v += force;
    this.wake();
  }

  /** Pull on one letter and let go, to show that it can be done. */
  tug(index: number, letter: number, force: number) {
    if (this.o.calm() || this.pull) return;
    const l = this.rows[index]?.letters[letter];
    if (!l) return;
    this.rows[index].bendV = 0.5;
    l.bend.v += force;
    this.wake();
  }

  measure() {
    const r = this.o.host.getBoundingClientRect();
    this.width = r.width;
    this.height = r.height;
    this.o.svg.setAttribute('viewBox', `0 0 ${round(r.width)} ${round(r.height)}`);
    for (const row of this.rows) {
      if (!row.panel) continue;
      row.natural = (row.panel.firstElementChild as HTMLElement).offsetHeight;
      if (row.panelHeight.to > 0) row.panelHeight.to = row.natural;
      if (this.o.calm()) row.panelHeight.settle();
    }
    this.wake();
  }

  // -------------------------------------------------------------------- hands
  private letterAt(row: Row, x: number) {
    let left = 0;
    for (let k = 0; k < row.letters.length; k++) {
      const w = row.letters[k].share.x * this.width;
      // A hand on a space takes the letter after it.
      if (row.letters[k].text !== ' ' && (x < left + w || k === row.letters.length - 1))
        return { k, at: clamp((x - left) / w, 0, 1) };
      left += w;
    }
    return { k: 0, at: 0.5 };
  }

  private listen(row: Row, index: number) {
    const { button } = row;
    button.onpointerdown = (e) => {
      if (e.button !== 0) return;
      const box = this.o.host.getBoundingClientRect();
      const { k, at } = this.letterAt(row, e.clientX - box.left);
      const b = button.getBoundingClientRect();
      const v = clamp((e.clientY - b.top) / max(1, b.height), 0, 1);
      row.bendV = v;
      row.bendX = e.clientX - box.left;
      this.pull = {
        id: e.pointerId,
        row: index,
        letter: k,
        axis: 'word',
        other: -1,
        grew: true,
        x: e.clientX,
        y: e.clientY,
        out: [at < 0.5 ? -1 : 1, v < 0.5 ? -1 : 1],
        shares: this.rows.map((r) => r.share.to),
        letters: row.letters.map((l) => l.share.to),
        area: this.wordArea(),
        moved: false,
        sideways: e.pointerType === 'touch',
        button,
      };
      if (e.pointerType !== 'touch') button.setPointerCapture(e.pointerId);
      button.classList.add('held');
    };
    button.onpointermove = (e) => {
      const p = this.pull;
      if (!p || p.id !== e.pointerId) return;
      const [dx, dy] = [e.clientX - p.x, e.clientY - p.y];
      if (!p.moved) {
        if (hypot(dx, p.sideways ? 0 : dy) < 5) return;
        p.moved = true;
        if (p.sideways) button.setPointerCapture(e.pointerId);
      }
      this.drag(p, dx, p.sideways ? 0 : dy, e.clientX);
    };
    const end = (e: PointerEvent) => {
      const p = this.pull;
      if (!p || p.id !== e.pointerId) return;
      button.classList.remove('held');
      this.pull = null;
      for (const r of this.rows) {
        r.bend.to = 0;
        for (const l of r.letters) l.bend.to = 0;
      }
      this.wake();
      if (p.moved) this.o.onPull?.(p, true);
    };
    button.onpointerup = end;
    button.onpointercancel = end;
    button.onclick = (e) => {
      // A pull ends in a click too. Only a press without movement counts.
      if (e.detail > 0 && button.dataset.pulled) {
        delete button.dataset.pulled;
        return;
      }
      this.o.onPress?.(index);
    };
  }

  private drag(p: NonNullable<Sheet['pull']>, dx: number, dy: number, clientX: number) {
    p.button.dataset.pulled = '1';
    const row = this.rows[p.row];
    const box = this.o.host.getBoundingClientRect();
    row.bendX = clientX - box.left;

    // Sideways: the letter against the rest of its word.
    const grow = (dx * p.out[0]) / this.width;
    const letters = give(
      p.letters,
      p.letter,
      p.letters[p.letter] + grow,
      this.narrowest(row),
      (i) => row.letters[i].text === ' ',
    );
    row.letters.forEach((l, k) => (l.share.to = letters[k]));
    if (abs(dx) > 6) row.touched = true;
    const edge = p.out[0] > 0 ? p.letter : p.letter - 1;
    row.letters.forEach((l, k) => {
      l.bend.to = k === edge && k < row.letters.length - 1 ? clamp(dx * 0.42, -90, 90) : 0;
    });

    // Up and down: the word against the rest of the sentence.
    const rows = give(
      p.shares,
      p.row,
      p.shares[p.row] + (dy * p.out[1]) / p.area,
      this.least(),
      (i) => this.rows[i].protected,
    );
    this.rows.forEach((r, i) => (r.share.to = rows[i]));
    const below = p.out[1] > 0 ? p.row : p.row - 1;
    this.rows.forEach((r, i) => {
      r.bend.to = i === below && i < this.rows.length - 1 ? clamp(dy * 0.4, -80, 80) : 0;
      if (i === below) r.bendX = row.bendX;
    });

    p.axis = abs(dy) >= abs(dx) * 0.8 ? 'word' : 'letter';
    if (p.axis === 'word') settleUp(p, p.shares, rows, p.row);
    else settleUp(p, p.letters, letters, p.letter);

    const tallest = rows.indexOf(max(...rows));
    if (tallest !== this.stress && rows[tallest] > (rows[this.stress] ?? 0) * 1.06) {
      this.o.onStress?.(tallest);
    }
    this.o.onPull?.(p, false);
    this.wake();
  }

  /** The same moves by key. Returns what they did, for the account. */
  press(index: number, letter: number, wider: number, taller: number): Pull {
    const row = this.rows[index];
    const before = this.rows.map((r) => r.share.to);
    const letters = row.letters.map((l) => l.share.to);
    const p: Pull = { row: index, letter, axis: taller ? 'word' : 'letter', other: -1, grew: true };
    let after = taller ? before : letters;
    if (taller) {
      after = give(
        before,
        index,
        before[index] + taller,
        this.least(),
        (i) => this.rows[i].protected,
      );
      this.rows.forEach((r, i) => (r.share.to = after[i]));
    } else {
      row.touched = true;
      after = give(
        letters,
        letter,
        letters[letter] + wider,
        this.narrowest(row),
        (i) => row.letters[i].text === ' ',
      );
      row.letters.forEach((l, k) => (l.share.to = after[k]));
    }
    settleUp(p, taller ? before : letters, after, taller ? index : letter);
    if (this.o.calm()) {
      this.rows.forEach((r) => {
        r.share.settle();
        r.letters.forEach((l) => l.share.settle());
      });
    }
    this.wake();
    return p;
  }

  // ------------------------------------------------------------------ picture
  wake() {
    if (this.running || !this.seen) return;
    this.running = true;
    this.last = performance.now();
    requestAnimationFrame((t) => this.frame(t));
  }

  private frame(now: number) {
    const dt = clamp((now - this.last) / 1000, 0.001, 0.04);
    this.last = now;
    let busy = this.pull !== null;
    const held = this.pull !== null;
    const run = (s: Spring, rate: number, damping: number, rest: number) => {
      if (this.o.calm()) return s.settle();
      s.step(dt, rate, damping);
      if (abs(s.to - s.x) < rest && abs(s.v) < rest * 12) s.settle();
      else busy = true;
    };
    for (const r of this.rows) {
      const before = r.share.x;
      run(r.share, held ? 34 : 13, held ? 1 : 0.74, 1e-5);
      run(r.panelHeight, 14, 0.95, 0.05);
      // An edge that moves fast lags behind in the middle.
      if (!held && !this.o.calm()) r.bend.v -= (r.share.x - before) * 1500;
      run(r.bend, 17, 0.3, 0.05);
      for (const l of r.letters) {
        run(l.share, held ? 34 : 12, held ? 1 : 0.7, 1e-5);
        run(l.bend, 18, 0.28, 0.05);
      }
    }
    this.paint();
    if (busy && this.seen) requestAnimationFrame((t) => this.frame(t));
    else this.running = false;
  }

  /** The outline of every letter, as path data for one word. */
  outlines(index: number, y0: number, y1: number) {
    const row = this.rows[index];
    const gap = this.o.gap();
    const W = this.width;
    const above = index > 0 ? this.rows[index - 1] : null;
    // An edge can only bend into room that is there, and never into text.
    const area = this.wordArea();
    const across = (upper: Row, lower: Row | undefined) => {
      if (!lower || upper.panelHeight.x > 1) return 0;
      const room = 0.4 * area * min(upper.share.x, lower.share.x);
      return clamp(upper.bend.x, -room, room);
    };
    const top = above ? across(above, row) : 0;
    const bottom = across(row, this.rows[index + 1]);
    const spread = max(140, W * 0.24);
    const swell = (x: number, at: number, a: number) =>
      abs(a) < 0.2 ? 0 : a * exp(-(((x - at) / spread) ** 2));
    const waist = (v: number, a: number) =>
      abs(a) < 0.2 ? 0 : a * exp(-(((v - row.bendV) / 0.46) ** 2));
    const [a, b] = [y0 + gap / 2, y1 - gap / 2];
    const total = row.letters.reduce((s, l) => s + l.share.x, 0) || 1;
    const usable = W - gap;
    let ink = '';
    let cut = '';
    let left = gap / 2;
    const others: { text: string; x: number; w: number }[] = [];
    row.letters.forEach((letter, k) => {
      const w = (letter.share.x / total) * usable;
      const [x0, x1] = [left + gap / 2, left + w - gap / 2];
      left += w;
      const cw = max(2, x1 - x0);
      const ch = max(2, b - a);
      const g = glyph(letter.text, cw, ch);
      if (!g) {
        others.push({ text: letter.text, x: x0, w: cw });
        return;
      }
      const sideBend = (l: Letter, r: Letter | undefined) => {
        if (!l || !r) return 0;
        const room = 0.4 * usable * min(l.share.x, r.share.x);
        return clamp(l.bend.x, -room, room);
      };
      const leftBend = sideBend(row.letters[k - 1], letter);
      const rightBend = sideBend(letter, row.letters[k + 1]);
      const straight =
        abs(leftBend) < 0.2 && abs(rightBend) < 0.2 && abs(top) < 0.2 && abs(bottom) < 0.2;
      const place = ([px, py]: Point): string => {
        const [u, v] = [px / cw, py / ch];
        const l = x0 + waist(v, leftBend);
        const r = x1 + waist(v, rightBend);
        const x = l + (r - l) * u;
        const t = a + swell(x, above?.bendX ?? 0, top);
        const d = b + swell(x, row.bendX, bottom);
        return `${x.toFixed(1)} ${(t + (d - t) * v).toFixed(1)}`;
      };
      const path = (c: Point[]) => 'M' + (straight ? c : supple(c)).map(place).join('L') + 'Z';
      ink += g.ink.map(path).join('');
      cut += g.cut.map(path).join('');
    });
    return { ink, cut, others };
  }

  private paint() {
    const area = this.wordArea();
    const total = this.rows.reduce((a, r) => a + r.share.x, 0) || 1;
    let y = this.o.top();
    this.rows.forEach((row, i) => {
      const h = (row.share.x / total) * area;
      const { ink, cut, others } = this.outlines(i, y, y + h);
      row.ink.setAttribute('d', ink);
      row.cut.setAttribute('d', cut);
      this.foreign(row, others, y, h);
      const gap = this.o.gap();
      row.back.setAttribute('x', String(gap / 2));
      row.back.setAttribute('y', (y + gap / 2 - 0.5).toFixed(1));
      row.back.setAttribute('width', String(max(0, this.width - gap)));
      row.back.setAttribute('height', max(0, h - gap + 1).toFixed(1));
      row.button.style.transform = `translateY(${y.toFixed(1)}px)`;
      row.button.style.height = `${max(24, h).toFixed(1)}px`;
      y += h;
      if (row.panel) {
        const p = row.panelHeight.x;
        row.panel.style.transform = `translateY(${y.toFixed(1)}px)`;
        row.panel.style.height = `${max(0, p).toFixed(1)}px`;
        row.panel.style.visibility = p > 2 ? 'visible' : 'hidden';
        y += p;
      }
    });
  }

  /** Letters outside the drawn alphabet keep their own shape, stretched to fit. */
  private foreign(
    row: Row,
    others: { text: string; x: number; w: number }[],
    y: number,
    h: number,
  ) {
    while (row.other.childElementCount > others.length) row.other.lastElementChild!.remove();
    const gap = this.o.gap();
    others.forEach((o, i) => {
      let el = row.other.children[i] as SVGTextElement | undefined;
      if (!el) {
        el = make('text');
        el.setAttribute('font-size', '100');
        el.setAttribute('font-weight', '900');
        row.other.append(el);
      }
      if (el.textContent !== o.text) el.textContent = o.text;
      const b = inkOf(o.text, getComputedStyle(el).fontFamily);
      const k = [o.w / b.w, max(1, h - gap) / b.h].map((v) => v.toFixed(3));
      const at = [o.x, y + gap / 2].map((v) => v.toFixed(1));
      el.setAttribute('transform', `translate(${at}) scale(${k}) translate(${[-b.x, b.up]})`);
    });
  }
}

/** Where the ink of a letter really is, in a font of size 100. */
const measured = new Map<string, { x: number; up: number; w: number; h: number }>();
let pen: CanvasRenderingContext2D | null = null;
function inkOf(text: string, family: string) {
  let b = measured.get(text);
  if (!b) {
    pen ??= document.createElement('canvas').getContext('2d')!;
    pen.font = `900 100px ${family}`;
    const m = pen.measureText(text);
    b = {
      x: round(-m.actualBoundingBoxLeft),
      up: round(m.actualBoundingBoxAscent),
      w: max(6, m.actualBoundingBoxLeft + m.actualBoundingBoxRight),
      h: max(6, m.actualBoundingBoxAscent + m.actualBoundingBoxDescent),
    };
    measured.set(text, b);
  }
  return b;
}

/** A lively but repeatable rhythm for the letters of one word. */
export const rhythm =
  (word: number, scene: number, strength: number) => (letter: string, k: number) =>
    appetite(letter) *
    (letter === ' ' ? 1 : 1 + strength * sin(k * 2.17 + scene * 1.9 + word * 1.3));
