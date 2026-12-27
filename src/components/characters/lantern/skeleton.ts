// Fixes the parts of `insides.ts` to the bones they belong to, wherever those are at this moment.
import type { View } from '../stage/camera';
import { add, along, clamp, cross, dot, long, mix, mul, sub, unit, type V3 } from '../stage/math';
import type { Painter } from '../stage/paint';
import type { Rig } from '../stage/rig';
import { BARE, BRASS, METAL, STEEL, frame, type Item, type Solid } from '../stage/wood';
import { tube } from '../table/shapes';
import { ONE } from '../meeting/made';
import { MM, type Insides, type Moves, type Part } from './insides';

/** A smooth way through all of these places. */
export function through(points: V3[], each: number): V3[] {
  const out: V3[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const [o, p, q, r] = [
      points[Math.max(0, i - 1)],
      points[i],
      points[i + 1],
      points[Math.min(points.length - 1, i + 2)],
    ];
    for (let k = 0; k < each; k++) {
      const t = k / each;
      out.push(
        [0, 1, 2].map(
          (j) =>
            0.5 *
            (2 * p[j] +
              (q[j] - o[j]) * t +
              (2 * o[j] - 5 * p[j] + 4 * q[j] - r[j]) * t * t +
              (3 * p[j] - o[j] - 3 * q[j] + r[j]) * t ** 3),
        ) as V3,
      );
    }
  }
  return [...out, points[points.length - 1]];
}
/** A place at a share of the length of a way, and the direction there. */
export function part(way: V3[], share: number): { at: V3; way: V3 } {
  const steps = way.slice(1).map((p, i) => long(sub(p, way[i])));
  let left = share * steps.reduce((a, b) => a + b, 0);
  let i = 0;
  while (i < steps.length - 1 && left > steps[i]) left -= steps[i++];
  const d = unit(sub(way[i + 1], way[i]));
  return { at: along(way[i], d, left), way: d };
}
/** How much of each end of a rail the weight leaves free. */
export const FREE = 0.07;

interface Made extends Part {
  solid: Solid;
}

export class Skeleton {
  private readonly parts: Made[];
  private readonly links: { solid: Solid; link: Insides['links'][number] }[];
  private readonly lines: { solid: Solid; line: Insides['lines'][number] }[];
  private readonly rail: Solid;
  private readonly weight: Solid;

  constructor(
    private readonly painter: Painter,
    private readonly rig: Rig,
    private readonly insides: Insides,
  ) {
    this.parts = insides.parts.map((p) => ({ ...p, solid: painter.solid(p.mesh) }));
    this.links = insides.links.map((link) => ({ link, solid: painter.solid(link.mesh) }));
    this.lines = insides.lines.map((line) => ({
      line,
      solid: painter.solid(tube(this.way(line.through), line.r * MM, 6)),
    }));
    this.rail = painter.solid(tube(this.track(), 1.5 * MM, 8));
    this.weight = painter.solid(insides.weight);
  }

  private spot(bone: number, [x, y, z]: V3): V3 {
    const { now } = this.rig,
      o = bone * 12;
    return [0, 4, 8].map(
      (r) => now[o + r] * x + now[o + r + 1] * y + now[o + r + 2] * z + now[o + r + 3],
    ) as V3;
  }
  private aim(bone: number, [x, y, z]: V3): V3 {
    const { now } = this.rig,
      o = bone * 12;
    return [0, 4, 8].map((r) => now[o + r] * x + now[o + r + 1] * y + now[o + r + 2] * z) as V3;
  }
  private way(places: [number, V3][]) {
    return through(
      places.map(([bone, p]) => this.spot(bone, p)),
      5,
    );
  }
  /** The rail as it runs now, from the pivot outwards. */
  track() {
    return this.way(this.insides.rail.through);
  }
  weightAt(share: number) {
    return part(this.track(), mix(FREE, 1 - FREE, share));
  }
  closest(x: number, y: number, view: View) {
    const track = this.track();
    let [best, near] = [0, 1e9];
    for (let i = 0; i <= 100; i++) {
      const [u, v] = view.place(part(track, mix(FREE, 1 - FREE, i / 100)).at);
      const d = Math.hypot(u - x, v - y);
      if (d < near) [near, best] = [d, i / 100];
    }
    return best;
  }

  items(moves: Moves, share: number, light: V3, bare: number): Item[] {
    const { painter, insides } = this;
    const items: Item[] = [];
    const seen = (p: V3) => Math.hypot(p[0] - light[0], p[1] - light[1]) < bare + 0.75;
    for (const { solid, bone, at, x, y, z, made, tint, gloss, move } of this.parts) {
      let [p, u, v] = [at, x, y];
      if (move) {
        const { turn = 0, lift = 0 } = move(moves);
        const [c, s] = [Math.cos(turn), Math.sin(turn)];
        [u, v] = [add(mul(x, c), mul(y, s)), add(mul(x, -s), mul(y, c))];
        p = along(at, y, lift * MM);
      }
      const place = this.spot(bone, p);
      if (!seen(place)) continue;
      items.push({
        solid,
        at: frame(place, MM, this.aim(bone, u), this.aim(bone, v), this.aim(bone, z)),
        made,
        tint,
        gloss,
        inside: true,
      });
    }
    for (const { solid, link } of this.links) {
      const [a, b] = [this.spot(...link.from), this.spot(...link.to)];
      if (!seen(a)) continue;
      const y = unit(sub(b, a));
      const look = link.face ? this.aim(link.from[0], link.face) : ([0, 0.1, 1] as V3);
      const z = unit(along(look, y, -dot(look, y)));
      const k = link.stretch ? long(sub(b, a)) / (link.long * MM) : 1;
      items.push({
        solid,
        at: frame(a, MM, cross(y, z), mul(y, k), z),
        made: link.made,
        tint: link.tint,
        gloss: link.gloss,
        inside: true,
      });
    }
    for (const { solid, line } of this.lines) {
      painter.recut(solid, tube(this.way(line.through), line.r * MM, 6).data);
      items.push({ solid, at: ONE, made: BARE, tint: line.tint, gloss: 0.7, inside: true });
    }
    const track = this.track();
    painter.recut(this.rail, tube(track, 1.5 * MM, 8).data);
    items.push({ solid: this.rail, at: ONE, made: METAL, tint: STEEL, gloss: 0.22, inside: true });
    const { at, way } = part(track, mix(FREE, 1 - FREE, clamp(share, 0, 1)));
    const face = this.aim(insides.rail.through[0][0], insides.rail.face);
    const z = unit(along(face, way, -dot(face, way)));
    items.push({
      solid: this.weight,
      at: frame(at, MM, cross(way, z), way, z),
      made: METAL,
      tint: BRASS,
      gloss: 0.2,
      inside: true,
    });
    return items;
  }
}
