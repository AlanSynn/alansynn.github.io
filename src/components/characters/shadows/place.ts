// Where everything stands. The sheet hangs between two poles, the lamp burns behind it, and the seats are in front.
//
// The theatre has its own directions: `u` runs along the sheet, to the right for whoever sits in the seats, `y` goes up,
// and `w` goes from the sheet to the lamp. All of it is in the units of the clearing.
import { add, along, dot, sub, type V3 } from '../stage/math';
import type { View } from '../stage/camera';

const TURN = 0.435;
/** The middle of the sheet on the ground, the way to the lamp, and the way along the sheet. */
export const MIDDLE: V3 = [0.6, 0, -0.25],
  TO_LAMP: V3 = [Math.cos(TURN), 0, -Math.sin(TURN)],
  ALONG: V3 = [Math.sin(TURN), 0, Math.cos(TURN)];
/** How far the lamp is from the sheet, how high it burns, and how big the flame is. */
export const FAR = 1.5,
  HIGH = 0.64,
  FLAME = 0.024;
/** The lower and the upper edge of the sheet, and the ground its puppets walk on. */
export const LOW = 0.12,
  TOP = 1.24,
  FLOOR = 0.4;

export type Own = [u: number, y: number, w: number];
export const world = ([u, y, w]: Own): V3 =>
  add(along(along(MIDDLE, ALONG, u), TO_LAMP, w), [0, y, 0]);
export const own = (p: V3): Own => {
  const d = sub(p, MIDDLE);
  return [dot(d, ALONG), p[1], dot(d, TO_LAMP)];
};
/** Where the light throws a point: the place on the sheet, and how much bigger things are there. */
export const thrown = ([u, y, w]: Own): [number, number, number] => {
  const more = FAR / Math.max(0.05, FAR - w);
  return [u * more, HIGH + (y - HIGH) * more, more];
};
/** The way back: where something has to be so that its shadow is there, `more` times as big. */
export const held = (u: number, y: number, more: number): Own => [
  u / more,
  HIGH + (y - HIGH) / more,
  FAR - FAR / more,
];
/** How soft the edge of a shadow is on the sheet. The flame is small, but it is not a point. */
export const soft = (more: number) => FLAME * (more - 1);

/** The place behind a point of the picture, on the plane through `at` that looks along `n`. */
export function under(view: View, x: number, y: number, at: V3, n: V3): V3 {
  const ray = sub(view.reach(x, y, at), view.eye);
  return along(view.eye, ray, dot(sub(at, view.eye), n) / dot(ray, n));
}
