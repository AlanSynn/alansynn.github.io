// Scroll reads the sentence aloud, one stress at a time. Hands interrupt.
import { appetite, glyph } from './letters';
import { Sheet, rhythm } from './sheet';
import type { Pull } from './sheet';
import { OPENING } from './still';

const { max, min, round, sin } = Math;
const COLORS = ['0', '1', '2', '3', '4', '5', '6'];

type Say = Record<string, string>;

/** The line that says who took room, who gave it, and lets you protect them. */
function account(root: HTMLElement, sheet: Sheet, say: Say, invite: () => string) {
  const line = root.querySelector<HTMLElement>('[data-says]')!;
  const protect = root.querySelector<HTMLButtonElement>('[data-protect]')!;
  let payer = -1;
  const write = (text: string, word = '', other = '') => {
    const full = text.replace('{word}', () => word).replace('{other}', () => other);
    if (line.textContent !== full) line.textContent = full;
  };
  const name = (row: number) => sheet.rows[row].word;
  /** The word to act on: the one under protection, or else the last to pay. */
  const target = () => {
    const guarded = sheet.rows.findIndex((r) => r.protected);
    return guarded >= 0 ? guarded : payer;
  };

  const show = () => {
    const row = target();
    protect.hidden = row < 0;
    if (row >= 0) {
      const text = sheet.rows[row].protected ? say.release : say.protect;
      protect.textContent = text.replace('{word}', () => name(row));
    }
  };
  protect.addEventListener('click', () => {
    const row = target();
    if (row < 0) return;
    sheet.protect(row, !sheet.rows[row].protected);
    if (sheet.rows[row].protected) write(say.protected, name(row));
    else write(invite());
    payer = -1;
    show();
  });

  return {
    tell(p: Pull) {
      if (p.other < 0) return;
      const { letters } = sheet.rows[p.row];
      const [self, other] =
        p.axis === 'word'
          ? [name(p.row), name(p.other)]
          : [letters[p.letter].text, letters[p.other].text];
      write(p.grew ? (self === other ? say.tookTwin : say.took) : say.gave, self, other);
      const paid = p.axis === 'word' && p.grew && !sheet.rows[p.other].protected;
      payer = paid ? p.other : -1;
      show();
    },
    /** Name the letter that the keys will change. */
    choose: (letter: string) => write(say.chosen, letter),
    clear() {
      payer = -1;
      write(invite());
      show();
    },
  };
}

/** A word of one or two letters shares a line with a neighbour. */
function lines(words: string[]) {
  const size = (w: string) =>
    [...w].reduce((a, letter) => a + (glyph(letter, 9, 9) || letter === ' ' ? 1 : 2), 0);
  const out: string[] = [];
  for (const word of words) {
    const last = out[out.length - 1];
    const short = last !== undefined && size(last.slice(last.lastIndexOf(' ') + 1)) < 3;
    if (short && size(last) < 9) out[out.length - 1] += ' ' + word;
    else out.push(word);
  }
  const [end, before] = [out[out.length - 1], out[out.length - 2]];
  if (before && size(end) < 3 && size(before) < 9) out.splice(-2, 2, `${before} ${end}`);
  return out;
}

/** Letters by key: left and right choose, Shift with them stretches. */
function keys(
  sheet: Sheet,
  row: number,
  button: HTMLButtonElement,
  { choose }: { choose: (letter: string) => void },
  tell: (p: Pull) => void,
) {
  let letter = 0;
  button.addEventListener('keydown', (e) => {
    const count = sheet.rows[row].letters.length;
    const sideways = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    const taller = e.key === 'ArrowUp' ? 1 : e.key === 'ArrowDown' ? -1 : 0;
    if (!sideways && !taller) return;
    e.preventDefault();
    if (taller) tell(sheet.press(row, letter, 0, taller * 0.05));
    else if (e.shiftKey) tell(sheet.press(row, letter, sideways * 0.03, 0));
    else {
      do letter = (letter + sideways + count) % count;
      while (sheet.rows[row].letters[letter].text === ' ');
      choose(sheet.rows[row].letters[letter].text);
      // It also swells for a moment.
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        sheet.rows[row].letters[letter].share.v += 0.35;
        sheet.wake();
      }
    }
  });
}

