// What the visitor has taught the twin. The clearing puts it here, and the evenings and the drawings below take it from here.
import { NOSE } from '../stage/film';
import type { V3 } from '../stage/math';
import { plain, type Hello } from '../stage/take';
import type { Evening } from './evening';

export const shared = {
  hello: plain(0.6, 0.02, 2.1) as Hello,
  feeler: null as number | null,
  nose: NOSE as V3,
  heard: [] as (() => void)[],
  /** Shows one evening in the clearing. */
  visit: null as ((mood: Evening, number: number) => void) | null,
  put(change: { hello?: Hello; feeler?: number | null }) {
    Object.assign(this, change);
    this.heard.forEach((tell) => tell());
  },
};
