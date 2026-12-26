// The turned solid as a still picture, drawn at build time.
import { SAMPLES, crossings, duration, figureEight } from './gesture';
import { frameBand, makeBand } from './band';
import { paintSVG } from './paint-svg';
import type { RGB } from './paint-gl';
import { camera } from './view';

const rgb = (hex: string) => [1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16) / 255) as RGB;

export function stillPicture(width = 1440, height = 900) {
  const g = figureEight();
  const band = makeBand(SAMPLES);
  frameBand(g, band);
  const visit = crossings(g)[0];
  const change = g.t[Math.round((visit.first + visit.second) / 2)];
  return paintSVG(
    {
      camera: camera(
        { yaw: 40, pitch: 19, height: 4.4, x: 0.3, y: -0.02, target: [0, 0, 1.2] },
        width / height,
      ),
      palette: {
        paper: rgb('#fafafc'),
        ink: rgb('#1d1d1f'),
        ghost: rgb('#c9c9d4'),
        side: rgb('#ffd966'),
        floor: rgb('#ff7eb6'),
        front: rgb('#0071e3'),
        back: rgb('#ff5a36'),
        edge: rgb('#ffffff'),
        rest: rgb('#ffffff'),
      },
      room: { side: -2.1, floor: -1.75 },
      length: duration(g),
      second: g.second,
      drawn: Infinity,
      apart: 0,
      strings: 0,
      sight: 0,
      rest: [change, change, 0],
      focus: [0, 1, 0],
      before: 0,
      dark: false,
    },
    g,
    band,
    width,
    height,
    7,
  );
}
