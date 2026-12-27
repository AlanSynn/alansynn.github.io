// Project the same joint positions onto a flat illustration when WebGL is unavailable.
import { type Role, type Pose, bodies } from './performance';

export function paper(canvas: HTMLCanvasElement) {
  const g = canvas.getContext('2d')!;
  function oval(x: number, y: number, w: number, h: number, color: string, angle = 0) {
    g.beginPath();
    g.ellipse(x, y, w, h, angle, 0, Math.PI * 2);
    g.fillStyle = color;
    g.fill();
  }
  function line(color: string, r: number, ...coords: number[]) {
    g.strokeStyle = color;
    g.lineWidth = r;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(coords[0], coords[1]);
    for (let i = 2; i < coords.length; i += 2) g.lineTo(coords[i], coords[i + 1]);
    g.stroke();
  }
  function box(x: number, y: number, w: number, h: number, r: number, c: string) {
    g.beginPath();
    g.roundRect(x - w / 2, y - h / 2, w, h, r);
    g.fillStyle = c;
    g.fill();
  }
  return (role: Role, v: Pose, size: number) => {
    if (size !== canvas.width) canvas.width = canvas.height = size;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, size, size);
    const k = size / 5.74;
    g.setTransform(k, 0, 0, -k, size * 0.515, size * 0.932);
    const bot = role === 'kit',
      pip = role === 'pip',
      t = 2 * Math.PI;
    const fur = bot ? '#fff7e2' : pip ? '#3392fa' : '#ff691c',
      dark = bot ? '#1344bc' : pip ? '#2065de' : '#ec4900';
    const cream = '#fff4de',
      ink = '#241a28',
      blue = '#1248c8',
      honey = '#ffb30c';
    oval(0.1, 0, 1.59, 0.14, '#114b9329');
    for (const s of [-1, 1]) {
      line(dark, 0.27, s * 0.455, 0.18, s * 0.46, 0.76);
      if (bot) box(s * 0.44, 0.18, 0.73, 0.36, 0.12, blue);
      else oval(s * 0.46, 0.195, 0.39, 0.205, pip ? honey : cream);
    }
    g.save();
    g.translate(0, v.lift);
    g.rotate(v.turn * 0.52);
    line(dark, 0.404, 0.67, 1.65, 1.14 + v.focus * 0.14, 0.88);
    oval(1.14 + v.focus * 0.14, 0.85, 0.213, 0.243, bot ? cream : pip ? dark : cream);
    if (bot) box(0, 1.32, 1.54, 1.39, 0.31, fur);
    else {
      oval(0, 1.25, pip ? 1.04 : 0.86, 0.94, fur);
      oval(-0.09, 1.09, 0.52, 0.57, pip ? '#b6e4fd' : '#ffcd8b');
    }
    line(blue, 0.176, -0.59, 1.96, 0.67, 0.96);
    g.translate(0.668, 1.02);
    g.rotate(0.135 - v.swing * 0.83);
    box(0, 0, 1, 0.68, 0.15, '#103899');
    box(0, 0.15, 1, 0.43, 0.1, '#1259f2');
    for (let i = 0; i < 9; i++)
      line('#a4b7ef', 0.018, -0.38 + i * 0.09, 0.026, -0.34 + i * 0.09, 0.026);
    oval(0, -0.05, 0.093, 0.094, honey);
    g.restore();
    g.save();
    g.translate(-0.13 * v.look, v.lift + bodies[role].head);
    g.rotate(v.headAngle);
    if (bot) {
      const a = v.ear;
      line(ink, 0.06, 0, 0.76, Math.sin(-a) * 0.8, 0.76 + Math.cos(a) * 0.8);
      oval(Math.sin(-a) * 0.8, 0.76 + Math.cos(a) * 0.8, 0.17, 0.17, '#f26341');
      box(0, 0, 2.52, 0.7, 0.15, blue);
      box(0, 0, 2.33, 1.85, 0.41, cream);
      box(0, 0, 1.99, 1.45, 0.28, '#172b47');
    } else {
      if (pip) for (const s of [-1, 1]) oval(0.14 * s, 1.056, 0.156, 0.458, fur, -s * 0.49 + v.ear);
      else {
        g.save();
        g.translate(-0.5, 0.736);
        g.rotate(0.165 + v.ear);
        oval(0, 0.76, 0.299, 0.935, fur);
        oval(0, 0.82, 0.16, 0.62, '#ffa586');
        g.restore();
        g.save();
        g.translate(0.49, 0.715);
        g.rotate(-v.ear * 0.64);
        g.beginPath();
        g.moveTo(0, 0);
        g.bezierCurveTo(0.13, 1.21, 1.14, 1.25, 1.08, 0.27);
        g.strokeStyle = fur;
        g.lineWidth = 0.53;
        g.stroke();
        g.beginPath();
        g.moveTo(0.08, 0.02);
        g.bezierCurveTo(0.13, 0.7, 0.56, 0.95, 0.89, 0.694);
        g.lineWidth = 0.196;
        g.strokeStyle = '#ffa586';
        g.stroke();
        g.restore();
      }
      box(0, 0, 2.49, 2.02, 0.937, fur);
      for (const s of [-1, 1]) oval(s * 0.788, -0.208, 0.19, 0.102, pip ? '#a2d6ff' : '#f65034');
    }
    const look = -v.look * 0.098;
    for (const s of [-1, 1]) {
      oval(s * 0.5 + look, 0, 0.094, 0.15 * v.blink, bot ? '#5df5ff' : ink);
      if (!bot) oval(s * 0.5 + look - 0.03, 0.06 * v.blink, 0.027, 0.029 * v.blink, '#ffffff');
    }
    if (pip) {
      oval(look, -0.24, 0.286, 0.132, '#f38211');
      oval(look, -0.138, 0.33, 0.13, honey);
    } else if (bot) {
      line('#91ffff', 0.037, -0.12, -0.18, 0, -0.226, 0.123, -0.18);
    } else {
      for (const s of [-1, 1]) oval(look + s * 0.111, -0.222, 0.25, 0.165, cream);
      oval(look, -0.148, 0.092, 0.055, ink);
      line(ink, 0.025, look, -0.15, look, -0.226);
      for (const s of [-1, 1])
        line(ink, 0.025, look, -0.226, look + s * 0.07, -0.27, look + s * 0.119, -0.25);
    }
    g.restore();
    line(dark, bot ? 0.29 : 0.37, v.shoulderX, v.shoulderY, v.elbowX, v.elbowY);
    line(bot ? blue : fur, bot ? 0.32 : 0.383, v.elbowX, v.elbowY, v.pawX, v.pawY);
    g.save();
    g.translate(v.pawX, v.pawY);
    g.rotate(v.fore - t / 4 + v.tilt);
    if (pip) for (const s of [-1, 0, 1]) oval(0.12 * s, 0.1, 0.123, 0.263, dark, -s * 0.26);
    else if (bot) {
      box(0, 0.07, 0.531, 0.538, 0.131, cream);
      oval(0, 0.09, 0.089, 0.089, honey);
    } else {
      oval(0, 0, 0.259, 0.302, cream);
      oval(0.197, -0.02, 0.107, 0.155, cream, -0.41);
      oval(0, -0.01, 0.115, 0.081, '#ffab87');
      for (const s of [-1, 0, 1]) oval(0.107 * s, 0.147 - 0.03 * s * s, 0.032, 0.04, '#ffab87');
    }
    g.restore();
  };
}
