// Bori: a small persimmon rabbit with one ear up, one ear down and a blue bag.
// Seen from the front, the upright ear is on the viewer's left and the bag on the viewer's right.
import { add, along, mul, sub, unit, type V3 } from './math';
import { Sculpture, band, thing, type Creature, type Part } from './sculpt';

/** Bones. Each turns around its place in the resting body and follows its parent. */
export const HIPS = 0,
  CHEST = 1,
  HEAD = 2,
  EAR_UP = 3, // three bones each
  EAR_DOWN = 6,
  ARM_FAR = 9, // two bones each; the far arm does the greeting
  ARM_NEAR = 11,
  FOOT_FAR = 13,
  FOOT_NEAR = 14,
  TAIL = 15,
  BAG = 16,
  EYE_FAR = 17,
  EYE_NEAR = 18,
  MOUTH = 19;
export const joints: { at: V3; parent: number }[] = [
  { at: [0, 0.2, 0], parent: -1 },
  { at: [0, 0.42, 0], parent: HIPS },
  { at: [0, 0.6, 0], parent: CHEST },
  { at: [-0.155, 1.0, -0.03], parent: HEAD },
  { at: [-0.185, 1.18, -0.04], parent: EAR_UP },
  { at: [-0.205, 1.35, -0.045], parent: EAR_UP + 1 },
  { at: [0.155, 1.0, -0.03], parent: HEAD },
  { at: [0.25, 1.13, -0.02], parent: EAR_DOWN },
  { at: [0.395, 1.09, 0.03], parent: EAR_DOWN + 1 },
  { at: [-0.18, 0.5, 0.05], parent: CHEST },
  { at: [-0.285, 0.4, 0.1], parent: ARM_FAR },
  { at: [0.18, 0.5, 0.05], parent: CHEST },
  { at: [0.285, 0.4, 0.1], parent: ARM_NEAR },
  { at: [-0.13, 0.12, 0.02], parent: HIPS },
  { at: [0.13, 0.12, 0.02], parent: HIPS },
  { at: [0, 0.22, -0.2], parent: HIPS },
  { at: [0.295, 0.4, 0.145], parent: HIPS },
  { at: [-0.142, 0.815, 0.276], parent: HEAD },
  { at: [0.142, 0.815, 0.276], parent: HEAD },
  { at: [0, 0.72, 0.33], parent: HEAD },
];
/** Where the ears and the paws end in the resting body. */
export const EAR_TIPS: [V3, V3] = [
  [-0.212, 1.45, -0.03],
  [0.5, 0.83, 0.06],
];
export const PAW: [V3, V3] = [
  [-0.375, 0.315, 0.15],
  [0.375, 0.315, 0.15],
];

const orange = { root: '#c23d0c', tip: '#ff6a30' },
  cream = { root: '#eccba0', tip: '#fff3de' },
  inside = { root: '#f0a47c', tip: '#ffd0ae' };
const nose: V3 = [0, 0.77, 0.36];
/** Hair on the face grows away from the nose, everywhere else towards the ground or the paws. */
const fromNose = (p: V3): V3 => add(sub(p, nose), [0, -0.06, -0.05]);
const down = (): V3 => [0, -1, 0.12];
const limb = (from: V3, to: V3) => (): V3 => sub(to, from);

const ear = (side: number, bone: number, points: V3[], sizes: number[], flat: V3): Part[] =>
  points.slice(1).map((to, i) => ({
    bones: [bone + Math.min(i, 2), bone + Math.min(i + 1, 2)],
    from: points[i],
    to,
    size: [sizes[i], sizes[i + 1]],
    flat: [flat, 0.5],
    melt: i ? 0.03 : 0.05,
    ...orange,
    hair: 0.03,
    lie: limb(points[i], add(to, [side * 0.02, 0, 0])),
  }));
const arm = (side: number, bone: number): Part[] => {
  const [a, b, c]: V3[] = [
    [side * 0.17, 0.5, 0.05],
    [side * 0.285, 0.4, 0.1],
    [side * 0.35, 0.335, 0.135],
  ];
  const paw: V3 = [side * 0.372, 0.318, 0.147];
  return [
    {
      bones: [bone, bone + 1],
      from: a,
      to: b,
      size: [0.075, 0.066],
      melt: 0.05,
      ...orange,
      hair: 0.033,
      lie: limb(a, b),
    },
    {
      bones: [bone + 1, bone + 1],
      from: b,
      to: c,
      size: [0.066, 0.064],
      melt: 0.03,
      ...orange,
      hair: 0.031,
      lie: limb(b, c),
    },
    {
      bones: [bone + 1, bone + 1],
      from: paw,
      size: [0.08, 0.076, 0.078],
      melt: 0.026,
      ...cream,
      hair: 0.026,
      lie: limb(b, c),
    },
  ];
};
const foot = (side: number, bone: number): Part[] => [
  {
    bones: [HIPS, bone],
    from: [side * 0.13, 0.17, 0],
    to: [side * 0.135, 0.075, 0.02],
    size: [0.1, 0.075],
    melt: 0.06,
    ...orange,
    hair: 0.034,
    lie: down,
  },
  {
    bones: [bone, bone],
    from: [side * 0.138, 0.06, 0.085],
    size: [0.088, 0.06, 0.13],
    melt: 0.03,
    ...cream,
    hair: 0.026,
    lie: () => [0, -0.1, 1],
  },
];

