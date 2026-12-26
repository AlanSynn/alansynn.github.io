type Brush = CanvasRenderingContext2D;
type Paint = string | CanvasGradient;

export const horizon = (w: number) => (w <= 680 ? 0.708 : 0.68);

export function bloom(c: Brush, x: number, y: number, r: number, stops: string[], stretch = 1) {
  c.save();
  c.translate(x, y);
  c.scale(1, stretch);
  const gradient = c.createRadialGradient(0, 0, 0, 0, 0, r);
  stops.forEach((color, i) => gradient.addColorStop(i / (stops.length - 1), color));
  c.fillStyle = gradient;
  c.fillRect(-r, -r, 2 * r, 2 * r);
  c.restore();
}

export function glint(c: Brush, x: number, y: number, size: number, color: string) {
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(x - size, y);
  c.quadraticCurveTo(x, y, x, y - size * 1.34);
  c.quadraticCurveTo(x, y, x + size, y);
  c.quadraticCurveTo(x, y, x, y + size * 1.34);
  c.quadraticCurveTo(x, y, x - size, y);
  c.fill();
}

function disc(c: Brush, x: number, y: number, r: number, color: string) {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fillStyle = color;
  c.fill();
}

// A stationary painted shore. Only the lanterns, their trails and their
// reflections need to be drawn again while a message is being made.
export function paintLake(c: Brush, w: number, h: number) {
  let seed = 156;
  function rand() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  function polygon(color: Paint, points: number[]) {
    c.beginPath();
    c.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
    c.closePath();
    c.fillStyle = color;
    c.fill();
  }
  const y = horizon(w) * h;
  const narrow = w <= 680;
  const s = Math.min(h, w * 1.28);
  const sky = c.createLinearGradient(0, 0, 0, y);
  for (const [i, color] of [
    '#050f2e',
    '#102459',
    '#233b83',
    '#5d54a5',
    '#cb7196',
    '#ffbc80',
  ].entries()) {
    sky.addColorStop([0, 0.29, 0.53, 0.718, 0.88, 1][i], color);
  }
  c.fillStyle = sky;
  c.fillRect(0, 0, w, h);
  bloom(c, w * 0.685, y, s * 0.64, ['#ffc86dcb', '#f2825b6a', '#f7674f1c', '#ff7c5f00'], 0.43);
  for (let i = 0; i < w * 0.36; ++i) {
    const x = rand() * w,
      b = rand() * y * 0.79;
    const size = rand() ** 5;
    c.globalAlpha = (0.98 - b / y) * (0.35 + rand());
    disc(c, x, b, 0.37 + size * 1.01, '#fff2d9');
    if (size > 0.92) glint(c, x, b, 2.6 + rand() * 4, '#ddebff');
  }
  c.globalAlpha = 1;
  const moonX = w * (narrow ? 0.834 : 0.897),
    moonY = h * (narrow ? 0.096 : 0.154);
  const moon = s * 0.037;
  bloom(c, moonX, moonY, moon * 3.5, ['#c8e6ff55', '#81b8ff1f', '#659aff00']);
  c.save();
  c.translate(moonX, moonY);
  c.rotate(-0.48);
  c.fillStyle = '#fff5c8';
  c.beginPath();
  c.arc(0, 0, moon, -1.15, 1.66, true);
  c.bezierCurveTo(
    -moon * 0.63,
    moon * 0.29,
    -moon * 0.47,
    -moon * 0.62,
    moon * Math.cos(-1.15),
    moon * Math.sin(-1.15),
  );
  c.fill();
  c.restore();

  // Torn, almost horizontal wisps catch the last light above the mountain tops.
  for (let i = 0; i < 41; ++i) {
    const x = rand() * w,
      b = y * (0.65 + rand() * 0.29),
      size = w * (0.017 + rand() * 0.15);
    c.globalAlpha = 0.035 + rand() * 0.11;
    polygon('#ffb5a3', [
      x - size,
      b,
      x - size * 0.47,
      b - 1,
      x,
      b - s * 0.006,
      x + size * 0.15,
      b - s * 0.004,
      x + size,
      b - s * 0.011,
      x + size * 0.6,
      b - s * 0.004,
      x,
      b + 2,
    ]);
  }
  c.globalAlpha = 1;
  function mountain(color: string, profile: number[], rough: number) {
    const points: number[] = [-1, y + 1];
    for (let x = 0; x <= w + 2; x += 2) {
      const u = ((profile.length - 1) * x) / w,
        i = Math.min(profile.length - 2, Math.floor(u));
      const ridge = profile[i] + (u - i) * (profile[i + 1] - profile[i]);
      const texture =
        Math.sin(x * 0.046) * 0.37 +
        Math.sin(x * 0.14) * 0.14 +
        Math.sin(x * 0.008) * 0.75 +
        rand() * 0.17;
      points.push(x, y - s * (ridge + rough * texture));
    }
    polygon(color, [...points, w + 2, y + 1]);
  }
  mountain(
    '#76507e',
    [
      0.198, 0.151, 0.118, 0.143, 0.097, 0.124, 0.073, 0.098, 0.055, 0.111, 0.073, 0.093, 0.146,
      0.11, 0.157,
    ],
    0.017,
  );
  mountain(
    '#523970',
    [
      0.134, 0.107, 0.133, 0.153, 0.116, 0.081, 0.065, 0.05, 0.017, 0.061, 0.078, 0.047, 0.102,
      0.117,
    ],
    0.013,
  );
  mountain(
    '#352b5a',
    [0.131, 0.151, 0.115, 0.069, 0.053, 0.023, 0.01, 0.019, 0.053, 0.033, 0.068, 0.1],
    0.009,
  );
  mountain(
    '#221d43',
    [0.105, 0.083, 0.051, 0.033, 0.026, 0.008, 0.005, 0.012, 0.026, 0.029, 0.058, 0.072],
    0.007,
  );
  function houseLights(x: number, b: number, r: number) {
    bloom(c, x, b, r * 7, ['#ffb343ab', '#ff872442', '#ff4b0000']);
    disc(c, x, b, r, '#ffdd9e');
  }
  for (let i = 0; i < w * 0.14; i++) {
    const x = w * rand();
    const b = y - (2 + rand() ** 2 * (4 + s * 0.09 * (Math.abs(x / w - 0.47) * 1.5) ** 2));
    if (x / w < 0.47 || x / w > 0.67) houseLights(x, b, 0.32 + rand() ** 2 * 0.9);
  }
  // A low promontory, individually cut firs and the keeper's cottage.
  const towerX = w * (narrow ? 0.827 : 0.852);
  const size = Math.min(h * 0.189, w * 0.24);
  const baseY = y - size * 0.275;
  const rock = (u: number) => y - size * (0.04 + 0.29 * u + 0.092 * Math.sin(u * 4));
  const cape = towerX - size * 0.93;
  const coast = [cape, y];
  for (let x = cape; x < w + 2; x += 2) {
    const u = (x - cape) / (w - cape);
    const b = rock(u) + rand() * 3;
    coast.push(x, b);
    if ((x > towerX + size * 0.18 || x < towerX - size * 0.44) && rand() < 0.44) {
      const tall = 0.1 * size * (0.3 + rand() * 1.3) * (u + 0.15);
      polygon('#171532', [x - tall * 0.24, b + 3, x, b - tall, x + tall * 0.18, b + 3]);
    }
  }
  polygon('#151432', [...coast, w + 2, y + 1]);
  c.save();
  c.translate(towerX, baseY);
  c.scale(size / 100, size / 100);
  polygon('#261936', [-70, 23, -31, -5, 4, -2, 51, 8, 126, -9, 120, 28, -84, 28]);
  polygon('#151326', [-66, 22, -43, -1, 4, 1, 42, 10, 106, 2, 106, 27, -84, 27]);
  polygon('#a36150', [-50, 8, -50, -7, -28, -7, -22, 4]);
  polygon('#291831', [-57, -6, -44, -17, -25, -17, -15, -6]);
  for (let i = 0; i < 3; ++i) houseLights(-46 + i * 8, -1, 1.7);
  polygon('#251839', [-15, 4, -8, -80, 8, -80, 15, 4]);
  polygon('#eca474', [-14, 1, -8, -80, 1, -80, 1, 1]);
  polygon('#a9544c', [-2, -80, 4, -80, 8, 1, -2, 1]);
  polygon('#7a2e45', [-12, -49, -10, -67, 4, -67, 6, -49]);
  c.fillStyle = '#20142d';
  c.fillRect(-14, -81, 28, 5);
  c.fillRect(-8, -96, 16, 16);
  c.fillRect(-6, -13, 5, 15);
  c.fillRect(-5, -103, 10, 6);
  c.fillRect(-0.8, -113, 1.6, 15);
  polygon('#17132b', [-14, -96, 0, -106, 14, -96]);
  c.fillStyle = '#fbdf9e';
  c.fillRect(-6, -94, 11, 12);
  c.fillRect(-6, -38, 3, 6);
  c.strokeStyle = '#221c32';
  c.lineWidth = 1;
  c.strokeRect(-13, -86, 26, 7);
  for (let i = -12; i <= 12; i += 6) {
    c.fillStyle = '#241731';
    c.fillRect(i, -86, 1, 7);
  }
  const beam = c.createLinearGradient(-5, -90, -203, -65);
  beam.addColorStop(0, '#fff1ad82');
  beam.addColorStop(1, '#ffda8d00');
  polygon(beam, [-1, -90, -212, -98, -215, -50]);
  bloom(c, -3, -89, 30, ['#fffcdbde', '#ffbb3d72', '#ffae1700']);
  c.restore();
  const water = c.createLinearGradient(0, y, 0, h);
  water.addColorStop(0, '#846399');
  water.addColorStop(0.15, '#453f78');
  water.addColorStop(0.45, '#192855');
  water.addColorStop(1, '#060e24');
  c.fillStyle = water;
  c.fillRect(0, y, w, h - y);
  for (let i = 0; i < w * 2.15; i++) {
    const x = w * rand(),
      u = rand() ** 1.5;
    const b = y + (h - y) * u;
    const len = (3 + rand() * 17) * (1 + u * 2);
    c.globalAlpha = (0.1 + rand() * 0.39) * (1 - u);
    c.fillStyle = rand() < 0.58 ? '#11153d' : rand() < 0.48 ? '#ed9baf' : '#7a7ab5';
    c.fillRect(x, b, len, 0.5 + u * 1.3);
  }
  c.globalAlpha = 1;
  for (let i = 0; i < 280; i++) {
    const b = rand();
    const x = towerX + (rand() - 0.5) * (b + 0.08) * size * 0.72;
    c.globalAlpha = (1 - b) * (0.2 + rand() * 0.7);
    c.fillStyle = rand() < 0.5 ? '#ffa761' : '#ffdf92';
    c.fillRect(x, y + (h - y) * b * 0.76, rand() * size * 0.119 + 0.8, 0.45 + b * 1.3);
  }
  c.globalAlpha = 1;
  // Framing the inlet keeps the foreground still while the reply moves.
  polygon('#0b112a', [
    0,
    y + 8,
    w * 0.106,
    y + 24,
    w * 0.14,
    y + 41,
    w * 0.236,
    y + 55,
    w * 0.194,
    y + 68,
    0,
    y + 75,
  ]);
  for (let i = 0; i < 45; ++i) {
    const x = w * rand() * 0.164;
    const b = y + 62,
      tall = s * (0.047 + rand() * 0.22) * (1 - x / (w * 0.18));
    for (let a = 0; a < 7; a++) {
      const t = a / 7;
      polygon('#0b112a', [
        x,
        b - tall + t * tall * 0.76,
        x + tall * (0.03 + 0.14 * t),
        b - tall + t * tall * 0.76 + tall * 0.32,
        x,
        b - tall + t * tall * 0.76 + tall * 0.29,
        x - tall * (0.03 + 0.14 * t),
        b - tall + t * tall * 0.76 + tall * 0.31,
      ]);
    }
  }
}
