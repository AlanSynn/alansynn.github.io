// Mo: a giant who has been sitting in this clearing for so long that it looks like a hill.
// It faces forward along +z. The neck starts at the origin and lies straight ahead, with the head at its end.
import { add, along, long, spin, sub, swing, then, unit, type Quat, type V3 } from './math';
import type { Rig } from './rig';
import { Sculpture, join, thing, type Creature, type Part } from './sculpt';

/** Bones. The neck has one more place than it has pieces, and the head sits on the last one. */
export const BODY = 0,
  NECK = 1,
  PIECES = 6,
  HEAD = NECK + PIECES,
  EAR_FAR = HEAD + 1, // two bones each
  EAR_NEAR = HEAD + 3,
  EYE_FAR = HEAD + 5,
  EYE_NEAR = HEAD + 6;
/** The length of the neck, and how far the nose is in front of its end. */
export const NECK_LONG = 1.5,
  NOSE = 0.87;
const L = NECK_LONG;
const EYES: V3[] = [
  [0.215, 0.075, L + 0.47],
  [-0.215, 0.075, L + 0.47],
];
const EARS: V3[][] = [1, -1].map((side) => [
  [side * 0.2, 0.2, L + 0.14],
  [side * 0.35, 0.36, L + 0.04],
  [side * 0.52, 0.48, L - 0.06],
]);
export const joints: { at: V3; parent: number }[] = [
  { at: [0, 0, 0], parent: -1 },
  ...Array.from({ length: PIECES }, (_, i) => ({
    at: [0, 0, (L * i) / PIECES] as V3,
    parent: BODY,
  })),
  { at: [0, 0, L], parent: BODY },
  { at: EARS[0][0], parent: HEAD },
  { at: EARS[0][1], parent: EAR_FAR },
  { at: EARS[1][0], parent: HEAD },
  { at: EARS[1][1], parent: EAR_NEAR },
  { at: EYES[0], parent: HEAD },
  { at: EYES[1], parent: HEAD },
];

const moss = { root: '#0c241b', tip: '#2c5b44' },
  fern = { root: '#1d4535', tip: '#578a68' },
  sage = { root: '#3f6650', tip: '#8fb587' },
  milk = { root: '#cfc79f', tip: '#fbf2d8' };
const down = (): V3 => [0, -1, 0.08];
const nose: V3 = [0, 0, L + 0.84];
const fromNose = (p: V3): V3 => add(sub(p, nose), [0, -0.12, 0]);