const torso: Part[] = [
  {
    bones: [HIPS, HIPS],
    from: [0, 0.27, 0],
    size: [0.26, 0.212, 0.23],
    melt: 0.1,
    ...orange,
    hair: 0.042,
    lie: down,
  },
  {
    bones: [CHEST, CHEST],
    from: [0, 0.45, 0],
    size: [0.2, 0.17, 0.172],
    melt: 0.1,
    ...orange,
    hair: 0.042,
    lie: down,
  },
];
const body = new Sculpture([
  ...torso,
  {
    bones: [HEAD, HEAD],
    from: [0, 0.82, 0.01],
    size: [0.35, 0.25, 0.272],
    melt: 0.06,
    ...orange,
    hair: 0.042,
    lie: fromNose,
  },
  {
    bones: [HEAD, HEAD],
    from: [-0.2, 0.745, 0.07],
    size: [0.165, 0.13, 0.158],
    melt: 0.09,
    ...orange,
    hair: 0.05,
    lie: fromNose,
  },
  {
    bones: [HEAD, HEAD],
    from: [0.2, 0.745, 0.07],
    size: [0.165, 0.13, 0.158],
    melt: 0.09,
    ...orange,
    hair: 0.05,
    lie: fromNose,
  },
  {
    bones: [HEAD, HEAD],
    from: [0, 0.732, 0.235],
    size: [0.128, 0.084, 0.09],
    melt: 0.04,
    ...cream,
    hair: 0.022,
    lie: fromNose,
  },
  {
    bones: [TAIL, TAIL],
    from: [0, 0.23, -0.245],
    size: [0.08, 0.08, 0.075],
    melt: 0.03,
    ...cream,
    hair: 0.06,
    lie: (p) => sub(p, [0, 0.23, -0.2]),
  },
  ...ear(
    -1,
    EAR_UP,
    [
      [-0.15, 0.98, -0.02],
      [-0.182, 1.16, -0.035],
      [-0.205, 1.32, -0.04],
      [-0.212, 1.45, -0.03],
    ],
    [0.066, 0.088, 0.082, 0.05],
    [0.1, 0, 1],
  ),
  {
    bones: [EAR_UP, EAR_UP + 2],
    from: [-0.17, 1.09, 0.012],
    to: [-0.208, 1.4, 0.01],
    size: [0.036, 0.034],
    flat: [[0.1, 0, 1], 0.55],
    melt: 0.012,
    ...inside,
    hair: 0.014,
    lie: () => [0, 1, 0],
  },
  ...ear(
    1,
    EAR_DOWN,
    [
      [0.15, 0.98, -0.02],
      [0.25, 1.13, -0.01],
      [0.395, 1.085, 0.03],
      [0.5, 0.83, 0.06],
    ],
    [0.066, 0.086, 0.094, 0.055],
    [0.3, 0.5, 0.8],
  ),
  ...arm(-1, ARM_FAR),
  ...arm(1, ARM_NEAR),
  ...foot(-1, FOOT_FAR),
  ...foot(1, FOOT_NEAR),
]);

/** The bag is modelled facing forward and turned onto the hip by its bone. */
export const BAG_TURN = 0.62;
const bag = joints[BAG].at;
const hang = (x: number, y: number, z: number): V3 => add(bag, [x, y - 0.13, z]);
/** The middle of the bag's flap, for its stitches. */
export const FLAP: V3 = hang(0, 0.03, 0.05);

