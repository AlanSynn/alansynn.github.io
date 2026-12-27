// From the place of a weight to the three numbers of a temper. The same rule for both of them.
import type { Body } from '../stage/nerve';

/** 0 is at the pivot, 1 at the far end of the rail. */
export const temper = (w: number): Body => ({
  pace: 1.9 * Math.pow(0.45 / 1.9, w),
  patience: 0.2 + 1.8 * w * w * (1.6 - 0.6 * w),
  slow: 0.8 + 1.3 * w,
});
/** A pace in centimetres a second. It holds for something about a finger's length away: closer has to be slower. */
export const cm = (pace: number) => (pace / 0.06).toFixed(0);
