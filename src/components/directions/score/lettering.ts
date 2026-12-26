// Outlines for the lettering in the poster. Each exposed layer is a slightly
// earlier pose of the same letter. The front of the full stop drives the figure below.
const tall = 'M0 0H85V300H0Z';
export const letters = [
  {
    x: 0,
    d: 'M0 0H85V106C100 84 121 72 151 72Q225 72 225 153V300H140V179Q140 144 114 144Q85 144 85 181V300H0Z',
  },
  {
    x: 237,
    d: 'M231 209H83Q85 250 121 250Q148 250 153 229H230C220 279 177 306 120 306C44 306 0 258 0 189C0 122 47 72 117 72C193 72 238 125 231 209ZM83 166H151Q150 130 118 130Q89 130 83 166Z',
  },
  { x: 486, d: tall },
  { x: 590, d: tall },
  {
    x: 689,
    d: 'M0 189C0 119 49 72 121 72C194 72 242 119 242 189C242 258 194 306 121 306C49 306 0 258 0 189ZM86 189Q86 243 121 243Q156 243 156 189Q156 135 121 135Q86 135 86 189Z',
  },
  { x: 943, d: 'M0 258a48 48 0 1 0 96 0a48 48 0 1 0-96 0' },
];

export const inks = [
  '#3821b7',
  '#5241ea',
  '#7c55eb',
  '#a963e2',
  '#df66bd',
  '#ff6289',
  '#ff5a36',
  '#ff952d',
  '#ffcf44',
  '#e4ff1a',
];

// Times in hundredths of a second.
export const cycle = 300;
export const minimum = 54;
export const initial = { lift: 98, settle: 171 };
export const firstFrame = 0.28;
export const samples = Array.from({ length: cycle / 10 + 1 }, (_, i) => i / (cycle / 10));

export function height(t: number, timing: typeof initial) {
  const beat = t * cycle;
  const p =
    beat < timing.lift
      ? beat / timing.lift
      : beat > timing.settle
        ? (cycle - beat) / (cycle - timing.settle)
        : 1;
  return (1 - Math.cos(p * Math.PI)) / 2;
}

export function pose(index: number, layer: number, phase: number, timing: typeof initial) {
  const depth = 1 - layer / (inks.length - 1);
  const t = (phase + (letters.length - 1 - index) * 0.128 - depth * 0.115 + 1) % 1;
  // Each piece of type slides along its slant without changing shape.
  const rise = height(t, timing) * 106;
  const x = letters[index].x + 56 + 0.215 * (300 + rise) - depth * 43;
  const y = 134 - rise + depth * 65;
  return `matrix(1 0 -0.215 1 ${x.toFixed(2)} ${y.toFixed(2)})`;
}
