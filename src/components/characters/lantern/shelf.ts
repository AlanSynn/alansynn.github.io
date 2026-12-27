// Where the two weights stand, for the clearing and for the drawing. Whoever moves one tells the other.
import type { Name } from './insides';

export type Weights = Record<Name, number>;
/** Bori starts out bold, and Mo shy. */
export const START: Weights = { bori: 0.12, mo: 0.9 };

const heard: ((weights: Weights) => void)[] = [];
let busy = false;
export const shelf = {
  weights: { ...START },
  put(weights: Weights) {
    if (busy) return;
    busy = true;
    Object.assign(shelf.weights, weights);
    for (const tell of heard) tell(shelf.weights);
    busy = false;
  },
  on(tell: (weights: Weights) => void) {
    heard.push(tell);
  },
};
