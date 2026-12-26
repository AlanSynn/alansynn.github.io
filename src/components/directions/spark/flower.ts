// One move and 299 copies, arranged like the petals of a chrysanthemum.
export const PETALS = 300;
export const GOLDEN = Math.PI * (3 - Math.sqrt(5));

export interface Petal {
  /** Turn around the flower, added to the direction of the move. */
  turn: number;
  /** How far it stands up towards the viewer. */
  rise: number;
  size: number;
  /** How its length bends: below zero away from the viewer, above zero towards the middle. */
  curl: number;
  /** When its spark leaves, in seconds. */
  delay: number;
  seed: number;
  /** Distance towards the viewer, so that later petals lie on top. */
  lift: number;
}

const hash = (n: number) => {
  const x = Math.sin(n * 91.7 + 47.3) * 43758.5453;
  return x - Math.floor(x);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** The first petal is the move itself: flat, full size, where the hand made it. */
export const petals: Petal[] = Array.from({ length: PETALS }, (_, i) => {
  if (!i) return { turn: 0, rise: 0, size: 1, curl: 0, delay: 0, seed: 0.5, lift: 0.02 };
  const t = i / (PETALS - 1);
  const [a, b, c] = [hash(i), hash(i + 0.37), hash(i + 0.71)];
  return {
    turn: i * GOLDEN + (a - 0.5) * 0.1,
    rise: 0.98 * Math.pow(t, 0.8) + (b - 0.5) * 0.09,
    size: mix(1, 0.22, Math.pow(t, 0.95)) * mix(0.93, 1.06, c),
    curl: mix(-0.16, 0.26, Math.pow(t, 0.8)) + (a - 0.5) * 0.1,
    delay: 0.04 + 0.34 * t + 0.06 * b,
    seed: c,
    lift: 0.0006 * i,
  };
});
