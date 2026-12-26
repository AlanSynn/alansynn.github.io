"""Cut the three automata out of the public MotionSmith demo film.

Reads public/videos/motionsmith-demo.mp4 and writes one sprite sheet per shot to
public/directions/reel/. Each cell is one film frame of a single gesture, in
order. No frame is drawn, interpolated or retimed. Two things are undone: the
film's burned-in caption bar (62.5% black, so dividing by .375 restores what is
underneath) and the background, which is keyed out. Exposure is graded.

    python3 src/components/directions/reel/prepare.py [robot|cheer|elephant]

Needs ffmpeg and numpy.
"""
import subprocess
import sys
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[4]
FILM = ROOT / 'public/videos/motionsmith-demo.mp4'
OUT = ROOT / 'public/directions/reel'
BAR = dict(top=568, bottom=710, left=24, right=910, keep=.375)


def read(start, seconds, x0, x1, y0, y1):
    raw = subprocess.run(
        ['ffmpeg', '-v', 'error', '-ss', str(start), '-t', str(seconds), '-i', FILM,
         '-vf', f'crop={x1 - x0}:720:{x0}:0', '-fps_mode', 'passthrough',
         '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
    a = np.frombuffer(raw, np.uint8).reshape(-1, 720, x1 - x0, 3).astype(np.float32)
    cols = slice(max(BAR['left'] - x0, 0), min(BAR['right'], x1) - x0)
    a[:, BAR['top']:BAR['bottom'], cols] /= BAR['keep']
    for edge in (BAR['top'], BAR['bottom']):       # the bar's soft edge spans a few rows
        up, down = a[:, edge - 3, cols], a[:, edge + 3, cols]
        for r in range(-2, 3):
            t = (r + 3) / 6
            a[:, edge + r, cols] = up * (1 - t) + down * t
    return np.clip(a[:, y0:y1], 0, 255)


def step(v, lo, hi):
    t = np.clip((v - lo) / (hi - lo), 0, 1)
    return t * t * (3 - 2 * t)


def blur(a, r):
    for _ in range(2):
        for axis in (-1, -2):
            n = a.shape[axis]
            p = np.concatenate([np.repeat(np.take(a, [0], axis), r + 1, axis), a,
                                np.repeat(np.take(a, [-1], axis), r, axis)], axis)
            c = np.cumsum(p, axis, dtype=np.float64)
            a = ((np.take(c, np.arange(2 * r + 1, n + 2 * r + 1), axis)
                  - np.take(c, np.arange(n), axis)) / (2 * r + 1)).astype(np.float32)
    return a


def bleed(rgb, a, r=5):
    """Carry the object's colour past its edge so compression has no background to smear in."""
    w = blur(a, r)
    near = np.stack([blur(rgb[..., k] * a, r) for k in range(3)], -1) / np.maximum(w, 1e-3)[..., None]
    a = a[..., None]
    return np.where(w[..., None] > 1e-3, rgb * a + near * (1 - a), 0)


def smooth(a):
    """The film stores colour at half resolution, which leaves keyed edges in 2x2 steps."""
    return step(blur(a, 1), .26, .74)


def luma(rgb):
    return rgb @ np.array([.3, .59, .11], np.float32)


def under_bar(rgb, a, top):
    """Colour survives poorly under a 62.5% black bar. Below row `top`, average it within the object."""
    rows = slice(top - 14, None)
    c, w = rgb[:, rows], a[:, rows]
    grey = luma(c)[..., None]
    weight = np.maximum(blur(w, 9), 1e-3)
    tint = np.stack([blur((c - grey)[..., k] * w, 9) / weight for k in range(3)], -1)
    even = np.stack([blur(c[..., k] * w, 4) / np.maximum(blur(w, 4), 1e-3) for k in range(3)], -1)
    y = np.arange(c.shape[1], dtype=np.float32)[:, None, None]
    seam = np.clip(1 - np.abs(y - 14) / 9, 0, 1)   # and hide the line where the bar began
    inside = step(y, 2, 14)
    c = (grey + tint) * inside + c * (1 - inside)
    rgb[:, rows] = c * (1 - seam) + even * seam
    return rgb


def sheets(name, rgb, a, columns, scale=1.0):
    """One sheet for the hero and a small one for the rows further down the page."""
    sheet(name, rgb, a, columns, scale)
    sheet(name + '-row', rgb, a, 13, .5, 80)


def sheet(name, rgb, a, columns, scale=1.0, quality=82):
    n, h, w = a.shape
    rows = -(-n // columns)
    cw, ch = round(w * scale), round(h * scale)
    cells = np.concatenate([np.clip(rgb, 0, 255), np.clip(a * 255, 0, 255)[..., None]], -1).astype(np.uint8)
    OUT.mkdir(parents=True, exist_ok=True)
    path = OUT / f'{name}.webp'
    subprocess.run(
        ['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', f'{w}x{h}', '-i', '-',
         '-vf', f'scale={cw}:{ch}:flags=lanczos,tile={columns}x{rows}:color=black@0', '-frames:v', '1',
         '-c:v', 'libwebp', '-pix_fmt', 'yuva420p', '-quality', str(quality), '-compression_level', '5', path],
        input=cells.tobytes(), check=True)
    print(f'{name}: {n} frames, cell {cw}x{ch}, sheet {cw * columns}x{ch * rows}, {path.stat().st_size // 1024} KB')


def robot():
    """Marc Horovitz's tin robot on its yellow board, 2:24.4 to 2:26.0. One turn, 39 frames."""
    clip = read(142.2, 4.2, 456, 790, 72, 620)
    turn = np.r_[62:91, 52:62]                     # arms at rest first; frame 91 meets frame 52
    hi, lo = clip.max(-1), np.minimum(clip[..., 0], clip[..., 1])
    yellow, lum = (lo - clip[..., 2]) / np.maximum(hi, 1), luma(clip)
    h, w = lum.shape[1:]
    bare = np.where(yellow > .62, lum, 0)
    board = np.sort(bare, 0)[-max(3, len(bare) // 8)]
    board = blur(np.where(board > 60, board, np.median(board[board > 60])), 6)
    f, y, l = clip[turn], yellow[turn], lum[turn]
    yy, xx = np.mgrid[0:h, 0:w]
    a = smooth(1 - step(y, .26, .60))
    arrow = (xx > 118) & (xx < 218) & (yy > 346) & (yy < 380)
    a = np.maximum(a, arrow * step(1 - l / board, .16, .42))
    rgb = np.clip((f - (1 - a[..., None]) * [231, 198, 24]) / np.maximum(a, .2)[..., None], 0, 255)
    fringe = ((a < .97) & (yy < 330))[..., None]
    rgb = np.where(fringe, np.minimum(rgb, rgb[..., 2:3] + 6), rgb)  # no yellow rim on grey tin
    rgb = under_bar(bleed(rgb, a), a, BAR['top'] - 72)
    shade = np.clip((1 - l / board - .07) * 1.1, 0, .55) * (1 - a) * (xx < 262)
    shade = np.where(blur(shade, 4) < .045, 0, shade)
    stand = (xx > 286) & (yy > 480)                # a wooden foot props up the board here
    a, shade = np.where(stand, 0, a), np.where(stand, 0, shade)
    both = a + shade
    rgb = (rgb * a[..., None] + np.array([84, 52, 0]) * shade[..., None]) / np.maximum(both, 1e-3)[..., None]
    sheets('robot', rgb * 1.06, both, 7)


def cheer():
    """Tom Haney's cheering man on its black board, 2:08.5 to 2:10.1. One turn, 39 frames."""
    clip = read(127.4, 3.0, 438, 834, 0, 620)[26:65]
    lum = luma(clip)
    h, w = lum.shape[1:]
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    # the board is lit unevenly: fit a smooth plate to its bare pixels and key against that
    x, y = xx / w - .5, yy / h - .5
    basis = np.stack([np.ones_like(x), x, y, x * x, y * y, x * y, x ** 3, y ** 3], -1)
    typical = np.median(lum, 0)
    bare = (typical > 34) & (typical < 92) & (np.ptp(lum, 0) < 26)
    for _ in range(4):
        fit, *_ = np.linalg.lstsq(basis[bare], typical[bare], rcond=None)
        plate = basis @ fit
        bare &= np.abs(typical - plate) < 9
    lift = lum - plate
    a = np.maximum(step(lift, 17, 46), .9 * step(-lift, 16, 34))
    wires = (xx > 62) & (xx < 150) & (yy > 84) & (yy < 340) | (np.abs(xx - 276) < 6) & (yy > 170) & (yy < 306)
    a = np.where(wires, np.maximum(a, .9 * step(lift, 7, 24)), a)
    glare = ((xx > 300) & (yy < 66)) | ((xx > 312) & (yy < 250)) | ((xx < 62) & (yy < 330) & (lum < 110))
    scuffs = (xx < 80) & (yy > 496) & (yy < 552)
    a = np.where((glare | scuffs) & (lum < 128), 0, a)
    a = np.where((yy > 580) & (xx > 306) & (lum < 160), 0, a)
    man = (xx > 52) & (xx < 318) & (yy > 8) & (yy < 306)
    rails = ((xx > 84) & (xx < 172) | (xx > 250) & (xx < 326)) & (yy > 290) & (yy < 512)
    cams = (xx > 30) & (xx < 386) & (yy > 436) | (yy > 500)
    a = np.where(man | rails | cams, a, 0)
    a = np.where(wires & (a.min(0) > .12) & (np.abs(xx - 276) > 6), 0, a)  # marks that never move
    a = np.where((blur(a, 3) < .1) & ~wires, 0, a)  # single specks of tape and dust
    sheets('cheer', bleed(np.clip((clip - 18) * 1.1, 0, 255), a, 3), a, 7, .86)


def elephant():
    """Lu Lyu's shy elephant on its white canvas, 1:54.7 to 1:56.9. One gesture, 52 frames."""
    clip = read(111.9, 5.2, 446, 894, 184, 720)[68:120]
    r, g, b = clip[..., 0], clip[..., 1], clip[..., 2]
    lum = luma(clip)
    h, w = lum.shape[1:]
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    blue, orange, dark = step(b - r, 17, 38), step(r - b, 26, 56), step(118 - lum, 0, 34)
    a = smooth(np.maximum(blue, orange))
    a = np.maximum(a, dark * (yy > 22) * ((xx > 118) | (yy < 300) & (xx > 26)))  # eyes and seams, not the shirt
    # the white strokes on the trunk are the same white as the canvas, so close the face by hand
    face = ((xx - 212) / 56) ** 2 + ((yy - 112) / 86) ** 2 < 1
    trunk = (yy > 100) & (yy < 218) & (np.abs(xx - (252 - (yy - 100) * .42)) < 34)
    cheek = (xx - 160) ** 2 + (yy - 131) ** 2 < 230
    a = np.where(face | trunk | cheek, 1, a)
    right = 405 + yy * .075
    a = a * step(xx, 6, 9) * (1 - step(xx, right - 8, right - 4)) * step(yy, 3, 6)
    a = np.where((xx < 30) & ((yy < 232) | (yy > 330)), 0, a)
    a = np.where(blur(a, 3) < .12, 0, a)
    sheets('elephant', np.clip(bleed(clip, a, 4) * 1.17 + 4, 0, 255), a, 8, .8)


if __name__ == '__main__':
    shots = dict(robot=robot, cheer=cheer, elephant=elephant)
    for name in sys.argv[1:] or shots:
        shots[name]()