/** The strap runs from the bag over the other shoulder and back, close to the body. */
const trunk = new Sculpture(torso);
const STRAP_WIDE = 0.042;
const strap = (() => {
  const shoulder: V3 = [-0.135, 0.56, -0.005];
  const middle: V3 = [0.03, 0.44, 0.02];
  const u = unit(sub(joints[BAG].at, shoulder));
  const v = unit(sub([0, 0, 1], mul(u, u[2])));
  return Array.from({ length: 56 }, (_, i) => {
    const a = (i / 56) * Math.PI * 2;
    const way = add(mul(u, Math.cos(a)), mul(v, Math.sin(a)));
    let at = middle;
    // Walk outwards until just above the skin.
    for (let k = 0; k < 24; k++) at = along(at, way, 0.012 - trunk.distance(at));
    return { at, out: trunk.normal(at) };
  });
})();
/** Where the near paw holds on to it. */
export const HOLD: V3 = strap.reduce((a, b) =>
  Math.hypot(b.at[0] - 0.1, b.at[1] - 0.45, b.at[2] - 0.2) <
  Math.hypot(a.at[0] - 0.1, a.at[1] - 0.45, a.at[2] - 0.2)
    ? b
    : a,
).at;

/** No hair on the eyes, the nose or under the strap, and only thin hair next to them. */
const comb = (p: V3): [number, number, number] => {
  if (p[1] > 1.02) return [0.4, 1, 1];
  if (p[1] < 0.62 && trunk.distance(p) < 0.02) {
    const near = Math.min(
      ...strap.map(({ at }) => Math.hypot(at[0] - p[0], at[1] - 0.004 - p[1], at[2] - p[2])),
    );
    if (near < STRAP_WIDE * 0.62) return [0, 0, 0];
  }
  if (p[2] < 0.2) return [0.48, 1, 1];
  // Hair on the face grows away from the nose, so it is the side towards the nose that has to stay clear.
  const eye = Math.hypot((Math.abs(p[0]) - 0.131) / 0.036, (p[1] - 0.812) / 0.042);
  const middle = Math.hypot(p[0] / 0.022, (p[1] - 0.778) / 0.015);
  if (Math.min(eye, middle) < 1) return [0, 0, 0];
  return [0.4, 1.5, p[2] > 0.27 ? 0.85 : 1];
};

export function sculptBori(hairs: number): Creature {
  const mesh = body.mesh([-0.58, -0.03, -0.4], [0.66, 1.56, 0.4], 0.026);
  return {
    mesh,
    hair: body.grow(mesh, hairs, 0.055, 7, comb),
    things: [
      ...[EYE_FAR, EYE_NEAR].map((eye) =>
        thing(
          [
            {
              bones: [eye, eye],
              from: joints[eye].at,
              size: [0.027, 0.039, 0.022],
              tip: '#1c0d0a',
            },
          ],
          0.007,
          'eye',
        ),
      ),
      thing(
        [
          {
            bones: [HEAD, HEAD],
            from: [0, 0.778, 0.345],
            size: [0.026, 0.0175, 0.017],
            tip: '#7d2e1e',
          },
        ],
        0.006,
        'skin',
      ),
      thing(
        [-4, -3, -2, -1, 0, 1, 2, 3].map((i) => {
          // A small smile, sewn on.
          const point = (k: number): V3 => [
            k * 0.0095,
            0.7165 + 0.00085 * k * k,
            0.3465 - 0.0005 * k * k,
          ];
          return {
            bones: [MOUTH, MOUTH],
            from: point(i),
            to: point(i + 1),
            size: [0.0038, 0.0038],
            tip: '#6b2816',
          };
        }),
        0.0022,
        'thread',
      ),
      thing(
        [
          {
            bones: [BAG, BAG],
            from: hang(0, 0, 0),
            size: [0.135, 0.105, 0.05],
            edge: 0.034,
            tip: '#1d3fcf',
          },
          {
            bones: [BAG, BAG],
            from: hang(0, 0.03, 0.036),
            size: [0.143, 0.082, 0.03],
            edge: 0.026,
            tip: '#2750ee',
          },
          ...[-1, 1].map((side) => ({
            bones: [BAG, BAG] as [number, number],
            from: hang(side * 0.112, 0.09, 0),
            to: hang(side * 0.012, 0.142, 0.004),
            size: [0.017, 0.015],
            tip: '#2750ee',
          })),
        ],
        0.012,
        'cloth',
      ),
      { mesh: band(strap, STRAP_WIDE, 0.013, trunk, '#2750ee'), finish: 'cloth' },
      thing(
        [
          {
            bones: [BAG, BAG],
            from: hang(0, -0.028, 0.07),
            size: [0.024, 0.024, 0.013],
            tip: '#ffc53d',
          },
        ],
        0.006,
        'gold',
      ),
      // The ring that the bag hangs from.
      thing(
        [
          {
            bones: [BAG, BAG],
            from: hang(0, 0.145, 0.012),
            size: [0.022, 0.022, 0.014],
            tip: '#ffc53d',
          },
        ],
        0.006,
        'gold',
      ),
    ],
  };
}