const neck: Part[] = [
  { colour: moss, hair: 0.3, size: 0.43 },
  { colour: moss, hair: 0.3, size: 0.36 },
  { colour: fern, hair: 0.28, size: 0.3 },
  { colour: fern, hair: 0.25, size: 0.265 },
  { colour: sage, hair: 0.22, size: 0.24 },
  { colour: sage, hair: 0.2, size: 0.225 },
].map(({ colour, hair, size }, i, all) => ({
  bones: [NECK + i, NECK + i + 1],
  from: joints[NECK + i].at,
  to: joints[NECK + i + 1].at,
  size: [size, all[i + 1]?.size ?? 0.22],
  melt: i ? 0.12 : 0.4,
  ...colour,
  hair,
  lie: down,
}));
/** Two leaves. */
const ear = (side: 0 | 1): Part[] => {
  const [a, b, c] = EARS[side];
  const bone = side ? EAR_NEAR : EAR_FAR;
  const flat: Part['flat'] = [unit([0, 0.5, 0.86]), 0.3];
  const inside: Part['flat'] = [flat[0], 0.2];
  const front = (p: V3): V3 => along(p, flat[0], 0.02);
  return [
    {
      bones: [bone, bone + 1],
      from: a,
      to: b,
      size: [0.05, 0.095],
      flat,
      melt: 0.04,
      ...fern,
      hair: 0.05,
      lie: () => sub(b, a),
    },
    {
      bones: [bone + 1, bone + 1],
      from: b,
      to: c,
      size: [0.095, 0.016],
      flat,
      melt: 0.03,
      ...fern,
      hair: 0.05,
      lie: () => sub(c, b),
    },
    {
      bones: [bone, bone + 1],
      from: front(a),
      to: front(b),
      size: [0.02, 0.055],
      flat: inside,
      melt: 0.016,
      ...milk,
      hair: 0.03,
      lie: () => sub(b, a),
    },
    {
      bones: [bone + 1, bone + 1],
      from: front(b),
      to: front(c),
      size: [0.055, 0.008],
      flat: inside,
      melt: 0.016,
      ...milk,
      hair: 0.03,
      lie: () => sub(c, b),
    },
  ];
};
const body = new Sculpture([
  {
    bones: [BODY, BODY],
    from: [0.25, -0.78, -1.3],
    size: [1.3, 1.78, 1.62],
    melt: 0.3,
    ...moss,
    hair: 0.34,
    lie: down,
  },
  {
    bones: [BODY, NECK],
    from: [0.05, -0.42, -0.38],
    size: [0.82, 0.92, 0.72],
    melt: 0.4,
    ...moss,
    hair: 0.33,
    lie: down,
  },
  ...neck,
  {
    bones: [HEAD, HEAD],
    from: [0, 0.02, L + 0.24],
    size: [0.32, 0.29, 0.31],
    melt: 0.14,
    ...sage,
    hair: 0.2,
    lie: fromNose,
  },
  // The mop parts in the middle and falls past the eyes.
  {
    bones: [HEAD, HEAD],
    from: [0, 0.17, L + 0.23],
    size: [0.28, 0.19, 0.24],
    melt: 0.07,
    ...fern,
    hair: 0.3,
    lie: (p) => [p[0] * 4, -0.5, 0.8],
  },
  {
    bones: [HEAD, HEAD],
    from: [0.17, -0.12, L + 0.36],
    size: [0.18, 0.18, 0.2],
    melt: 0.08,
    ...milk,
    hair: 0.17,
    lie: fromNose,
  },
  {
    bones: [HEAD, HEAD],
    from: [-0.17, -0.12, L + 0.36],
    size: [0.18, 0.18, 0.2],
    melt: 0.08,
    ...milk,
    hair: 0.17,
    lie: fromNose,
  },
  {
    bones: [HEAD, HEAD],
    from: [0, -0.2, L + 0.56],
    size: [0.21, 0.13, 0.22],
    melt: 0.06,
    ...milk,
    hair: 0.1,
    lie: fromNose,
  },
  {
    bones: [HEAD, HEAD],
    from: [0, -0.06, L + 0.58],
    size: [0.27, 0.19, 0.27],
    melt: 0.06,
    ...milk,
    hair: 0.036,
    lie: fromNose,
  },
  ...ear(0),
  ...ear(1),
]);

/** Hair grows where someone can see it, but not on the eyes or the nose, and the mop is cut above the eyes. */
const comb = (p: V3): [number, number, number] => {
  if (p[1] < -1.68 || p[0] > 0.75) return [0, 0, 0];
  if (p[2] < L + 0.02) return [p[2] < 0 ? 0.62 : 0.5, 1, 1];
  const eye = Math.hypot(
    (Math.abs(p[0]) - 0.205) / 0.056,
    (p[1] - 0.085) / 0.066,
    (p[2] - EYES[0][2]) / 0.1,
  );
  const tip = Math.hypot(p[0] / 0.15, (p[1] - 0.03) / 0.075);
  if (eye < 1 || (tip < 1 && p[2] > L + 0.7)) return [0, 0, 0];
  if (p[1] > 0.1 && p[2] > L + 0.22)
    return [0.4, 1.4, 1 - 0.62 * Math.exp(-(((Math.abs(p[0]) - 0.21) / 0.08) ** 2))];
  return p[2] > L + 0.5 ? [0.27, 2.6, 1] : [0.38, 1.4, 1];
};

