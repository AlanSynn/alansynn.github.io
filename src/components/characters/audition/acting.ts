import type { Take } from './preference';

export const duration = 3.5;

function rise(x: number, start: number, end: number) {
  const t = Math.min(1, Math.max(0, (x - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

// All three controls share one clock. A change of ending cannot stretch the
// earlier pause, and a change of pause translates the whole greeting in time.
export function pose([wait, reach, spring]: Take, seconds: number) {
  const t = seconds - 0.27 - wait * 0.78;
  const prepare = 1 - rise(seconds, 0, 0.26);
  const lift = prepare + rise(t, 0, 0.49);
  const waving = rise(t, 0.22, 0.48) * (1 - rise(t, 1.1, 1.42));
  const wave = Math.sin((t - 0.23) * Math.PI * 3.8) * waving;
  const crouch = rise(t, 1.18, 1.38) * (1 - rise(t, 1.38, 1.48));
  const flight = Math.max(0, 1 - ((t - 1.68) / 0.225) ** 2);
  const land = rise(t, 1.89, 1.96) * (1 - rise(t, 1.96, 2.18));
  const bounce = spring * flight;
  // Settle on one foot after a hop so the final pose remembers the ending.
  const kick = spring * rise(t, 1.94, 2.26);
  const bend = spring * (14 * crouch + 13 * land);
  const height = 53 * bounce;
  const dy = -height + bend - 8 * kick;
  const glance = rise(t, -0.07, 0.24) * (1 - rise(t, 0.46, 0.96));
  const nod = Math.sin(Math.PI * (t - 0.35)) * waving;
  const head =
    2 +
    13 * wait -
    6 * reach +
    nod * 4 +
    glance * 4 +
    spring * (5 * crouch - 5 * flight + 8 * land) -
    3 * kick;
  const tip = 6 * wave + spring * (-11 * crouch + 15 * flight - 20 * land) + 10 * kick;
  const sway = 3.4 * wave + glance * 3 - 2.5 * reach - 7 * kick;
  const x = 164 - (54 + reach * 32) * lift + wave * 21;
  const y = 455 - (67 + reach * 127) * lift + wave * 6 - 12 * bounce;
  const elbowX = 131 - 24 * lift - 13 * reach;
  const elbowY = 443 - 68 * reach * lift + 3 * wave;
  const blink = 1 - 0.92 * rise(t, -0.04, 0.015) * (1 - rise(t, 0.015, 0.084));
  return {
    body: `translate(${-sway - 9 * kick} ${dy}) rotate(${sway} 248 499)`,
    head: `rotate(${head} 246 347)`,
    upright: `rotate(${-5 + tip * 0.6} 188 214)`,
    bent: `rotate(${tip} 326 208)`,
    eyes: `translate(0 289) scale(1 ${blink}) translate(0 -289)`,
    arm: `M192 399 Q${elbowX} ${elbowY} ${x} ${y}`,
    paw: `translate(${x} ${y}) rotate(${-12 - 12 * reach + wave * 28})`,
    quietArm: `rotate(${-10 - 20 * bounce - 4 * reach - 24 * kick} 307 391)`,
    bag: `rotate(${-3 * wave - 8 * bounce + 7 * land + 12 * kick} 324 432)`,
    leftFoot: `translate(0 ${-height - 8 * bounce}) rotate(${-13 * bounce} 189 516)`,
    rightFoot: `translate(${28 * kick} ${-height - 35 * kick}) rotate(${15 * bounce - 33 * kick} 298 516)`,
    shadow: `translate(249 552) scale(${1 - 0.22 * bounce} ${1 - 0.24 * bounce})`,
    flick: `translate(${x} ${y}) rotate(${-15 + 22 * reach + wave * 10}) scale(${0.8 + 0.25 * reach})`,
    opacity: String((0.65 + Math.abs(wave) * 0.35) * lift),
  };
}
