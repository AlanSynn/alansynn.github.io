// What is inside the two of them: plywood, brass pins, steel wire and springs. The clearing shows these parts by lantern
// light, and the drawing further down the page is made from the same list: run `draw.ts` after changing a part.
//
// Places are in the units of the resting bodies. The parts themselves are in millimetres.
import * as B from '../stage/bori';
import { add, along, cross, dot, long, mix, mul, sub, unit, type V3 } from '../stage/math';
import * as M from '../stage/mo';
import { BARE, BIRCH, BRASS, COBALT, CREAM, METAL, PERSIMMON, STAINED, STEEL } from '../stage/wood';
import { MM } from '../meeting/board';
import { hub } from '../table/bori';
import {
  egg,
  limb,
  pillow,
  plank,
  ring,
  slab,
  turn,
  type Mesh,
  type Outline,
} from '../table/shapes';

export { MM };
export type Name = 'bori' | 'mo';

/** What moves by itself in there. */
export interface Moves {
  /** How far the cam of each of them has turned. */
  cam: number;
  /** How far the mouth is open. */
  jaw: number;
  /** How far the wires have been pulled, in millimetres. */
  pull: number;
}
export interface Part {
  bone: number;
  mesh: Mesh;
  /** Where it sits, and where its own x, y and z point. */
  at: V3;
  x: V3;
  y: V3;
  z: V3;
  made: number;
  tint: V3;
  gloss: number;
  /** Turns it around its own z, and lifts it along its own y. */
  move?: (now: Moves) => { turn?: number; lift?: number };
}
/** Something that reaches from one bone to another: a wire, a rod, a spring, or a piece of wood that keeps its length. */
export interface Link {
  from: [number, V3];
  to: [number, V3];
  mesh: Mesh;
  /** For springs: how wide they are wound, and how often. */
  wound?: [number, number];
  /** The length it was made with. Springs and rods stretch, wood does not. */
  long: number;
  stretch: boolean;
  /** Where the face of a flat piece looks. */
  face?: V3;
  made: number;
  tint: V3;
  gloss: number;
}
/** A wire or a rail through several places. */
export interface Line {
  through: [number, V3][];
  r: number;
  tint: V3;
}
export interface Insides {
  parts: Part[];
  links: Link[];
  lines: Line[];
  /** The rail of the weight, from the inside outwards, the way its face looks, and the joint it all turns on. */
  rail: { through: [number, V3][]; face: V3; pivot: V3 };
  weight: Mesh;
}

type Turned = Pick<Part, 'x' | 'y' | 'z'>;
/** How flat parts stand: facing forward, lying down, or seen from the side with their grain along the neck. */
const FRONT: Turned = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] },
  LYING: Turned = { x: [1, 0, 0], y: [0, 0, -1], z: [0, 1, 0] },
  SIDE: Turned = { x: [0, 0, 1], y: [0, 1, 0], z: [-1, 0, 0] },
  LONG: Turned = { x: [0, -1, 0], y: [0, 0, 1], z: [-1, 0, 0] },
  /** Something turned on a lathe, with its axis across, ahead or up. */
  ACROSS: Turned = { x: [0, 0, 1], y: [-1, 0, 0], z: [0, -1, 0] },
  AHEAD: Turned = { x: [1, 0, 0], y: [0, 0, 1], z: [0, -1, 0] };

const wood = (tint: V3 = BIRCH) => ({ made: STAINED, tint, gloss: 0.46 }),
  pale = { made: BARE, tint: CREAM, gloss: 0.52 },
  brass = { made: METAL, tint: BRASS, gloss: 0.26 },
  steel = { made: METAL, tint: STEEL, gloss: 0.3 };
const WALNUT: V3 = [0.36, 0.19, 0.095];
/** Waxed thread. */
const THREAD: V3 = [0.86, 0.74, 0.55];

