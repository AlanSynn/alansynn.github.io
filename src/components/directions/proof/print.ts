// The sheet as it leaves the printer: strips of the two pictures, side by side, at full size.

import { colors } from './art';
import { TALL, WIDE, type Ink } from './ink';

// The picture is as tall as the sheet is wide when every fold is a right angle, so on either
// paper the folds are right when the picture is square. US Letter keeps a white band on top.
export const papers = {
  a4: { name: 'A4', w: 297, h: 210 },
  letter: { name: 'US Letter', w: 279.4, h: 215.9 },
} as const;
export type PaperSize = keyof typeof papers;
const PLEATS = 12,
  DOTS = 11; // 11 dots per millimetre, about 280 per inch

export function sheet(ink: Ink, size: PaperSize) {
  const { w, h } = papers[size],
    canvas = document.createElement('canvas'),
    g = canvas.getContext('2d')!;
  const side = w / PLEATS / 2,
    fit = w / (2 * WIDE);
  canvas.width = Math.round(w * DOTS);
  canvas.height = Math.round(h * DOTS);
  g.scale(DOTS, DOTS);
  g.fillStyle = '#fff';
  g.fillRect(0, 0, w, h);
  g.imageSmoothingEnabled = false;
  for (const [n, face] of (['a', 'b'] as const).entries()) {
    const picture = document.createElement('canvas'),
      p = picture.getContext('2d')!,
      cut = side * DOTS;
    picture.width = Math.ceil((w / 2) * DOTS);
    picture.height = Math.ceil(TALL * fit * DOTS);
    p.fillStyle = colors[face];
    p.fillRect(0, 0, picture.width, picture.height);
    p.scale(fit * DOTS, fit * DOTS);
    ink.paint(p, face, colors[face]);
    for (let k = 0; k < PLEATS; k++)
      g.drawImage(
        picture,
        k * cut,
        0,
        cut,
        picture.height,
        (2 * k + n) * side,
        h - TALL * fit,
        side,
        picture.height / DOTS,
      );
  }
  g.strokeStyle = '#1d1d1f';
  g.lineWidth = 0.25; // where to fold: long ticks away from you, short ones toward you
  for (let i = 1; i < 2 * PLEATS; i++) {
    const length = i % 2 ? 9 : 6;
    g.beginPath();
    g.moveTo(i * side, 0);
    g.lineTo(i * side, length);
    g.moveTo(i * side, h - length);
    g.lineTo(i * side, h);
    g.stroke();
  }
  return canvas;
}

export function page(ink: Ink, size: PaperSize, say: Record<string, string>) {
  const { name, w, h } = papers[size],
    text = (s: string) =>
      s.replace('{size}', name).replace(/[<&]/g, (c) => (c === '<' ? '&lt;' : '&amp;'));
  const steps = [say.print1, say.print2, say.print3, say.print4, say.print5]
    .map((s) => `<li>${text(s)}</li>`)
    .join('');
  const fold = Array.from(
    { length: 7 },
    (_, i) => `${i ? 'L' : 'M'}${i * 14} ${i % 2 ? 6 : 20}`,
  ).join('');
  return `<!doctype html><html lang="en"><meta charset="utf-8"><title>${text(say.printTitle)}</title><style>
@page{size:${w}mm ${h}mm;margin:0}*{box-sizing:border-box}body{margin:0;font:15pt/1.45 Georgia,serif;color:#1d1d1f;print-color-adjust:exact;-webkit-print-color-adjust:exact}
img{display:block;width:${w}mm;height:${h}mm}section{position:relative;width:${w}mm;height:${h}mm;padding:20mm 24mm;break-before:page;overflow:hidden}
h1{font:400 34pt/1.05 Georgia,serif;margin:0 0 8mm}ol{margin:0;padding-left:1.1em;max-width:150mm}li{margin-bottom:3.5mm;padding-left:.3em}
svg{position:absolute;right:20mm;top:44mm;width:74mm;overflow:visible;font:4.6px Georgia,serif}
.bar{width:100mm;border:solid #1d1d1f;border-width:0 .3mm .3mm;height:4mm;margin:8mm 0 2mm}p{margin:0;font-size:12pt}
@media screen{body{background:#ddd}img,section{background:#fff;margin:8mm auto;box-shadow:0 2mm 8mm #0003}}</style>
<img src="${sheet(ink, size).toDataURL('image/png')}" alt=""><section><h1>${text(say.printTitle)}</h1><ol>${steps}</ol>
<svg viewBox="0 0 84 30"><path d="${fold}" fill="none" stroke="#1d1d1f" stroke-width=".7" stroke-linejoin="round"/><path d="M42-9V3M28 23V29" stroke="#1d1d1f" stroke-width=".35"/><text x="42" y="-11" text-anchor="middle">${text(say.printLong)}</text><text x="28" y="34" text-anchor="middle">${text(say.printShort)}</text></svg>
<div class="bar"></div><p>${text(say.printCheck)}</p><p>${say.printFrom}</p></section>
<script>addEventListener('load',()=>setTimeout(()=>print(),200))<\/script></html>`;
}

/** Most of the world prints on A4. */
export const usual = (): PaperSize =>
  /-(US|CA|MX|PH|CL|CO)\b/i.test(navigator.language) ? 'letter' : 'a4';

export function open(ink: Ink, size: PaperSize, say: Record<string, string>) {
  const tab = window.open('', '_blank'); // before the drawing, which can take a moment, so it still counts as the visitor's click
  const url = URL.createObjectURL(new Blob([page(ink, size, say)], { type: 'text/html' }));
  (tab ?? window).location.href = url;
}
