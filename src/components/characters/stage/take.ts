// A hello that does not say who is saying it: how far along the way, how high above it, and when.
import { clamp, mix } from './math';

export interface Moment {
  t: number;
  /** 0 at rest, 1 where the other one was. */
  s: number;
  h: number;
}
export interface Hello {
  /** Everything that moves, with the wait taken out. */
  path: Moment[];
  /** When on that path the wait begins, and how long it lasts. */
  stop: number;
  wait: number;
}

/** The plainest hello there is: go there calmly, wait, then touch. Only the place and the wait are open. */
export const plain = (s: number, h: number, wait: number): Hello => ({
  path: [0, 0.2, 0.4, 0.6, 0.8, 1]
    .map((k) => ({ t: k * 1.05, s: s * k * k * (3 - 2 * k), h: h * k }))
    .concat([
      { t: 1.13, s, h },
      { t: 1.6, s: 1.02, h: 0 },
    ]),
  stop: 1.05,
  wait,
});

export function read(path: Moment[], t: number): Moment {
  const last = path[path.length - 1];
  if (t >= last.t) return { ...last, t };
  let i = 1;
  while (path[i].t < t) i++;
  const [a, b] = [path[i - 1], path[i]];
  const k = clamp((t - a.t) / (b.t - a.t || 1), 0, 1);
  return { t, s: mix(a.s, b.s, k), h: mix(a.h, b.h, k) };
}

/** Finds the longest moment of stillness in what someone just did, and takes it out of the path. */
export function hear(raw: Moment[]): Hello | null {
  const most = Math.max(...raw.map(({ s }) => s));
  if (raw.length < 4 || most < 0.2) return null;
  const began = raw[0].t;
  const path = raw.map(({ t, s, h }) => ({ t: t - began, s, h }));
  const quiet = path.map(({ t, s }) => {
    const [a, b] = [read(path, Math.max(0, t - 0.09)), read(path, t + 0.09)];
    return s > 0.2 && Math.hypot(b.s - a.s, b.h - a.h) < 0.035;
  });
  let [from, to] = [0, 0];
  for (let i = 0; i < path.length; i++) {
    if (!quiet[i]) continue;
    let k = i;
    while (k + 1 < path.length && quiet[k + 1]) k++;
    if (path[k].t - path[i].t > path[to].t - path[from].t) [from, to] = [i, k];
    i = k;
  }
  const wait = path[to].t - path[from].t;
  if (wait < 0.2) {
    // Nobody waited. The most natural place for it is just before the end of the reach.
    const near = path.find(({ s }) => s >= Math.min(0.6, most * 0.85))!;
    return { path, stop: near.t, wait: 0 };
  }
  return {
    path: [...path.slice(0, from + 1), ...path.slice(to + 1).map((m) => ({ ...m, t: m.t - wait }))],
    stop: path[from].t,
    wait,
  };
}
