// What the visitor has made so far. The clearing puts it here, and the paper toy below it takes it from here.
import type { Cutout } from './paper';
import type { Meeting } from './tape';

export const shelf: {
  meeting: Meeting | null;
  /** Somebody else in Bori's place. */
  guest: Cutout | null;
  heard: (() => void)[];
  put(change: { meeting?: Meeting; guest?: Cutout | null }): void;
} = {
  meeting: null,
  guest: null,
  heard: [],
  put(change) {
    Object.assign(this, change);
    this.heard.forEach((tell) => tell());
  },
};