export function sculptMo(hairs: number): Creature {
  const mesh = join(
    body.mesh([-1.3, -1.72, -3.1], [1.5, 1.2, L + 0.1], 0.075),
    body.mesh([-0.66, -0.4, L], [0.66, 0.46, L + 0.92], 0.032),
  );
  return {
    mesh,
    hair: body.grow(mesh, hairs, 0.15, 11, comb),
    things: [
      ...[EYE_FAR, EYE_NEAR].map((bone, i) =>
        thing(
          [{ bones: [bone, bone], from: EYES[i], size: [0.038, 0.052, 0.032], tip: '#150d0b' }],
          0.009,
          'eye',
        ),
      ),
      thing(
        [
          {
            bones: [HEAD, HEAD],
            from: [0, 0.035, L + 0.795],
            size: [0.158, 0.074, 0.07],
            tip: '#2b1b1d',
          },
          {
            bones: [HEAD, HEAD],
            from: [0, -0.025, L + 0.822],
            size: [0.07, 0.055, 0.046],
            melt: 0.06,
            tip: '#2b1b1d',
          },
          {
            bones: [HEAD, HEAD],
            from: [0.08, 0.012, L + 0.868],
            size: [0.032, 0.019, 0.034],
            melt: 0.024,
            cut: true,
            tip: '#2b1b1d',
          },
          {
            bones: [HEAD, HEAD],
            from: [-0.08, 0.012, L + 0.868],
            size: [0.032, 0.019, 0.034],
            melt: 0.024,
            cut: true,
            tip: '#2b1b1d',
          },
        ],
        0.011,
        'skin',
      ),
    ],
  };
}

/** Runs the neck from `base` to the head without changing its length: the closer the head, the higher the bend. */
export function reach(rig: Rig, base: V3, body: Quat, first: V3, head: V3, face: Quat, last: V3) {
  const point = (h: number, t: number): V3 => {
    const [a, b, c, d] = [(1 - t) ** 3, 3 * t * (1 - t) ** 2, 3 * t * t * (1 - t), t ** 3];
    const [p, q] = [along(base, first, h), along(head, last, -h)];
    return [0, 1, 2].map((k) => base[k] * a + p[k] * b + q[k] * c + head[k] * d) as V3;
  };
  const STEPS = 24;
  const walk = (h: number) => Array.from({ length: STEPS + 1 }, (_, i) => point(h, i / STEPS));
  const total = (line: V3[]) => line.slice(1).reduce((sum, p, i) => sum + long(sub(p, line[i])), 0);
  let [low, high] = [0.02, 2.6];
  for (let i = 0; i < 14; i++) {
    const h = (low + high) / 2;
    if (total(walk(h)) < NECK_LONG) low = h;
    else high = h;
  }
  const line = walk(low);
  const piece = total(line) / PIECES;
  const stops: V3[] = [base];
  let gone = 0;
  for (let i = 1; i <= STEPS; i++) {
    const step = long(sub(line[i], line[i - 1]));
    while (stops.length < PIECES && gone + step >= piece * stops.length)
      stops.push(
        add(
          line[i - 1],
          sub(line[i], line[i - 1]).map((v) => (v * (piece * stops.length - gone)) / step) as V3,
        ),
      );
    gone += step;
  }
  stops.push(head);
  rig.place[BODY] = base;
  rig.turn[BODY] = body;
  let [turned, way]: [Quat, V3] = [body, spin(body, [0, 0, 1])];
  for (let i = 0; i < PIECES; i++) {
    const next = unit(sub(stops[i + 1], stops[i]));
    turned = then(swing(way, next), turned);
    way = next;
    rig.place[NECK + i] = stops[i];
    rig.turn[NECK + i] = turned;
  }
  rig.place[HEAD] = head;
  rig.turn[HEAD] = face;
  for (let i = HEAD + 1; i < joints.length; i++) rig.follow(i);
}