/** Turned on a lathe: radii and heights along its own y. Corners sharper than a third of a right angle stay sharp. */
export function lathe(profile: [number, number][], sides = 32): Mesh {
  const data: number[] = [],
    index: number[] = [];
  const slope = profile.slice(1).map(([r, h], i) => {
    const [a, b] = [h - profile[i][1], profile[i][0] - r];
    const l = Math.hypot(a, b) || 1;
    return [a / l, b / l];
  });
  const round = (a: number[], b?: number[]) => {
    if (!b || a[0] * b[0] + a[1] * b[1] < 0.8) return a;
    const l = Math.hypot(a[0] + b[0], a[1] + b[1]);
    return [(a[0] + b[0]) / l, (a[1] + b[1]) / l];
  };
  slope.forEach((n, i) => {
    const start = data.length / 6;
    for (const [[r, h], m] of [
      [profile[i], round(n, slope[i - 1])],
      [profile[i + 1], round(n, slope[i + 1])],
    ] as const)
      for (let k = 0; k < sides; k++) {
        const [c, s] = [Math.cos((k / sides) * Math.PI * 2), Math.sin((k / sides) * Math.PI * 2)];
        data.push(c * r, h, s * r, c * m[0], m[1], s * m[0]);
      }
    for (let k = 0; k < sides; k++) {
      const [a, b] = [start + k, start + ((k + 1) % sides)];
      index.push(a, a + sides, b, b, a + sides, b + sides);
    }
  });
  return { data, index };
}
const rod = (r: number, l: number, soft = Math.min(r * 0.4, 0.8)) =>
  lathe(
    [
      [0, 0],
      [r - soft, 0],
      [r, soft],
      [r, l - soft],
      [r - soft, l],
      [0, l],
    ],
    20,
  );
/** The same, with its middle at the origin. */
const pin = (r: number, l: number): Mesh => {
  const { data, index } = rod(r, l);
  return { data: data.map((v, i) => (i % 6 === 1 ? v - l / 2 : v)), index };
};
const ball = (r: number) =>
  lathe(
    Array.from({ length: 13 }, (_, i) => {
      const a = (i / 12) * Math.PI;
      return [r * Math.sin(a), -r * Math.cos(a)];
    }),
    24,
  );
/** A bead of wood that is thinner in the middle. */
const spool = (r: number, h: number) =>
  lathe([
    [0, -h / 2],
    [r - 0.8, -h / 2],
    [r, -h / 2 + 0.8],
    ...Array.from({ length: 9 }, (_, i): [number, number] => {
      const t = (i + 1) / 10;
      return [r * (1 - 0.34 * Math.sin(t * Math.PI)), (t - 0.5) * (h - 1.6)];
    }),
    [r, h / 2 - 0.8],
    [r - 0.8, h / 2],
    [0, h / 2],
  ]);
/** A spring of `turns` turns along its own y, wound from wire as thick as `wire`. */
function coil(r: number, l: number, turns: number, wire: number): Mesh {
  const [around, sides] = [14, 7];
  const n = Math.round(turns * around);
  const data: number[] = [],
    index: number[] = [];
  for (let i = 0; i <= n; i++) {
    const a = (i / around) * Math.PI * 2;
    // The first and the last turn lie flat.
    const h = l * Math.min(1, Math.max(0, (i / n - 0.04) / 0.92));
    const out: V3 = [Math.cos(a), 0, Math.sin(a)];
    for (let k = 0; k < sides; k++) {
      const b = (k / sides) * Math.PI * 2;
      const d: V3 = [out[0] * Math.cos(b), Math.sin(b), out[2] * Math.cos(b)];
      data.push(out[0] * r + d[0] * wire, h + d[1] * wire, out[2] * r + d[2] * wire, ...d);
    }
    if (i)
      for (let k = 0; k < sides; k++) {
        const [p, q] = [(i - 1) * sides + k, (i - 1) * sides + ((k + 1) % sides)];
        index.push(p, q, p + sides, q, q + sides, p + sides);
      }
  }
  return { data, index };
}
const upright = (o: Outline) => turn(o, Math.PI / 2);
/** A flat bar with round ends that runs along its own y from one pin to the next. */
const bar = (l: number, r0: number, r1: number, thick: number, open = 0) =>
  open
    ? ring(upright(limb(l, r0, r1, 64)), thick, open, 0.7)
    : slab(upright(limb(l, r0, r1, 64)), thick, 0.7);
/** A hoop of bent wood: how wide and high it is, how deep, and how thick. */
const hoop = (w: number, h: number, deep: number, thick: number, square = 2.15) =>
  ring(egg(w, h, square, 0, 72), deep, 1 - (2 * thick) / Math.min(w, h), 0.6);

