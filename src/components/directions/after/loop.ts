import { drawFlock } from './flock';
import { skyline } from './sky';

// One global palette sampled from the actual painting keeps the sky from
// changing colour between frames. Reserve index 255 for unchanged pixels.
function palette(data: Uint8ClampedArray) {
  const count = new Uint32Array(1 << 15);
  const key = (r: number, g: number, b: number) => ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
  const sum = new Uint32Array(3 * count.length);
  for (let i = 0; i < data.length; i += 4) {
    const bin = key(data[i], data[i + 1], data[i + 2]);
    count[bin]++;
    for (let j = 0; j < 3; j++) sum[3 * bin + j] += data[i + j];
  }
  const bins = Array.from(count.keys())
    .filter((i) => count[i] > 0)
    .sort((a, b) => count[b] - count[a])
    .slice(0, 255);
  const entries = new Uint8Array(256 * 3);
  const map = new Int16Array(count.length).fill(-1);
  bins.forEach((bin, i) => {
    map[bin] = i;
    for (let j = 0; j < 3; j++) entries[i * 3 + j] = Math.round(sum[3 * bin + j] / count[bin]);
  });
  function indices(rgba: Uint8ClampedArray) {
    const result = new Uint8Array(rgba.length / 4);
    for (let k = 0; k < result.length; k++) {
      const r = rgba[4 * k],
        g = rgba[4 * k + 1],
        b = rgba[4 * k + 2];
      const bin = key(r, g, b);
      if (map[bin] < 0) {
        let best = Infinity;
        for (let j = 0; j < bins.length; j++) {
          const e =
            (r - entries[j * 3]) ** 2 +
            (g - entries[j * 3 + 1]) ** 2 +
            (b - entries[j * 3 + 2]) ** 2;
          if (e < best) {
            best = e;
            map[bin] = j;
          }
        }
      }
      result[k] = map[bin];
    }
    return result;
  }
  return { entries, indices };
}

// GIF image data uses little-endian LZW codes with a 12-bit dictionary.
function compress(pixels: Uint8Array) {
  const bytes: number[] = [];
  const table = new Map<number, number>();
  let width = 9,
    next = 258,
    buffer = 0,
    bits = 0;
  function code(n: number) {
    buffer |= n << bits;
    bits += width;
    while (bits >= 8) {
      bytes.push(buffer & 255);
      buffer >>>= 8;
      bits -= 8;
    }
  }
  code(256);
  let current = pixels[0];
  for (let i = 1; i < pixels.length; i++) {
    const symbol = pixels[i],
      key = current * 256 + symbol;
    const pair = table.get(key);
    if (pair !== undefined) {
      current = pair;
      continue;
    }
    code(current);
    if (next === 4096) {
      code(256);
      next = 258;
      width = 9;
      table.clear();
    } else {
      if (next === 1 << width) width++;
      table.set(key, next++);
    }
    current = symbol;
  }
  code(current);
  if (next === 1 << width && width < 12) width++;
  code(257);
  if (bits) bytes.push(buffer & 255);
  return bytes;
}

export async function makeLoop(start: number, seconds: number, progress: (pct: number) => void) {
  const w = 640,
    h = 420;
  const context = () => {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    return canvas.getContext('2d', { willReadFrequently: true })!;
  };
  const background = context(),
    flock = context(),
    picture = context();
  skyline(background, w, h);
  const word = (n: number) => [n & 255, n >> 8];
  const text = (s: string) => Array.from(s, (x) => x.charCodeAt(0));
  const header = [...text('GIF89a'), ...word(w), ...word(h), 247, 0, 0];
  const parts: BlobPart[] = [];
  let colors: ReturnType<typeof palette> | undefined;
  let previous: Uint8Array | undefined;
  const frames = Math.round(seconds * 20);
  for (let frame = 0; frame < frames; frame++) {
    drawFlock(flock, w, h, start + frame / 20);
    picture.drawImage(background.canvas, 0, 0);
    picture.drawImage(flock.canvas, 0, 0);
    const pixels = picture.getImageData(0, 0, w, h).data;
    if (!colors) {
      colors = palette(pixels);
      parts.push(
        new Uint8Array([
          ...header,
          ...colors.entries,
          33,
          255,
          11,
          ...text('NETSCAPE2.0'),
          3,
          1,
          0,
          0,
          0,
        ]),
      );
    }
    const indices = colors.indices(pixels);
    const delta = indices.slice();
    if (previous) {
      for (let p = 0; p < delta.length; p++) if (indices[p] === previous[p]) delta[p] = 255;
    }
    previous = indices;
    const packed = compress(delta);
    const block = [33, 249, 4, 5, 5, 0, 255, 0, 44, 0, 0, 0, 0, ...word(w), ...word(h), 0, 8];
    for (let i = 0; i < packed.length; i += 255)
      block.push(Math.min(255, packed.length - i), ...packed.slice(i, i + 255));
    parts.push(new Uint8Array([...block, 0]));
    if (frame % 4 === 0) {
      progress(Math.round((100 * (frame + 1)) / frames));
      await new Promise<void>((done) => setTimeout(done, 0));
    }
  }
  return new Blob([...parts, new Uint8Array([59])], { type: 'image/gif' });
}
