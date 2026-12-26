// A repeatable skyline for the live scene, prints and the visitor's cut.
export type Brush = CanvasRenderingContext2D;
export function randomSeed(seed: number) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
const ink = '#141e30';
export function skyline(ctx: Brush, w: number, h: number, narrow = w < h * 1.08) {
  const random = randomSeed(717);
  const sx = narrow ? w * 0.74 : w * 0.73,
    sy = h * (narrow ? 0.7 : 0.575);
  const horizon = h * (narrow ? 0.78 : 0.775);
  const unit = Math.min(h, w / 0.68) / 850;
  const sky = ctx.createLinearGradient(0, 0, 0, horizon);
  for (const [k, col] of [
    [0, '#9eb9db'],
    [0.28, '#ecd1cb'],
    [0.54, '#ffc88d'],
    [0.75, '#ff975d'],
    [1, '#fb6131'],
  ] as const)
    sky.addColorStop(k, col);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);
  const veil = ctx.createRadialGradient(0, h * 0.29, 0, 0, h * 0.29, w * 1.05);
  veil.addColorStop(0, '#fff2d7c9');
  veil.addColorStop(0.6, '#ffe4b424');
  veil.addColorStop(1, '#fff1db00');
  ctx.fillStyle = veil;
  ctx.fillRect(0, 0, w, h);
  const r = Math.min(w * 0.107, h * 0.135);
  const glow = ctx.createRadialGradient(sx, sy, r * 0.8, sx, sy, 4 * r);
  glow.addColorStop(0, '#ffd968');
  glow.addColorStop(1, '#ff994800');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#fff7ce';
  ctx.beginPath();
  ctx.arc(sx, sy, r, 0, 2 * Math.PI);
  ctx.fill();
  // Low clouds, broken at the windward edge.
  for (let i = 0; i < 65; i++) {
    const x = w * random(),
      y = horizon * (0.18 + 0.84 * random());
    if (x < w * 0.44 && y < h * 0.55) continue;
    const width = w * (0.035 + 0.2 * random());
    ctx.fillStyle = i % 2 ? '#fff4c139' : '#be584117';
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let j = 0; j <= 24; j++)
      ctx.lineTo(
        x + (width * j) / 24,
        y - 3 * unit * (random() + 1) * Math.sin((Math.PI * j) / 24),
      );
    ctx.quadraticCurveTo(x + width * 0.6, y + 1.5 * unit, x, y);
    ctx.fill();
  }
  // Paper grain belongs to the sky. Nothing random changes between frames.
  const pixels = ctx.getImageData(0, 0, w, h);
  const data = pixels.data;
  for (let i = 0; i < data.length; i += 4) {
    const g = (random() + random() - 1) * 12;
    data[i] += g;
    data[i + 1] += g;
    data[i + 2] += g;
  }
  ctx.putImageData(pixels, 0, 0);
  const box = (x: number, y: number, a: number, b: number) => ctx.fillRect(x, y, a, b);
  const line = (x: number, y: number, x2: number, y2: number, size: number) => {
    ctx.beginPath();
    ctx.lineWidth = size * unit;
    ctx.moveTo(x, y);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  };
  ctx.save();
  ctx.translate(0, horizon);
  for (let layer = 0; layer < 3; layer++) {
    const base = layer * h * 0.038;
    const tone = ['#d16256', '#914957', '#54334c'][layer];
    ctx.fillStyle = tone;
    ctx.strokeStyle = tone;
    const z = (layer + 1) * unit;
    for (let x = -z * 20; x < w;) {
      const width = z * (6 + random() * 20);
      const height = z * (5 + random() ** 3 * 18 + 8 * Math.sin((12 * x) / w + layer) ** 2);
      const top = base - height;
      box(x, top, width + 1, h);
      if (random() < 0.8) box(x + 2 * z, top - 3 * z, width * 0.5, 4 * z);
      if (random() < 0.16) line(x + 4 * z, top - 10 * z, x + 4 * z, top, 1);
      ctx.fillStyle = '#ffe08b85';
      for (let i = 2; i < width / z - 1; i += 3)
        for (let j = 3; j < height / z; j += 4) {
          if (random() > 0.87) box(x + i * z, top + j * z, 1.4 * z, 1.7 * z);
        }
      ctx.fillStyle = tone;
      x += width;
    }
  }
  // Roof gardens, parapets, tanks, chimneys and narrow TV aerials in silhouette.
  const roof = h * 0.081;
  ctx.fillStyle = ink;
  ctx.strokeStyle = ink;
  const aerial = (x: number, y: number, length: number) => {
    line(x, y, x, y - length, 2.3);
    line(x - length * 0.36, y - length * 0.82, x + length * 0.23, y - length * 0.91, 1.9);
    for (let j = -3; j < 3; j++) {
      const p = x + length * j * 0.095,
        q = y - length * (0.88 + 0.014 * j);
      line(p - 3 * unit, q - 7 * unit, p + 3 * unit, q + 7 * unit, 1.35);
    }
    line(x, y - length * 0.58, x + length * 0.4, y - length * 0.7, 1.4);
    line(x, y - length * 0.63, x - length * 0.28, y, 1.2);
  };
  for (let x = -30 * unit; x < w;) {
    const width = (126 + random() * 140) * unit,
      y = roof + (random() - 0.48) * unit * 82;
    const u = unit;
    box(x, y, width + 2, h);
    box(x - 4 * u, y - 6 * u, width + 8 * u, 8 * u);
    box(x + 11 * u, y - 22 * u, 22 * u, 18 * u);
    box(x + 15 * u, y - 26 * u, 13 * u, 5 * u);
    if (random() > 0.5) aerial(x + width * 0.66, y, unit * (44 + random() * 78));
    if (random() > 0.45) {
      const px = x + width * 0.33;
      box(px, y - 42 * u, 35 * u, 29 * u);
      box(px - 2 * u, y - 45 * u, 39 * u, 4 * u);
      box(px + 4 * u, y - 15 * u, 3 * u, 14 * u);
      box(px + 28 * u, y - 15 * u, 3 * u, 14 * u);
      line(px + 4 * u, y - 15 * u, px + 28 * u, y - 4 * u, 1.7);
    }
    if (random() > 0.29) {
      const start = x + 0.72 * width;
      for (let j = 0; j < 5; j++) box(start + 0.06 * width * j, y - 17 * u, 1.5 * u, 15 * u);
      box(start, y - 18 * u, 0.24 * width, 1.7 * u);
    }
    ctx.fillStyle = '#f59d60';
    for (let i = 2; i < width / (13 * u) - 2; i++) {
      if (random() > 0.63) box(x + i * 13 * u, y + 13 * u, 7 * u, 12 * u);
    }
    ctx.fillStyle = ink;
    x += width;
  }
  const pole = w * 0.917,
    y = roof - 132 * unit;
  box(pole - 4 * unit, y, 7 * unit, 160 * unit);
  box(pole - 22 * unit, y + 6 * unit, 44 * unit, 4 * unit);
  box(pole - 18 * unit, y + 26 * unit, 36 * unit, 3 * unit);
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.lineWidth = (1.1 + 0.35 * i) * unit;
    const from = y + (i === 2 ? 26 : 6) * unit;
    ctx.moveTo(pole + (i - 1) * 16 * unit, from);
    ctx.quadraticCurveTo(w * 0.67, from + unit * (143 + i * 13), w * 0.38, roof - 15 * unit);
    ctx.moveTo(pole + (i - 1) * 16 * unit, from);
    ctx.quadraticCurveTo(w * 1.08, from + 44 * unit, w * 1.2, from + 9 * unit);
    ctx.stroke();
  }
  ctx.restore();
}
