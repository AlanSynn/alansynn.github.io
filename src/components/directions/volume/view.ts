// The camera. Straight on it is almost parallel, so the solid lands exactly on
// its drawing. As it turns, the lens opens and depth appears.

import type { Vec3 } from './gesture';

export interface Pose {
  /** Degrees around the vertical. 0 faces the paper, 90 looks along it. */
  yaw: number;
  /** Degrees above the horizon. */
  pitch: number;
  /** Height of the picture at the target, in paper units. */
  height: number;
  /** Where the target sits in the picture, from -1 to 1. */
  x: number;
  y: number;
  target: Vec3;
}

export interface Camera {
  matrix: Float32Array;
  eye: Vec3;
  right: Vec3;
  up: Vec3;
  back: Vec3;
  focal: number;
  aspect: number;
  shift: [number, number];
  /** 1 facing the paper, 0 once the solid has opened up. */
  flat: number;
}

const RAD = Math.PI / 180;
const smooth = (a: number, b: number, v: number) => {
  const k = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return k * k * (3 - 2 * k);
};

export function camera(pose: Pose, aspect: number): Camera {
  const turned = Math.hypot(pose.yaw, pose.pitch * 1.4);
  const lens = 2.4 + 27 * smooth(0, 38, turned);
  const focal = 1 / Math.tan((lens * RAD) / 2);
  const distance = (pose.height / 2) * focal;
  const cy = Math.cos(pose.yaw * RAD);
  const sy = Math.sin(pose.yaw * RAD);
  const cp = Math.cos(pose.pitch * RAD);
  const sp = Math.sin(pose.pitch * RAD);
  const back: Vec3 = [sy * cp, sp, cy * cp];
  const right: Vec3 = [cy, 0, -sy];
  const up: Vec3 = [-sp * sy, cp, -sp * cy];
  const eye: Vec3 = [
    pose.target[0] + back[0] * distance,
    pose.target[1] + back[1] * distance,
    pose.target[2] + back[2] * distance,
  ];
  const near = Math.max(0.4, distance - 16);
  const far = distance + 60;
  const at = (v: Vec3) => -(v[0] * eye[0] + v[1] * eye[1] + v[2] * eye[2]);
  const tx = at(right);
  const ty = at(up);
  const tz = at(back);
  const A = (far + near) / (near - far);
  const B = (2 * far * near) / (near - far);
  const fx = focal / aspect;
  // projection * view, column by column, with the off-centre shift folded in
  const matrix = new Float32Array(16);
  for (let k = 0; k < 3; k++) {
    matrix[k * 4] = fx * right[k] - pose.x * back[k];
    matrix[k * 4 + 1] = focal * up[k] - pose.y * back[k];
    matrix[k * 4 + 2] = A * back[k];
    matrix[k * 4 + 3] = -back[k];
  }
  matrix[12] = fx * tx - pose.x * tz;
  matrix[13] = focal * ty - pose.y * tz;
  matrix[14] = A * tz + B;
  matrix[15] = -tz;
  return {
    matrix,
    eye,
    right,
    up,
    back,
    focal,
    aspect,
    shift: [pose.x, pose.y],
    flat: 1 - smooth(1.5, 17, turned),
  };
}

/** Screen position in pixels, plus distance from the eye. */
export function project(cam: Camera, p: Vec3, width: number, height: number): Vec3 {
  const m = cam.matrix;
  const x = m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12];
  const y = m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13];
  const w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15];
  return [((x / w + 1) / 2) * width, ((1 - y / w) / 2) * height, w];
}

/** Direction of the sight line through a pixel. */
export function ray(cam: Camera, px: number, py: number, width: number, height: number): Vec3 {
  const nx = ((px / width) * 2 - 1 - cam.shift[0]) * (cam.aspect / cam.focal);
  const ny = (1 - (py / height) * 2 - cam.shift[1]) / cam.focal;
  return [
    cam.right[0] * nx + cam.up[0] * ny - cam.back[0],
    cam.right[1] * nx + cam.up[1] * ny - cam.back[1],
    cam.right[2] * nx + cam.up[2] * ny - cam.back[2],
  ];
}

/** Where a sight line meets the plane parallel to the paper at depth z. */
export function onPlane(cam: Camera, dir: Vec3, z: number): [number, number] | null {
  if (Math.abs(dir[2]) < 0.12 * Math.hypot(...dir)) return null;
  const k = (z - cam.eye[2]) / dir[2];
  if (k <= 0) return null;
  return [cam.eye[0] + dir[0] * k, cam.eye[1] + dir[1] * k];
}
