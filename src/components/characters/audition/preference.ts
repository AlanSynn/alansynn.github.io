// A greeting has three authored quantities on the same scale. The learner
// knows their differences, never what the artist means by a choice.
export type Take = [number, number, number];
export type Slot = 0 | 1;
export type Feature = 0 | 1 | 2;

export interface Audition {
  takes: [Take, Take];
  kept: Slot | null;
  weights: Take;
  held: Feature[];
  seen: Take[];
  edit: Feature | null;
}

export const features: Feature[] = [0, 1, 2];
const settings = [0, 0.5, 1];
const library: Take[] = settings.flatMap((pause) =>
  settings.flatMap((wave) => settings.map((hop): Take => [pause, wave, hop])),
);
const same = (a: Take, b: Take) => features.every((i) => a[i] === b[i]);
const value = (weights: Take, take: Take) =>
  features.reduce<number>((s, i) => s + weights[i] * take[i], 0);

export function start(): Audition {
  const takes: [Take, Take] = [
    [0.5, 0, 0],
    [0, 1, 0.5],
  ];
  return { takes, kept: null, weights: [0, 0, 0], held: [], seen: [...takes], edit: null };
}

function replaceOther(state: Audition, next: Take): Audition {
  const kept = state.kept ?? 0;
  const takes: [Take, Take] = [...state.takes];
  takes[kept === 0 ? 1 : 0] = next;
  const seen = state.seen.some((t) => same(t, next)) ? state.seen : [...state.seen, next];
  return { ...state, takes, seen, kept };
}

function suggest(state: Audition): Audition {
  const kept = state.kept ?? 0;
  const favorite = state.takes[kept];
  const other = state.takes[kept === 0 ? 1 : 0];
  const allowed = library.filter(
    (t) => !same(t, favorite) && !same(t, other) && state.held.every((i) => t[i] === favorite[i]),
  );
  const fresh = allowed.filter((t) => !state.seen.some((shown) => same(shown, t)));
  // At most two of three features can be held, so a third option always exists.
  const options = fresh.length ? fresh : allowed;
  const distance = (t: Take) =>
    features.reduce<number>((s, i) => s + Math.abs(t[i] - favorite[i]), 0);
  options.sort(
    (a, b) => value(state.weights, b) - value(state.weights, a) || distance(b) - distance(a),
  );
  return replaceOther({ ...state, edit: null }, options[0]);
}

export function choose(state: Audition, kept: Slot): Audition {
  const pick = state.takes[kept];
  const other = state.takes[kept === 0 ? 1 : 0];
  // One online logistic update on the observed pair. The gradient is
  // (1 - predicted probability of this choice) * (chosen - other).
  const probability = 1 / (1 + Math.exp(value(state.weights, other) - value(state.weights, pick)));
  const weights: Take = [...state.weights];
  for (const i of features) weights[i] += (1 - probability) * (pick[i] - other[i]);
  return suggest({ ...state, weights, kept });
}

export function forget(state: Audition, key: Feature): Audition {
  if (state.weights[key] === 0) return state;
  const weights: Take = [...state.weights];
  weights[key] = 0;
  return suggest({ ...state, weights });
}

export function hold(state: Audition, key: Feature): Audition {
  if (state.held.includes(key)) return { ...state, held: state.held.filter((i) => i !== key) };
  if (state.held.length === 2) return state;
  const kept = state.kept ?? 0;
  const next = { ...state, kept, held: [...state.held, key] };
  if (state.takes[0][key] === state.takes[1][key]) return next;
  return suggest(next);
}

// An artist's counterexample is a request to compare, never a training label.
// Present exactly one difference and let the next explicit choice teach it.
export function contrast(state: Audition, key: Feature): Audition {
  if (state.held.includes(key)) return state;
  const kept = state.kept ?? 0;
  const favorite = state.takes[kept];
  const other = state.takes[kept === 0 ? 1 : 0];
  const alternatives = library.filter(
    (t) =>
      t[key] !== favorite[key] &&
      features.every((i) => i === key || t[i] === favorite[i]) &&
      !same(t, other),
  );
  alternatives.sort(
    (a, b) =>
      value(state.weights, a) - value(state.weights, b) ||
      Math.abs(b[key] - favorite[key]) - Math.abs(a[key] - favorite[key]),
  );
  return replaceOther({ ...state, edit: key }, alternatives[0]);
}
