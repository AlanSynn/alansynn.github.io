// The bench for a browser without WebGL: the same scene, cut from paper.

import { BORI, SHELF, type Body } from './bori';
import { COBALT, art, figure, legs, works, type Art, type Look } from './flat';
import { STAMP } from './render';
import type { Mark, Scene, Show } from './stage';

const WALL = '#cbe4e0',
  RAW = '#edd2a6',
  TABLE = '#cdae88',
  LOOK: Look = { wire: '#8d9294', wood: '#e8c795', seam: WALL };

export class Paper implements Show {
  private g: CanvasRenderingContext2D;
  private body = BORI;
  private art: Art = art(BORI, WALL);
  private marks: Mark[] = [];
  constructor(readonly canvas: HTMLCanvasElement) {
    this.g = canvas.getContext('2d')!;
  }
  shape(body: Body) {
    this.body = body;
    this.art = art(body, WALL);
  }
  mark(row: number, draw: Mark) {
    this.marks[row] = draw;
  }
  size(width: number, height: number, share: number) {
    this.canvas.width = Math.round(width * share);
    this.canvas.height = Math.round(height * share);
  }

  draw({ track, shift, wheels, up, pose, view, chips }: Scene) {
    const { g, canvas } = this,
      k = canvas.width / view.width,
      left = view.middle[0] - view.width / 2,
      right = left + view.width;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = WALL;
    g.fillRect(0, 0, canvas.width, canvas.height);
    g.setTransform(k, 0, 0, -k, -left * k, (view.middle[1] + view.height / 2) * k);
    g.fillStyle = TABLE;
    g.fillRect(left, -900, view.width, 900);
    legs(g, LOOK);
    const wood = (from: number, to: number, fill: string) => {
      const a = Math.max(from, left),
        b = Math.min(to, right);
      if (b <= a) return;
      g.beginPath();
      g.moveTo(a, 0);
      for (let x = a; x < b; x += 1.5) g.lineTo(x, track.height(x + shift));
      g.lineTo(b, track.height(b + shift - 0.01));
      g.lineTo(b, 0);
      g.fillStyle = fill;
      g.fill();
    };
    const write = (row: number, x: number, y: number, fill: string) => {
      g.save();
      g.translate(x, y + STAMP[1]);
      g.scale(1, -1);
      g.fillStyle = fill;
      this.marks[row]?.(g, STAMP[0], STAMP[1]);
      g.restore();
    };
    for (let X = left + shift; X < right + shift;) {
      const { piece, start } = track.find(X),
        long = piece.line.length,
        x = start - shift,
        dry = Math.min(long, piece.paint);
      wood(x + dry, x + long + 0.6, RAW);
      wood(x, x + dry + (dry < long ? 0 : 0.6), COBALT);
      if (piece.stamp < 4) {
        write(piece.stamp, x + 22, 8.5, dry < 60 ? '#6b4a26' : RAW);
        g.beginPath();
        g.roundRect(x + long - 51.6, 13.4, 35.2, 13.2, 6.6);
        g.fillStyle = '#3a3029';
        g.fill();
      }
      X = Math.max(X + 1, start + long + 0.01);
    }
    works(g, up, wheels, shift, LOOK);
    write(4, -95, SHELF - 15.4, '#6b4a26');
    figure(g, this.body, this.art, pose);
    g.fillStyle = RAW;
    for (const c of chips) {
      g.save();
      g.translate(c.x, c.y);
      g.rotate(c.turn);
      g.fillRect(-c.size, -c.size / 2, c.size * 2, c.size);
      g.restore();
    }
  }
}
