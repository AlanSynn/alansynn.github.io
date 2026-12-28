// Nobody counts hairs in the dark. At night Mo's back keeps a quarter of them, and so does Bori while she stands behind the
// sheet. That pays for the coats of the little ones.
import { FLAP } from '../stage/bori';
import type { Coat, Painter } from '../stage/paint';
import { STRIDE, type Creature } from '../stage/sculpt';

/** The same creature with only those of its hairs that `keep` wants. `z` is where a hair grows, from the tail to the nose. */
function sparse({ mesh, hair, things }: Creature, keep: (z: number, i: number) => boolean) {
  const place = new Float32Array(hair.data),
    all = new Uint8Array(hair.data);
  const kept = Array.from({ length: hair.count }, (_, i) => i).filter((i) =>
    keep(place[(i * STRIDE) / 4 + 2], i),
  );
  const data = new Uint8Array(kept.length * STRIDE);
  kept.forEach((i, k) => data.set(all.subarray(i * STRIDE, (i + 1) * STRIDE), k * STRIDE));
  return { mesh, things, hair: { count: kept.length, data: data.buffer } };
}

/** The coats from 05. Bori's hairs are wider here, because there are fewer of them. */
const BORI: Coat = {
  lift: 0.85,
  weight: 0.12,
  wave: 0.05,
  hold: 0.24,
  lock: 0.055,
  width: 0.0165,
  depth: 0.026,
  rows: 3,
};
const MO: Coat = {
  lift: 0.4,
  weight: 0.9,
  wave: 0.1,
  hold: 0.5,
  lock: 0.15,
  width: 0.022,
  depth: 0.1,
  rows: 8,
};

/** The bodies of the two for the night. */
export const nightly = (brush: Painter, { bori, mo }: { bori: Creature; mo: Creature }) => ({
  bori: brush.add(
    sparse(bori, (_, i) => i % 4 === 0),
    BORI,
    FLAP,
  ),
  mo: brush.add(
    sparse(mo, (z, i) => z > 0.3 || i % 4 === 0),
    MO,
  ),
});