export function start(root: HTMLElement) {
  const $ = <T extends Element>(selector: string) => root.querySelector<T>(selector)!;
  const say = JSON.parse(root.dataset.say!) as Say;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(pointer: fine)');
  const invite = () => (fine.matches ? say.pull : say.tap);
  const gap = () => (innerWidth < 700 ? 5 : 7);

  // ------------------------------------------------------------ the sentence
  const track = $<HTMLElement>('[data-track]');
  const stage = $<HTMLElement>('[data-stage]');
  const foot = $<HTMLElement>('[data-foot]');
  const strip = $<HTMLElement>('[data-account]');
  const reset = strip.querySelector<HTMLButtonElement>('[data-reset]')!;
  const header = document.querySelector<HTMLElement>('body > header');
  const buttons = [...stage.querySelectorAll<HTMLButtonElement>('[data-word]')];
  const panels = [...stage.querySelectorAll<HTMLElement>('[data-panel]')];
  let scene = -1;
  let footOpen = 1;

  const sheet: Sheet = new Sheet({
    host: stage,
    svg: $<SVGSVGElement>('[data-sheet]'),
    gap,
    top: () => max(0, header ? header.getBoundingClientRect().bottom : 0),
    bottom: () => strip.offsetHeight + footHeight(),
    calm: () => calm.matches,
    onPull(p, done) {
      book.tell(p);
      reset.hidden = false;
      if (done && p.axis === 'word') sheet.nudge(p.row, 60);
    },
    onPress(row) {
      stressWord(row);
      reset.hidden = false;
    },
    onStress: (row) => turn(row),
  });
  const book = account(strip, sheet, say, invite);
  stage.classList.add('live');
  sheet.set(
    buttons.map((b) => b.dataset.word!.toUpperCase()),
    buttons,
    panels,
  );
  sheet.arrange(OPENING, true);
  buttons.forEach((b, i) =>
    keys(sheet, i, b, book, (p) => (book.tell(p), (reset.hidden = false), follow())),
  );

  /** The introduction sits under the sentence until the first stress. */
  function footHeight() {
    const inside = foot.firstElementChild as HTMLElement;
    const h = inside.offsetHeight * footOpen;
    foot.style.height = `${round(h)}px`;
    foot.style.visibility = h > 2 ? 'visible' : 'hidden';
    foot.style.transform = `translateY(${stage.clientHeight - strip.offsetHeight - round(h)}px)`;
    return round(h);
  }
  let footTo = 1;
  function moveFoot(to: number) {
    footTo = to;
    if (calm.matches) {
      footOpen = to;
      sheet.wake();
      return;
    }
    let last = performance.now();
    const step = (now: number) => {
      const k = 1 - Math.exp(-(now - last) / 90);
      last = now;
      footOpen += (footTo - footOpen) * k;
      if (Math.abs(footTo - footOpen) < 0.004) footOpen = footTo;
      sheet.wake();
      if (footOpen !== footTo) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /** Change the question: its colour, its text. The heights are up to the hand. */
  function turn(row: number) {
    stage.dataset.scene = String(row + 1);
    sheet.open(row);
    if (footTo) moveFoot(0);
  }

  const others = (row: number, k: number) =>
    sheet.rows.map((_, i) =>
      i === row ? (innerWidth < 700 ? 3.6 : 5.6) : 1 + 0.3 * sin(i * 2.6 + k * 1.7),
    );

  function stressWord(row: number) {
    turn(row);
    sheet.arrange(others(row, row));
    sheet.rows.forEach((_, i) => sheet.spread(i, rhythm(i, row + 1, i === row ? 0.42 : 0.3)));
    sheet.nudge(row, 420);
  }

  function opening() {
    stage.dataset.scene = '0';
    sheet.open(-1);
    moveFoot(1);
    sheet.arrange(OPENING);
    sheet.rows.forEach((_, i) => sheet.spread(i, rhythm(i, 0, 0.36)));
  }

  /** After a change by key, the tallest word carries the question. */
  function follow() {
    const heights = sheet.rows.map((r) => r.share.to);
    const tallest = heights.indexOf(max(...heights));
    if (tallest !== sheet.stress) turn(tallest);
  }

  function read() {
    const r = track.getBoundingClientRect();
    const steps = sheet.rows.length;
    const at = min(steps, max(0, round((-r.top / max(1, r.height - innerHeight)) * steps + 0.12)));
    if (at === scene) return;
    scene = at;
    book.clear();
    if (at === 0) opening();
    else stressWord(at - 1);
  }

  reset.addEventListener('click', () => {
    sheet.rows.forEach((row, i) => {
      row.touched = false;
      sheet.protect(i, false);
    });
    reset.hidden = true;
    scene = -1;
    read();
  });

  addEventListener(
    'scroll',
    () => {
      read();
      if (scrollY < 200) sheet.wake();
    },
    { passive: true },
  );
  document.fonts?.ready.then(() => sheet.measure());

  // Say the sentence once, stress travelling through it.
  read();
  if (!calm.matches && scene === 0) {
    const speak = (k: number) => {
      if (scene !== 0 || sheet.stress >= 0) return;
      if (k === sheet.rows.length) {
        sheet.arrange(OPENING);
        setTimeout(() => scene === 0 && sheet.stress < 0 && sheet.tug(2, 2, 2600), 1100);
        return;
      }
      sheet.arrange(sheet.rows.map((_, i) => (i === k ? 4.4 : Math.abs(i - k) === 1 ? 1.25 : 0.8)));
      setTimeout(() => speak(k + 1), 210);
    };
    setTimeout(() => speak(0), 260);
  }

  own();

  // ------------------------------------------------------- your own sentence
  function own() {
    const box = $<HTMLElement>('[data-yours]');
    const host = $<HTMLElement>('[data-own]');
    const svg = $<SVGSVGElement>('[data-own-sheet]');
    const holder = $<HTMLElement>('[data-own-words]');
    const input = $<HTMLInputElement>('[data-text]');
    const line = $<HTMLElement>('[data-own-account]');
    let color = 3;
    const mine: Sheet = new Sheet({
      host,
      svg,
      gap,
      top: () => 0,
      bottom: () => line.offsetHeight,
      calm: () => calm.matches,
      onPull: (p) => told.tell(p),
      onPress(row) {
        mine.arrange(mine.rows.map((_, i) => (i === row ? 4.6 : 1)));
        mine.open(row);
        mine.nudge(row, 420);
      },
      onStress: (row) => mine.open(row),
    });
    const told = account(line, mine, say, invite);

    const template = buttons[0];
    function setWords(shout: boolean) {
      const words = input.value
        .toLocaleUpperCase('en')
        .split(/\s+/)
        .map((w) => [...w].slice(0, 14).join(''))
        .filter(Boolean)
        .slice(0, 7);
      const text = words.length ? lines(words) : ['?'];
      const keep = mine.rows.map((r) => r.share.to);
      holder.replaceChildren();
      const made = text.map((word) => {
        const b = template.cloneNode(false) as HTMLButtonElement;
        b.removeAttribute('data-word');
        b.setAttribute('aria-pressed', 'false');
        // Whatever the visitor types is only ever text.
        b.setAttribute('aria-label', word);
        holder.append(b);
        return b;
      });
      mine.set(text, made);
      made.forEach((b, i) => keys(mine, i, b, told, told.tell));
      const same = keep.length === text.length;
      // A short line stands taller, so that its letters keep their proportions.
      const tall = (line: string, i: number) =>
        (1 + 0.28 * sin(i * 2.4 + 0.9)) / [...line].reduce((a, l) => a + appetite(l), 1) ** 0.8;
      mine.arrange(same ? keep : text.map(tall), same);
      text.forEach((_, i) => mine.spread(i, rhythm(i, 2, 0.3)));
      if (shout) mine.nudge(text.length - 1, 160);
      told.clear();
    }
    input.addEventListener('input', () => setWords(true));
    input.addEventListener('keydown', (e) => e.key === 'Enter' && input.blur());
    line.querySelector('[data-color]')!.addEventListener('click', () => {
      color = (color + 1) % COLORS.length;
      box.dataset.scene = COLORS[color];
    });
    line.querySelector('[data-save]')!.addEventListener('click', () => {
      const style = getComputedStyle(box);
      const [ground, letter] = ['--ground', '--letter'].map((k) =>
        style.getPropertyValue(k).trim(),
      );
      const copy = svg.cloneNode(true) as SVGSVGElement;
      const [w, h] = [round(mine.width), round(mine.height - line.offsetHeight)];
      for (const { name } of [...copy.attributes]) copy.removeAttribute(name);
      const paper = document.createElementNS(copy.namespaceURI, 'rect') as SVGRectElement;
      const set = (el: Element, values: Record<string, string | number>) => {
        for (const [k, v] of Object.entries(values)) el.setAttribute(k, String(v));
      };
      set(copy, { xmlns: copy.namespaceURI!, viewBox: `0 0 ${w} ${h}`, width: w, height: h });
      set(paper, { width: w, height: h, fill: ground });
      for (const [name, normal, turned] of [
        ['back', 'none', letter],
        ['ink', letter, ground],
        ['cut', ground, letter],
      ]) {
        copy.querySelectorAll(`.${name}`).forEach((el) => {
          set(el, { fill: el.closest('.protected') ? turned : normal });
        });
      }
      copy.querySelectorAll('text').forEach((el) => set(el, { 'font-family': style.fontFamily }));
      copy.prepend(paper);
      const data = new Blob([new XMLSerializer().serializeToString(copy)], {
        type: 'image/svg+xml',
      });
      const url = URL.createObjectURL(data);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'sentence.svg';
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
    setWords(false);
  }
}
