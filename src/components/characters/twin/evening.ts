// What Mo is like changes from one evening to the next. Everything else stays the same.
export interface Evening {
  /** How long Mo has to see nothing move before it dares to come closer, in seconds. */
  patience: number;
  /** The same for the eye: from 0, wide awake, to 1, half asleep. */
  sleepy: number;
}
/** The usual Mo, as on the first evening. */
export const USUAL = 0.5;
/** Mo hesitates for at least this long, and for at most this long. I made these numbers up. */
const SHORTEST = 0.25,
  LONGEST = 3;

/** The evenings of this page are the same for everybody. */
export const SEED = 4969;
/** Half of them are quicker than usual, and half of them slower. */
export function* evenings(seed: number): Generator<Evening, never> {
  const next = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (;;) {
    const z = Math.sqrt(-2 * Math.log(next())) * Math.cos(2 * Math.PI * next());
    const patience = USUAL * Math.exp(1.05 * z);
    if (patience > SHORTEST && patience < LONGEST)
      yield { patience, sleepy: 0.5 + z * (z < 0 ? 0.75 : 0.29) };
  }
}