/** Stands a flat part between two places so that its own y runs from one to the other and its face looks near `look`. */
const lay = (a: V3, b: V3, look: V3): Turned => {
  const y = unit(sub(b, a)),
    z = unit(along(look, y, -dot(look, y)));
  return { x: cross(y, z), y, z };
};

function bori(): Insides {
  const at = (i: number) => B.joints[i].at;
  const parts: Part[] = [],
    links: Link[] = [],
    lines: Line[] = [];
  const put = (
    bone: number,
    mesh: Mesh,
    place: V3,
    how: Turned,
    look: Pick<Part, 'made' | 'tint' | 'gloss'>,
    move?: Part['move'],
  ) => parts.push({ bone, mesh, at: place, ...how, ...look, move });

  // The head: three hoops that cross, like a globe without its map.
  const mid: V3 = [0, 0.815, 0];
  put(B.HEAD, hoop(88, 64, 5, 4.4, 2.3), mid, FRONT, wood());
  put(B.HEAD, hoop(70, 63, 5, 4.4, 2.2), mid, SIDE, wood());
  put(B.HEAD, hoop(87, 70, 5, 4.4, 2.3), [0, 0.8, 0], LYING, wood());
  put(B.HEAD, plank([-29, 29], [-3.2, 3.2], [-2.2, 2.2], 1.4), [0, 0.812, 0.213], FRONT, pale);
  for (const side of [-1, 1]) {
    put(B.HEAD, pin(5.6, 3.4), [side * 0.142, 0.815, 0.238], AHEAD, brass);
    put(B.HEAD, pin(2, 9), [side * 0.255, 0.8, 0], FRONT, brass);
  }
  put(B.HEAD, hoop(31, 20, 4, 3.4, 2.1), [0, 0.735, 0.232], FRONT, pale);
  put(B.HEAD, pin(1.5, 24), [0, 0.772, 0.262], AHEAD, brass);
  // It sits on a brass ball.
  put(B.HEAD, spool(10, 9), [0, 0.655, -0.005], FRONT, wood());
  put(B.CHEST, ball(6.6), [0, 0.602, -0.005], FRONT, brass);

  // The spine, and hoops for ribs.
  for (const [bone, y] of [
    [B.HIPS, 0.235],
    [B.HIPS, 0.315],
    [B.CHEST, 0.4],
    [B.CHEST, 0.475],
    [B.CHEST, 0.55],
  ]) {
    put(bone, spool(7, 11.6), [0, y, -0.055], FRONT, pale);
    put(bone, pin(7.6, 1.4), [0, y + 0.0385, -0.055], FRONT, brass);
  }
  for (const [bone, y, w, d] of [
    [B.HIPS, 0.17, 58, 50],
    [B.HIPS, 0.3, 62, 53],
    [B.CHEST, 0.4, 51, 43],
    [B.CHEST, 0.47, 47, 40],
    [B.CHEST, 0.535, 37, 33],
  ])
    put(bone, hoop(w, d, 4.6, 3.6), [0, y, 0], LYING, wood());

  // Its breath: a cam turns in the belly and lifts a rod.
  put(B.HIPS, plank([-3.5, 3.5], [-22, 4], [-1.8, 1.8], 0.8), [0, 0.292, 0.012], FRONT, pale);
  put(B.HIPS, slab(CAM, 6.4, 0.8), [0, 0.292, 0.052], FRONT, wood(COBALT), ({ cam }) => ({
    turn: cam,
  }));
  put(B.HIPS, pin(3, 15), [0, 0.292, 0.056], AHEAD, brass);
  const riding = ({ cam }: Moves) => ({ lift: rise(cam) });
  put(B.HIPS, pin(6, 2.6), [0, 0.3, 0.052], FRONT, brass, riding);
  put(B.HIPS, rod(1.35, 40), [0, 0.3, 0.052], FRONT, steel, riding);

  // The ear that stands up is a rail for a weight, like the arm of a metronome.
  const up = [0, 1, 2].map((i) => at(B.EAR_UP + i)),
    tip = B.EAR_TIPS[0];
  const look: V3 = unit([0.1, 0, 1]);
  const stem = (bone: number, points: V3[], sizes: number[], facing: V3) =>
    points.slice(1).forEach((b, i) => {
      const a = points[i];
      const how = lay(a, b, facing);
      const back = along(a, how.z, i % 2 ? -0.03 : -0.006);
      put(
        bone + i,
        bar(long(sub(b, a)) / MM, sizes[i], sizes[i + 1], 3.8, i === 2 ? 0 : 0.6),
        back,
        how,
        wood(),
      );
      put(
        bone + i,
        pin(2.6, 9.5),
        along(a, how.z, -0.018),
        { ...how, y: how.z, z: mul(how.y, -1) },
        brass,
      );
    });
  stem(B.EAR_UP, [...up, [-0.212, 1.42, -0.03]], [7, 9.6, 9.2, 5], look);
  stem(
    B.EAR_DOWN,
    [0, 1, 2].map((i) => at(B.EAR_DOWN + i)).concat([[0.482, 0.868, 0.056]]),
    [7, 9.4, 9.8, 5.4],
    unit([0.3, 0.5, 0.8]),
  );
  const rail: Insides['rail'] = {
    through: [
      [B.EAR_UP, [-0.168, 1.055, -0.032]],
      [B.EAR_UP, [-0.178, 1.12, -0.036]],
      [B.EAR_UP + 1, up[1]],
      [B.EAR_UP + 1, [-0.195, 1.265, -0.043]],
      [B.EAR_UP + 2, up[2]],
      [B.EAR_UP + 2, tip],
    ].map(([bone, p]) => [bone, add(p as V3, [0.002, 0, 0.022])]) as [number, V3][],
    face: look,
    pivot: up[0],
  };
  // The wire that moves the ear runs over a wheel in the head and down to the cam.
  put(B.HEAD, hub(7), [-0.128, 0.955, 0.012], FRONT, brass, ({ pull }) => ({ turn: pull / 7 }));
  lines.push({
    through: [
      [B.EAR_UP + 1, [-0.212, 1.18, 0.0]],
      [B.EAR_UP, [-0.182, 1.05, 0.012]],
      [B.HEAD, [-0.17, 0.955, 0.012]],
      [B.HEAD, [-0.128, 0.66, 0.02]],
      [B.CHEST, [-0.07, 0.53, 0.04]],
      [B.HIPS, [-0.045, 0.34, 0.052]],
    ],
    r: 0.6,
    tint: THREAD,
  });

  // Arms: wood on a brass rod that slides out when it reaches far.
  for (const [k, bone] of [B.ARM_FAR, B.ARM_NEAR].entries()) {
    const side = k ? 1 : -1;
    const [a, b, c]: V3[] = [at(bone), at(bone + 1), [side * 0.35, 0.334, 0.137]];
    const face: V3 = [0, 0.3, 1];
    for (const [from, to, r0, r1] of [
      [[bone, a], [bone + 1, b], 6.2, 5.4],
      [[bone + 1, b], [bone + 1, c], 5.6, 5],
    ] as [[number, V3], [number, V3], number, number][]) {
      const l = long(sub(to[1], from[1])) / MM;
      links.push({ from, to, mesh: rod(1.9, l), long: l, stretch: true, ...brass });
      links.push({
        from,
        to,
        mesh: bar(l * 0.86, r0, r1, 6.4),
        long: l,
        stretch: false,
        face,
        ...wood(),
      });
    }
    put(bone, ball(5), a, FRONT, brass);
    put(bone + 1, pin(3, 11), b, AHEAD, brass);
    put(
      bone + 1,
      pillow(egg(18, 19, 2.2, 0, 48), 11, 3),
      [side * 0.372, 0.318, 0.147],
      lay(b, [side * 0.372, 0.318, 0.147], [0, 0.3, 1]),
      pale,
    );
  }
  for (const [k, bone] of [B.FOOT_FAR, B.FOOT_NEAR].entries()) {
    const side = k ? 1 : -1;
    put(bone, pillow(egg(21, 32, 2.4, 0, 48), 11, 4), [side * 0.136, 0.058, 0.07], LYING, pale);
    put(bone, pin(3, 13), [side * 0.133, 0.1, 0.02], ACROSS, brass);
    links.push({
      from: [B.HIPS, [side * 0.115, 0.19, 0]],
      to: [bone, [side * 0.133, 0.1, 0.02]],
      mesh: rod(2.3, 15),
      long: 15,
      stretch: true,
      ...brass,
    });
  }
  put(B.TAIL, ball(8), [0, 0.23, -0.245], FRONT, pale);

  return {
    parts,
    links,
    lines,
    rail,
    // Flat, and wider at the bottom, so that it cannot be anything else.
    weight: slab(
      [
        [-8.6, -7],
        [8.6, -7],
        [6.4, 7],
        [-6.4, 7],
      ].flatMap(([x, y], i, all): Outline => {
        const [p, q] = [all[(i + 3) % 4], all[(i + 1) % 4]];
        return [0, 0.25, 0.5, 0.75, 1].map((t) => {
          const [u, v] = [(1 - t) ** 2 * 0.12, t * t * 0.12];
          return [x + (p[0] - x) * u + (q[0] - x) * v, y + (p[1] - y) * u + (q[1] - y) * v];
        });
      }),
      7.4,
      1.1,
    ),
  };
}
/** An egg that turns around a point out of its middle, and how high it lifts what stands on it, in millimetres. */
const CAM: Outline = Array.from({ length: 72 }, (_, i) => {
  const a = (i / 72) * Math.PI * 2,
    r = 12.4 + 4.2 * Math.cos(a) + 0.8 * Math.cos(2 * a);
  return [r * Math.cos(a), r * Math.sin(a)];
});
const rise = (angle: number) => {
  const [c, s] = [Math.cos(angle), Math.sin(angle)];
  let most = -1e3;
  for (const [x, y] of CAM) most = Math.max(most, x * s + y * c);
  return most;
};

