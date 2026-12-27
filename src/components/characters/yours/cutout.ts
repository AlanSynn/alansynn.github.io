// The same somebody as a paper figure: its own outline, with the part that greets stretched out towards Mo.
import type { Cutout } from '../meeting/paper';
import { between, type V3 } from '../stage/math';
import { Guest } from './guest';
import type { Dye } from './plush';
import { EYE } from './plush';

const MM = 45; // millimetres on paper for one unit of the clearing
const INK = '#131a38';
const n = (v: number) => String(+v.toFixed(2));

/** Where a limb bends, its edge can fold over itself. Such small loops are cut off, and the rest gets a little smoother. */
function tidy(edge: V3[]) {
  let line = [...edge];
  const side = (a: V3, b: V3, c: V3) =>
    (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  for (let i = 0; i < line.length - 2; i++)
    for (let k = Math.min(line.length - 2, i + 16); k > i + 1; k--) {
      const [a, b, c, d] = [line[i], line[i + 1], line[k], line[k + 1]];
      const [s, t] = [side(c, d, a), side(c, d, b)];
      if (s * t >= 0 || side(a, b, c) * side(a, b, d) >= 0) continue;
      line.splice(i + 1, k - i, between(a, b, s / (s - t)));
      break;
    }
  for (let round = 0; round < 3; round++)
    line = line.map((p, i) => {
      const [a, b] = [line.at(i - 1)!, line[(i + 1) % line.length]];
      return between(p, between(a, b, 0.5), 0.5);
    });
  return line;
}

export function cutout(guest: Guest, wax: string, dye: Dye): Cutout {
  const twin = new Guest(guest.figure, guest.made, guest.size, dye);
  twin.turned = 0;
  twin.risen = twin.full = twin.fur = twin.awake = 1;
  guest.marks.forEach((p, i) => (twin.marks[i] = p));
  twin.x = twin.home = 0;
  // Whoever greeted with a part on the far side shows the one that is closer to Mo.
  if (guest.grip.tip[0] < 0.2 * guest.figure.box[0]) twin.take(guest.grip);
  // The fastener goes through something solid, and not through a face if there is any other place.
  const places = twin.figure.joints.flatMap(({ at: [x, y], r }, i) =>
    [
      [0, 0],
      [0, -0.6],
      [0.6, -0.2],
    ].map(([u, v]) => ({
      i,
      at: [x + u * r, y + v * r, 0] as V3,
      room: r * (1 - Math.hypot(u, v)),
    })),
  );
  // The part that greets has to meet a nose a little above that place, and a short one cannot go far for it.
  const { tip } = twin.grip;
  const good = ({ at: [x, y], room }: (typeof places)[number]) =>
    2 * Math.min(0.12, room) +
    Math.min(0.24, ...twin.marks.map(([u, v]) => Math.hypot(x - u, y - v))) -
    0.1 * Math.abs(x) -
    0.8 * Math.max(0, Math.abs(y + 0.1 - tip[1]) - 0.5 * twin.arm);
  const hole = places.reduce((a, b) => (good(b) > good(a) ? b : a));
  const high = hole.at[1] + 0.1;
  // On paper an arm is stretched out as far as it goes.
  const more = twin.grip.bone ? 0.22 * twin.arm : 0;
  const goal: V3 = [-twin.stand([0, high, 0]) - more, high, 0];
  const mood = {
    look: [-9, 1, 9] as V3,
    fear: 0,
    joy: 0,
    eager: 0.5,
    audience: [0, 0, 1] as V3,
  };
  for (let i = 0; i < 150; i++) twin.step(1 / 60, mood, goal, true);
  const line = tidy(twin.outline());
  const [left, pin] = twin.rig.at(hole.i, hole.at);
  const [xs, ys] = [0, 1].map((k) => line.map((p) => p[k]));
  const box = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  // It has to fit on its half of the page, and in the clearing.
  const k = Math.min(
    MM,
    84 / (box[1] - box[0]),
    56 / (box[3] - pin),
    30 / Math.max(0.1, pin - box[2]),
  );
  const put = ([x, y]: number[]) => `${n((x - left) * k)} ${n((pin - y) * k)}`;
  const eyes = twin.eyes
    .map(
      ({ at, r }) =>
        `<ellipse cx="${n((at[0] - left) * k)}" cy="${n((pin - at[1]) * k)}" rx="${n(r * k * 0.8)}" ry="${n(r * k * 1.05)}" fill="${INK}"/><circle cx="${n((at[0] - left + r * 0.25) * k)}" cy="${n((pin - at[1] - r * 0.35) * k)}" r="${n(r * k * 0.28)}" fill="#fff"/>`,
    )
    .join('');
  const [mx, my] = twin.mouth;
  const w = EYE(guest.figure.joints[guest.figure.face].r) * 1.1 * k;
  return {
    svg:
      `<path d="M${line.map(put).join('L')}Z" fill="${wax}" stroke="${INK}" stroke-width="0.6" stroke-linejoin="round"/>` +
      eyes +
      `<path d="M${n((mx - left) * k - w)} ${n((pin - my) * k)}q${n(w)} ${n(w * 0.8)} ${n(2 * w)} 0" fill="none" stroke="${INK}" stroke-width="0.6" stroke-linecap="round"/>`,
    reach: (left - twin.reach[0]) * k,
    box: [
      (Math.min(box[0], twin.reach[0]) - left) * k - 1,
      (pin - box[3]) * k - 1,
      (box[1] - left) * k + 1,
      (pin - box[2]) * k + 1,
    ],
  };
}
