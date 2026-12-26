// The two pictures and whatever the visitor has drawn on them, in millimetres.
//
// A pen only reaches the sides of the folds that face it. Each stroke is stored as the pieces
// that landed on each strip, so it can be drawn again at any size, on the page or in print.

import { TALL, WIDE, colors, wave, type Side } from './art';
import { seen, type Eye, type Fold } from './paper';

interface Piece {
  side: Side;
  strip: [number, number]; // left and right edge of the strip it landed on
  view: [number, number, number, number, number, number]; // from the screen, as it was, to the picture
  line: [number, number, number, number];
}
export interface Frame {
  folds: Fold[];
  eye: Eye;
  scale: number; // screen pixels per millimetre
  origin: number; // millimetres of picture before the first fold
  span: number; // millimetres of picture on all the folds together
  top: number; // where the sheet's own top edge is, in millimetres of picture
}

export class Ink {
  hand = true;
  private strokes: { pieces: Piece[]; width: number }[] = [];
  private listeners: ((side?: Side) => void)[] = [];

  onChange(f: (side?: Side) => void) {
    this.listeners.push(f);
  }
  private tell(side?: Side) {
    this.listeners.forEach((f) => f(side));
  }
  get marks() {
    return this.strokes.length;
  }

  begin(width: number) {
    this.strokes.push({ pieces: [], width });
  }
  /** Add one short line, given on the screen, to every strip it can reach from here. */
  reach(frame: Frame, [x0, y0]: [number, number], [x1, y1]: [number, number]) {
    const stroke = this.strokes.at(-1)!,
      { eye, scale, span, origin, top } = frame,
      r = stroke.width / 2 + 1;
    const touched = new Set<Side>();
    for (const { fold, at } of seen(frame.folds, eye, Math.min(x0, x1) - r, Math.max(x0, x1) + r)) {
      if (fold.to === fold.from) continue;
      const strip: [number, number] = [fold.from * span - origin, fold.to * span - origin];
      const along = (strip[1] - strip[0]) / (at[1] - at[0]),
        lean = (fold.z[1] - fold.z[0]) / (at[1] - at[0]) / eye.far;
      // A point on a fold stands in front of the wall, so its height shifts a little with its depth.
      const y = (y0 + y1) / 2 - eye.y,
        near = fold.z[0] / eye.far - lean * at[0];
      stroke.pieces.push({
        side: fold.side,
        strip,
        view: [
          along,
          (-y * lean) / scale,
          0,
          1 / scale,
          strip[0] - along * at[0],
          (-y * near) / scale + top,
        ],
        line: [x0, y0, x1, y1],
      });
      touched.add(fold.side);
    }
    touched.forEach((side) => this.tell(side));
    return touched;
  }
  undo() {
    this.strokes.pop();
    this.tell();
  }
  clear(hand: boolean) {
    this.strokes = [];
    this.hand = hand;
    this.tell();
  }

  /** Draw one picture. The canvas is already in millimetres, with the sheet's corner at 0, 0. */
  paint(g: CanvasRenderingContext2D, side: Side, ground: string) {
    if (this.hand) wave(g, side, ground);
    g.strokeStyle = colors.ink;
    g.lineCap = 'round';
    for (const { pieces, width } of this.strokes) {
      for (const { side: on, strip, view, line } of pieces) {
        if (on !== side) continue;
        g.save();
        g.beginPath();
        g.rect(strip[0] - 0.02, -TALL, strip[1] - strip[0] + 0.04, TALL * 3);
        g.clip();
        g.transform(...view);
        g.lineWidth = width;
        g.beginPath();
        g.moveTo(line[0], line[1]);
        g.lineTo(line[2], line[3] + 0.01);
        g.stroke();
        g.restore();
      }
    }
  }
}

export { WIDE, TALL };
