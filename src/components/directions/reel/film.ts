// The three shots, and where each maker's hand is in every frame.
//
// Sheets come from prepare.py. `turn` is how far the crank has gone since frame
// 0, in degrees. Marc's crank arm and Tom's pin were read off the film frame by
// frame, so a visitor who drags the handle is dragging the hand in the footage.
// Lu moves her elephant from behind the canvas, where no camera sees it, so her
// dial turns evenly and is ours.

export interface Shot {
  src: string;
  /** Cell size in the sheet, and the number of cells per row. */
  cell: [number, number];
  columns: number;
  frames: number;
  /** Size of the filmed area in film pixels. */
  film: [number, number];
  /** Centre and radius of the crank, in film pixels. */
  hub: [number, number];
  arm: number;
  /** Angle of the handle at frame 0, and which way it goes round. */
  start: number;
  way: 1 | -1;
  turn: number[];
  /** Frames in which the gesture leaves the maker's hand and falls. */
  fall?: [number, number];
  /** Rows of the film that leave a wake, and the row below which skin is left out of it. */
  wake: number;
  hand: number;
  /** Mist over the floor, so that type can stand there: density, and where it starts. */
  ground: [number, number];
  /** Where the film rests, with the gesture raised and about to come down. */
  rest: number;
  /** Room beside the crank for a line of type, in film pixels. */
  cue: [number, number];
  page: string;
  ink: string;
}

const even = (from: number, step: number, count: number) =>
  Array.from({ length: count }, (_, i) => from + i * step);

const marc = [
  ...even(33.4, 9.6, 17),
  200,
  212,
  218,
  226,
  233,
  238,
  246,
  250,
  261,
  268,
  272,
  279,
  293,
  ...even(307, 9.6, 9),
];
const tom = [
  206, 191, 178, 170, 165, 160, 157, 155, 152, 148, 145, 139, 134, 126, 114, 92, 78, 64, 57, 53, 49,
  41, 28, 20, 11, 0, -14, -24, -37, -50, -64, -78, -90, -100, -108, -113, -118, -130, -143,
];

export const shots: Record<'robot' | 'cheer' | 'elephant', Shot> = {
  robot: {
    src: '/directions/reel/robot.webp',
    cell: [334, 548],
    columns: 7,
    frames: 39,
    film: [334, 548],
    hub: [163, 444],
    arm: 48,
    start: marc[0],
    way: 1,
    turn: marc.map((a) => a - marc[0]),
    fall: [16, 20],
    wake: 336,
    hand: 292,
    ground: [5, 0.42],
    rest: 14,
    cue: [226, 428],
    page: '#f3cf1b',
    ink: '#1d1d1f',
  },
  cheer: {
    src: '/directions/reel/cheer.webp',
    cell: [341, 533],
    columns: 7,
    frames: 39,
    film: [396, 620],
    hub: [145, 545],
    arm: 38,
    start: tom[0],
    way: -1,
    turn: tom.map((a) => tom[0] - a),
    fall: [21, 26],
    wake: 297,
    hand: 297,
    ground: [5, 0.42],
    rest: 19,
    cue: [14, 352],
    page: '#2c2725',
    ink: '#faf7f2',
  },
  elephant: {
    src: '/directions/reel/elephant.webp',
    cell: [358, 429],
    columns: 8,
    frames: 52,
    film: [448, 536],
    hub: [75, 222],
    arm: 56,
    start: 297.7,
    way: -1,
    turn: even(0, 360 / 52, 52),
    wake: 536,
    hand: 536,
    ground: [9, 0.26],
    rest: 30,
    cue: [16, 322],
    page: '#eef2f6',
    ink: '#1d1d1f',
  },
};

export type ShotName = keyof typeof shots;

/** Handle angle for a playhead that counts frames and may run past one turn. */
export function angleAt(shot: Shot, t: number) {
  const n = shot.frames,
    lap = Math.floor(t / n),
    f = t - lap * n,
    i = Math.floor(f);
  const next = i + 1 < n ? shot.turn[i + 1] : 360;
  return lap * 360 + shot.turn[i] + (next - shot.turn[i]) * (f - i);
}

/** The inverse: which frame shows the handle at this angle. */
export function frameAt(shot: Shot, degrees: number) {
  const lap = Math.floor(degrees / 360),
    d = degrees - lap * 360;
  let i = shot.turn.length - 1;
  while (i > 0 && shot.turn[i] > d) i--;
  const next = i + 1 < shot.frames ? shot.turn[i + 1] : 360;
  return lap * shot.frames + i + (d - shot.turn[i]) / (next - shot.turn[i]);
}

const loaded = new Map<string, Promise<HTMLImageElement>>();
export function load(src: string) {
  let image = loaded.get(src);
  if (!image) {
    const el = new Image();
    el.src = src;
    image = el.decode().then(() => el);
    loaded.set(src, image);
  }
  return image;
}
