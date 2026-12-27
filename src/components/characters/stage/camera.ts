// A camera that is told what should appear where, instead of where to stand.
import { add, along, cross, dot, mul, unit, type V3 } from './math';

export interface Shot {
  /** This point of the world appears at this place in the picture, at this many pixels per unit. */
  point: V3;
  at: [number, number];
  scale: number;
  /** Direction from the point towards the camera, and how far away it stands. */
  from: V3;
  far: number;
}
export interface View {
  look: Float32Array;
  eye: V3;
  focal: number;
  /** From the world to the picture, in CSS pixels. */
  place(p: V3): [number, number];
  /** From a place in the picture to a point on the plane through `on` that faces the camera. */
  reach(x: number, y: number, on: V3): V3;
}

export function aim({ point, at, scale, from, far }: Shot, width: number, height: number): View {
  const z = unit(from),
    x = unit(cross([0, 1, 0], z)),
    y = cross(z, x);
  const eye = along(point, z, far);
  const focal = scale * far;
  const [sx, sy] = [(2 * at[0]) / width - 1, 1 - (2 * at[1]) / height];
  const [fx, fy] = [(2 * focal) / width, (2 * focal) / height];
  const [near, end] = [0.2, 60];
  const [a, b] = [(end + near) / (near - end), (2 * end * near) / (near - end)];
  const rows = [
    [...x.map((v, k) => v * fx - z[k] * sx), -dot(x, eye) * fx + dot(z, eye) * sx],
    [...y.map((v, k) => v * fy - z[k] * sy), -dot(y, eye) * fy + dot(z, eye) * sy],
    [...z.map((v) => v * a), -dot(z, eye) * a + b],
    [...z.map((v) => -v), dot(z, eye)],
  ];
  return {
    look: new Float32Array(Array.from({ length: 16 }, (_, i) => rows[i % 4][i >> 2])),
    eye,
    focal,
    place(p) {
      const [u, v, , w] = rows.map((r) => r[0] * p[0] + r[1] * p[1] + r[2] * p[2] + r[3]);
      return [((u / w + 1) / 2) * width, ((1 - v / w) / 2) * height];
    },
    reach(px, py, on) {
      const u = ((2 * px) / width - 1 - sx) / fx,
        v = (1 - (2 * py) / height - sy) / fy;
      const ray = add(add(mul(x, u), mul(y, v)), mul(z, -1));
      const t = (dot(on, z) - dot(eye, z)) / dot(ray, z);
      return along(eye, ray, t);
    },
  };
}
