"""Straighten the published photographs of three automata so each can be a board you turn around.

Fronts come from the case figures in public/images/motionsmith/. Backs and the bench
clip come from public/videos/motionsmith-demo.mp4. Nothing is drawn in. A photo is
straightened, the film's caption bar is undone (62.5% black, so divide by .375),
and the figure's panel letter is covered with the board beside it.

    python3 src/components/directions/studio/prepare.py

Needs ffmpeg and numpy.
"""
import subprocess
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[4]
FILM = ROOT / 'public/videos/motionsmith-demo.mp4'
FIGURES = ROOT / 'public/images/motionsmith'
OUT = ROOT / 'public/directions/studio'


def pixels(*args, size):
    raw = subprocess.run(['ffmpeg', '-v', 'error', *map(str, args), '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, size[1], size[0], 3).astype(np.float32)


def figure(name):
    return pixels('-i', FIGURES / f'motionsmith-case-{name}.webp', size=(1400, 555))[0]


def film(seconds):
    a = pixels('-ss', seconds, '-i', FILM, '-frames:v', 12, size=(1280, 720)).mean(0)  # a still, so average its noise
    a[568:710, 24:910] /= .375
    for k, edge in ((0, 568), (0, 710), (1, 24), (1, 910)):   # the bar's soft edge
        line = np.moveaxis(a, k, 0)
        up, down = line[edge - 4].copy(), line[edge + 4].copy()
        for r in range(-3, 4):
            t = (r + 4) / 8
            line[edge + r] = up * (1 - t) + down * t
    return np.clip(a, 0, 255)


def straighten(image, corners, w, h):
    """Map a quadrilateral (top left, top right, bottom right, bottom left) to a w x h rectangle."""
    rows, target = [], [(0, 0), (w, 0), (w, h), (0, h)]
    for (u, v), (x, y) in zip(target, corners):
        rows += [[u, v, 1, 0, 0, 0, -u * x, -v * x], [0, 0, 0, u, v, 1, -u * y, -v * y]]
    m = np.append(np.linalg.solve(np.array(rows, float), np.array(corners, float).ravel()), 1).reshape(3, 3)
    v, u = np.mgrid[0:h, 0:w] + .5
    x, y, z = m @ np.stack([u.ravel(), v.ravel(), np.ones(u.size)])
    x, y = x / z - .5, y / z - .5
    x0, y0 = np.floor(x).astype(int), np.floor(y).astype(int)

    def weight(t):                                  # Catmull-Rom
        t = np.abs(t)
        return np.where(t < 1, 1.5 * t ** 3 - 2.5 * t ** 2 + 1, np.where(t < 2, -.5 * t ** 3 + 2.5 * t ** 2 - 4 * t + 2, 0))
    out = 0
    for j in range(-1, 3):
        for i in range(-1, 3):
            sample = image[np.clip(y0 + j, 0, image.shape[0] - 1), np.clip(x0 + i, 0, image.shape[1] - 1)]
            out = out + sample * (weight(x - x0 - i) * weight(y - y0 - j))[:, None]
    return np.clip(out, 0, 255).reshape(h, w, 3)


def sharpen(a, amount=.6):
    b = a
    for axis in (0, 1):
        b = (np.roll(b, 1, axis) + 2 * b + np.roll(b, -1, axis)) / 4
    return np.clip(a + (a - b) * amount, 0, 255)


def save(name, a, quality=84):
    OUT.mkdir(parents=True, exist_ok=True)
    path, (h, w) = OUT / f'{name}.webp', a.shape[:2]
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{w}x{h}', '-i', '-',
                    '-c:v', 'libwebp', '-quality', str(quality), '-compression_level', '6', path],
                   input=np.clip(a, 0, 255).astype(np.uint8).tobytes(), check=True)
    print(f'{name}: {w}x{h}, {path.stat().st_size // 1024} KB')


if __name__ == '__main__':
    lu, tom, marc = figure('lu'), figure('tom'), figure('marc')
    save('elephant', sharpen(straighten(lu, [(986, 43), (1343, 51), (1338, 524), (961, 519)], 800, 1000)))
    tom[522:555, 1366:1400] = tom[488:521, 1366:1400]          # the panel letter F
    tom[:, :942] = tom[:, 942:943]                             # the board runs out of the photo here
    save('man', sharpen(straighten(tom, [(979, 7), (1340, 6), (1391, 553), (910, 553)], 720, 1060)))
    save('robot', sharpen(straighten(marc, [(980, 12), (1356, 9), (1349, 554), (984, 554)], 720, 1040)))
    lu, marc = film(109.5), film(139.5)
    save('elephant-back', sharpen(straighten(lu, [(901, 363), (1252, 363), (1270.5, 683.5), (882, 683.5)], 800, 694)))
    save('robot-back', sharpen(straighten(marc, [(915, 376), (1217, 376), (1206, 700), (930, 706)], 720, 1040)))

    # The bench clip that closes the page: 4.45 seconds of the same film, silent.
    bench = OUT / 'bench.mp4'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', '15.65', '-t', '4.45', '-i', FILM, '-an', '-vf', 'scale=1120:-2:flags=lanczos', '-c:v', 'libx264',
                    '-crf', '25', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', bench], check=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', '1.5', '-i', bench, '-frames:v', '1', '-c:v', 'libwebp', '-quality', '80', OUT / 'bench.webp'], check=True)