function mo(): Insides {
  const L = M.NECK_LONG,
    PIECE = L / M.PIECES;
  const skin = [0.43, 0.36, 0.3, 0.265, 0.24, 0.225, 0.22];
  const parts: Part[] = [],
    links: Link[] = [],
    lines: Line[] = [];
  const put = (
    bone: number,
    mesh: Mesh,
    place: V3,
    how: Turned,
    look: Pick<Part, 'made' | 'tint' | 'gloss'>,
    move?: Part['move'],
  ) => parts.push({ bone, mesh, at: place, ...how, ...look, move });

  // The neck: a chain of links, one hoop on each, and springs that carry the weight of it all.
  const hoops: number[] = [];
  for (let i = 0; i < M.PIECES; i++) {
    const bone = M.NECK + i,
      z = PIECE * i;
    const [r0, r1] = [mix(14.5, 9.5, i / 6), mix(14.5, 9.5, (i + 1) / 6)];
    if (i % 2) {
      for (const side of [-1, 1])
        put(bone, bar(PIECE / MM, r0, r1, 4.4, 0.42), [side * 0.052, 0, z], LONG, wood());
    } else put(bone, bar(PIECE / MM, r0, r1, 9.4, 0.42), [0, 0, z], LONG, wood());
    put(bone, pin(4.2, 27), [0, 0, z], ACROSS, brass);
    for (const side of [-1, 1]) put(bone, pin(7, 1.6), [side * 0.078, 0, z], ACROSS, brass);
    const r = 0.735 * mix(skin[i], skin[i + 1], 0.5);
    hoops.push(r);
    put(bone, hoop((2 * r) / MM, (2 * r) / MM, 5.4, 5), [0, 0, z + PIECE / 2], FRONT, wood(WALNUT));
    put(
      bone,
      plank([-2.8, 2.8], [-r / MM + 3, r / MM - 3], [-2, 2], 0.8),
      [0, 0, z + PIECE / 2],
      FRONT,
      wood(WALNUT),
    );
  }
  for (let i = 0; i < M.PIECES - 1; i++) {
    const [a, b] = [hoops[i], hoops[i + 1]].map((r) => r - 0.012);
    links.push({
      from: [M.NECK + i, [0, -a, PIECE * (i + 0.5)]],
      to: [M.NECK + i + 1, [0, -b, PIECE * (i + 1.5)]],
      mesh: coil(3.9, PIECE / MM, 11, 0.85),
      wound: [3.9, 11],
      long: PIECE / MM,
      stretch: true,
      ...steel,
    });
  }

  // The head, cut like the bones of a paper dinosaur: one profile, and hoops to give it width.
  const flat = (points: [number, number][]): Outline =>
    soften(points.map(([z, y]) => [z / MM, y / MM]));
  const skull = flat([
    [0.0, -0.075],
    [-0.045, 0.02],
    [-0.02, 0.13],
    [0.06, 0.21],
    [0.17, 0.24],
    [0.28, 0.225],
    [0.38, 0.175],
    [0.46, 0.115],
    [0.58, 0.085],
    [0.7, 0.07],
    [0.765, 0.035],
    [0.765, -0.03],
    [0.7, -0.062],
    [0.54, -0.07],
    [0.38, -0.082],
    [0.26, -0.115],
    [0.12, -0.12],
  ]);
  put(M.HEAD, ring(skull, 7.6, 0.6, 0.8), [0, 0, L], SIDE, wood());
  const chin = flat([
    [0, 0.045],
    [0.055, 0.03],
    [0.12, -0.015],
    [0.3, -0.03],
    [0.44, -0.015],
    [0.49, -0.035],
    [0.485, -0.085],
    [0.38, -0.115],
    [0.2, -0.12],
    [0.05, -0.085],
    [-0.04, -0.02],
    [-0.035, 0.03],
  ]);
  const jaw: V3 = [0, -0.085, L + 0.2];
  for (const side of [-1, 1])
    put(M.HEAD, slab(chin, 3.6, 0.7), add(jaw, [side * 0.045, 0, 0]), SIDE, wood(), ({ jaw }) => ({
      turn: -jaw,
    }));
  put(M.HEAD, pin(4, 21), jaw, ACROSS, brass);
  for (const [z, w, h, y] of [
    [0.1, 0.42, 0.38, 0.045],
    [0.27, 0.45, 0.37, 0.05],
    [0.56, 0.35, 0.225, -0.03],
  ])
    put(M.HEAD, hoop(w / MM, h / MM, 5, 4.6), [0, y, L + z], FRONT, wood(WALNUT));
  // Both eyes sit on one rod.
  put(M.HEAD, pin(2, 62), [0, 0.07, L + 0.45], ACROSS, brass);
  for (const side of [-1, 1])
    put(M.HEAD, pin(6.6, 3), [side * 0.196, 0.072, L + 0.45], ACROSS, brass);
  put(M.HEAD, pin(3, 16), [0, 0.0, L + 0.8], AHEAD, brass);
  // The wires that lift the head go around this wheel.
  put(M.HEAD, hub(13), [-0.036, 0.072, L + 0.16], SIDE, brass, ({ pull }) => ({ turn: pull / 13 }));
  for (const [k, ear] of [M.EAR_FAR, M.EAR_NEAR].entries()) {
    const side = k ? -1 : 1;
    const [a, b, c]: V3[] = [
      [side * 0.2, 0.2, L + 0.14],
      [side * 0.35, 0.36, L + 0.04],
      [side * 0.49, 0.455, L - 0.045],
    ];
    const face = unit([0, 0.5, 0.86]);
    put(ear, bar(long(sub(b, a)) / MM, 5, 9, 3, 0.55), a, lay(a, b, face), wood());
    put(
      ear + 1,
      bar(long(sub(c, b)) / MM, 9, 2.6, 3),
      along(b, face, -0.018),
      lay(b, c, face),
      wood(),
    );
    put(ear + 1, pin(2.6, 8), b, AHEAD, brass);
    put(M.HEAD, ball(4.4), a, FRONT, brass);
    links.push({
      from: [M.HEAD, [side * 0.12, 0.165, L + 0.12]],
      to: [M.HEAD, a],
      mesh: rod(1.8, 14),
      long: 14,
      stretch: true,
      ...brass,
    });
  }
  for (const side of [-1, 1])
    lines.push({
      through: [
        [M.BODY, [side * 0.06, 0.42, -0.3]],
        ...hoops.map((r, i): [number, V3] => [
          M.NECK + i,
          [side * 0.06, Math.sqrt(r * r - 0.0036) - 0.012, PIECE * (i + 0.5)],
        ]),
        [M.HEAD, [side * 0.036, 0.15, L + 0.14]],
      ],
      r: 0.75,
      tint: THREAD,
    });

  // The chest: hoops like a ship, a post, and a slow wheel that lifts the neck with every breath.
  for (const [z, w, h, y, x] of [
    [-0.06, 0.92, 0.98, -0.32, 0.03],
    [-0.34, 1.3, 1.42, -0.46, 0.05],
    [-0.66, 1.62, 1.9, -0.6, 0.12],
    [-1.0, 1.9, 2.3, -0.72, 0.2],
  ])
    put(M.BODY, hoop(w / MM, h / MM, 9, 8), [x, y, z], FRONT, wood(WALNUT));
  put(M.BODY, plank([-9, 9], [-250, 14], [-7, 7], 1.6), [0, 0, -0.1], FRONT, wood());
  put(M.BODY, bar(150, 14.5, 14.5, 9.4), [0, 0, -0.9], LONG, wood());
  const axle: V3 = [-0.2, -0.62, -0.42];
  const spin = ({ cam }: Moves) => ({ turn: cam });
  put(M.BODY, ring(egg(108, 108, 2, 0, 96), 8, 0.83, 1), axle, SIDE, wood(), spin);
  for (let k = 0; k < 3; k++)
    put(
      M.BODY,
      plank([-4, 4], [-46, 46], [-2.6, 2.6], 0.9),
      axle,
      {
        x: mul(
          add(mul(SIDE.x, Math.cos((k * Math.PI) / 3)), mul(SIDE.y, Math.sin((k * Math.PI) / 3))),
          1,
        ),
        y: add(mul(SIDE.x, -Math.sin((k * Math.PI) / 3)), mul(SIDE.y, Math.cos((k * Math.PI) / 3))),
        z: SIDE.z,
      },
      wood(),
      spin,
    );
  put(M.BODY, slab(egg(30, 30), 11, 1), axle, SIDE, wood(PERSIMMON), spin);
  put(M.BODY, pin(4.6, 60), add(axle, [0.1, 0, 0]), ACROSS, brass);
  links.push({
    from: [M.BODY, [-0.1, 0.34, -0.34]],
    to: [M.NECK + 1, [-0.1, 0.17, PIECE * 1.5]],
    mesh: coil(8.4, 122, 21, 1.7),
    wound: [8.4, 21],
    long: 122,
    stretch: true,
    ...steel,
  });

  // The rail begins a little way up the neck, where it can still be seen from outside.
  const [rx, ry, inner] = [-0.082, -0.078, 0.27];
  return {
    parts,
    links,
    lines,
    rail: {
      through: [
        [M.NECK + 1, [rx, ry, inner]],
        ...hoops.map((_, i): [number, V3] => [M.NECK + i, [rx, ry, PIECE * (i + 0.5)]]).slice(1),
        [M.NECK + M.PIECES - 1, [rx, ry, L - 0.06]],
      ],
      face: [-1, 0, 0],
      pivot: [rx, ry, 0],
    },
    weight: lathe(
      [
        [0, -13],
        [8.6, -13],
        [10, -11.6],
        [10, -7],
        [9.1, -6.2],
        [9.1, -4.8],
        [10, -4],
        [10, 4],
        [9.1, 4.8],
        [9.1, 6.2],
        [10, 7],
        [10, 11.6],
        [8.6, 13],
        [0, 13],
      ],
      40,
    ),
  };
}
/** Rounds the corners of a drawn outline. */
function soften(points: Outline, count = 7): Outline {
  const n = points.length;
  return points.flatMap((p, i) => {
    const [o, q, r] = [points[(i + n - 1) % n], points[(i + 1) % n], points[(i + 2) % n]];
    return Array.from({ length: count }, (_, k) => {
      const t = k / count;
      return [0, 1].map(
        (j) =>
          0.5 *
          (2 * p[j] +
            (q[j] - o[j]) * t +
            (2 * o[j] - 5 * p[j] + 4 * q[j] - r[j]) * t * t +
            (3 * p[j] - o[j] - 3 * q[j] + r[j]) * t ** 3),
      ) as [number, number];
    });
  });
}

export const INSIDES: Record<Name, Insides> = { bori: bori(), mo: mo() };
