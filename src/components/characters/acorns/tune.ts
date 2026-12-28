// A tune is a log with holes: five rows of twelve, and an acorn in some of them. Nothing else says what happens.
export const ROWS = 5,
  STEPS = 12;
/** One number for each row. Its bits say which holes have an acorn. */
export type Tune = number[];
export interface Hole {
  row: number;
  step: number;
}

export const filled = (tune: Tune, { row, step }: Hole) => ((tune[row] >> step) & 1) === 1;
export const flipped = (tune: Tune, { row, step }: Hole): Tune =>
  tune.map((holes, i) => (i === row ? holes ^ (1 << step) : holes));
/** Every acorn there is. */
export const acorns = (tune: Tune): Hole[] =>
  tune.flatMap((_, row) =>
    Array.from({ length: STEPS }, (_, step) => ({ row, step })).filter((hole) =>
      filled(tune, hole),
    ),
  );

const drawn = (...rows: string[]): Tune =>
  rows.map((row) => [...row].reduce((sum, hole, i) => sum | (hole === 'x' ? 1 << i : 0), 0));

/** The empty hole of these rows that is farthest from every acorn in its own row: that is where one is missing. */
export function missing(tune: Tune, rows: number[]): Hole | null {
  let best: Hole | null = null;
  let most = 0;
  for (const row of rows)
    for (let step = 0; step < STEPS; step++) {
      const free = (by: number) => !filled(tune, { row, step: (step + by + STEPS) % STEPS });
      let room = 0;
      while (room <= STEPS / 2 && free(room) && free(-room)) room++;
      if (room > most) [best, most] = [{ row, step }, room];
    }
  return best;
}

/** What Bori and Mo have found out so far. The fourth row answers itself once and then forgets to. */
export const FIRST = drawn(
  'x.....x.....', //
  '..x.....x...',
  'x..x..x.....',
  '.....x......',
  '...x.....x..',
);
/** How fast somebody turns it who has all evening: in turns a minute. */
export const EASY = 14;

/** For the address bar: three digits for each row, and how fast it turns. */
export const write = (tune: Tune, pace: number) =>
  tune.map((holes) => holes.toString(16).padStart(3, '0')).join('') + '.' + Math.round(pace);
export function read(text: string): { tune: Tune; pace: number } | null {
  const found = /tune=([0-9a-f]{15})\.(-?\d{1,3})\b/.exec(text);
  if (!found) return null;
  const tune = found[1].match(/.{3}/g)!.map((row) => parseInt(row, 16));
  return { tune, pace: Number(found[2]) };
}
