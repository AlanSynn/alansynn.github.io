// Every painted shape is in the same drawing coordinates. The loose strokes
// are independent pencil marks, so a construction drawing can keep them
// while dropping the patches of colour.
export type Point = { x: number; y: number };
export type Mark = {
  joint: string;
  d: string;
  fill: string;
  stroke: string;
  width: number;
  study: boolean;
};
export const paint = '#ff682e';
const shadow = '#e74921';
const ink = '#8f301c';
const dark = '#30211b';
const cream = '#fff4d9';
const coral = '#ffb17b';
const blue = '#254dce';
const indigo = '#152f90';

export function mark(
  joint: string,
  d: string,
  fill: string,
  stroke = 'none',
  width = 0,
  study = false,
): Mark {
  return { joint, d, fill, stroke, width, study };
}
function edge(joint: string, d: string, fill = paint, line = ink, width = 2.4) {
  return mark(joint, d, fill, line, width, true);
}
function line(joint: string, d: string, color = ink, width = 2) {
  return mark(joint, d, 'none', color, width, true);
}
export function oval(x: number, y: number, rx: number, ry: number) {
  return `M${x - rx} ${y} C${x - rx} ${y - ry * 1.34} ${x + rx} ${y - ry * 1.34} ${x + rx} ${y} C${x + rx} ${y + ry * 1.34} ${x - rx} ${y + ry * 1.34} ${x - rx} ${y}Z`;
}

export function expression(x: number, y: number, r: number) {
  const p = (a: number, b: number) => x + a * r + ' ' + (y + b * r);
  return [
    mark(
      'head',
      `M${p(-0.49, 0.24)} C${p(-0.51, -0.06)} ${p(-0.16, -0.065)} ${p(0, 0.02)} C${p(0.15, -0.12)} ${p(0.56, 0.02)} ${p(0.51, 0.27)} C${p(0.45, 0.62)} ${p(-0.41, 0.68)} ${p(-0.49, 0.24)}Z`,
      cream,
    ),
    ...[-1, 1].flatMap((k) => [
      edge('eyes', oval(x + k * r * 0.56, y - r * 0.215, r * 0.076, r * 0.114), dark, dark, 1.2),
      mark(
        'eyes',
        oval(x + k * r * 0.56 - r * 0.022, y - r * 0.265, r * 0.021, r * 0.026),
        '#fff9df',
      ),
      mark('head', oval(x + k * r * 0.786, y + r * 0.039, r * 0.12, r * 0.05), '#ed4520'),
      line(
        'head',
        `M${p(k * 0.775, -0.01)}L${p(k * 0.775 - 0.035, 0.075)} M${p(k * 0.84, 0)}L${p(k * 0.84 - 0.03, 0.07)}`,
        '#ffad76',
        1.8,
      ),
    ]),
    edge(
      'head',
      `M${p(-0.078, 0.072)}Q${p(0, 0.019)} ${p(0.078, 0.071)} Q${p(0.056, 0.153)} ${p(0, 0.159)} Q${p(-0.033, 0.164)} ${p(-0.078, 0.072)}Z`,
      dark,
      dark,
      1.6,
    ),
    line(
      'head',
      `M${p(-0.132, 0.221)} Q${p(-0.067, 0.29)} ${p(0, 0.146)} Q${p(0.052, 0.268)} ${p(0.136, 0.199)}`,
      dark,
      Math.max(1.5, r * 0.031),
    ),
  ];
}

export const leadPoints = {
  paw: { x: 74, y: 283 },
  ear: { x: 187, y: 54 },
  flap: { x: 421, y: 177 },
  bag: { x: 368, y: 438 },
  head: { x: 245, y: 222 },
  body: { x: 231, y: 420 },
};
export type Joint = keyof typeof leadPoints;
export const bori: Mark[] = [
  // Tail and the rear foot.
  edge(
    'body',
    'M338 423C349 382 405 360 425 395Q435 406 428 419Q445 432 427 454Q419 471 397 468Q367 487 344 455Z',
    cream,
  ),
  mark(
    'body',
    'M411 394Q434 409 413 421Q426 448 367 457L372 469Q396 473 404 464Q444 455 425 418Q434 406 411 394',
    '#ffcf94',
  ),
  edge(
    'fixed',
    'M278 465Q328 451 350 479Q353 499 378 508C420 528 391 555 359 554L283 554Q266 550 271 522Z',
  ),
  edge(
    'fixed',
    'M292 548Q309 528 329 516Q380 494 397 525C405 544 384 555 362 554Q300 558 285 552Z',
    cream,
  ),
  line('fixed', 'M366 552Q379 546 375 536M381 550Q391 541 387 535'),
  // Round jumper and a forward foot.
  edge(
    'body',
    'M183 311C165 354 151 409 158 452C164 495 197 525 258 525C329 525 371 494 371 439Q366 362 320 314Z',
  ),
  mark('body', 'M174 349Q243 396 344 353L316 312L183 317Z', shadow),
  mark(
    'body',
    'M184 374C155 452 189 496 231 510Q299 534 321 455C332 392 260 349 184 374Z',
    '#ffbf6a',
  ),
  mark('body', 'M347 380Q361 490 276 518Q380 501 367 425Z', shadow),
  edge(
    'fixed',
    'M220 448C187 436 182 473 153 489C130 493 102 490 91 516Q79 552 130 554L204 550Q227 548 232 501',
    'none',
    ink,
  ),
  mark(
    'fixed',
    'M215 447C186 441 179 477 155 489C114 488 89 497 89 527Q86 563 202 549Q230 545 235 498Q238 453 215 447Z',
    paint,
  ),
  edge('fixed', 'M190 551Q105 563 91 541C77 517 101 494 128 491C166 487 200 497 190 551Z', cream),
  line('fixed', 'M103 540Q100 527 110 521M120 550Q117 535 128 531M204 446Q221 445 226 462'),
  // Crossbody strap, flap and brass snap.
  edge('body', 'M171 333Q226 394 327 448L346 420Q267 382 204 319Z', blue, indigo),
  line('body', 'M188 343Q232 391 321 436', '#7d9dfd', 3.8),
  edge(
    'bag',
    'M309 392Q319 382 344 384L407 403Q426 409 421 429L407 479Q401 498 376 492L308 474Q290 471 295 452Z',
    indigo,
    indigo,
    3.4,
  ),
  edge(
    'bag',
    'M304 408Q309 393 326 398L402 416L390 477Q386 489 371 484L307 470Q292 467 296 450Z',
    blue,
    indigo,
  ),
  edge(
    'bag',
    'M312 389C337 379 384 394 413 403Q411 434 396 447Q382 460 343 446Q319 438 304 422Z',
    '#3769f2',
    indigo,
    3.4,
  ),
  line('bag', 'M311 420Q360 458 392 441 M402 419L409 407', '#779dff', 2.9),
  edge('bag', oval(356, 438, 11.7, 12.8), '#ffba1f', indigo, 2.4),
  mark('bag', oval(352, 433, 5.6, 4.7), '#ffed93'),
  // Ears are articulated beneath the head. The visible bend has its own ink.
  edge(
    'ear',
    'M171 200C147 157 128 79 155 35C165 18 191 12 205 25C239 52 237 128 223 171L215 202Z',
  ),
  mark('ear', 'M182 179C165 138 155 74 170 53C182 37 203 52 208 74Q222 124 203 181Z', coral),
  mark('ear', 'M164 140C135 58 168 27 190 23C136 13 132 94 164 140Z', '#ffa15a'),
  line('ear', 'M173 120Q160 71 179 54M148 85Q144 144 175 185', '#c9431b', 1.6),
  line('ear', 'M156 121L165 143M164 130L172 146M167 137L176 154', '#ffbc79', 2.6),
  edge(
    'flap',
    'M281 176C274 104 319 61 377 74C444 86 471 131 455 187Q448 217 417 208C392 200 372 156 342 145Q316 140 300 193Z',
  ),
  mark(
    'flap',
    'M314 141C339 109 356 103 382 117C413 131 411 177 442 194Q426 222 405 196Q348 140 314 141Z',
    shadow,
  ),
  mark('flap', 'M385 116C408 128 410 172 440 191Q451 184 450 154Q443 114 385 116Z', coral),
  line('flap', 'M305 139Q334 96 375 115Q392 123 405 155'),
  line('flap', 'M331 80Q370 67 411 94M418 98L427 105', '#ffa864', 3),
  // A broad head, four ink flicks, and a tiny face.
  edge(
    'head',
    'M117 191C134 155 176 129 217 131Q240 127 259 116L252 128Q284 114 303 122L294 128C352 131 395 168 405 216Q408 235 414 249L409 245C428 307 377 353 286 361C207 369 139 349 113 315Q89 281 102 231L95 237Q100 210 117 191Z',
  ),
  mark(
    'head',
    'M105 274Q127 351 276 344C384 341 404 278 404 242C432 329 349 364 249 361C157 360 112 324 105 274Z',
    '#ee501f',
  ),
  mark('head', 'M113 211C136 155 197 136 222 140Q121 162 110 251Z', '#ff9550'),
  line('head', 'M120 199Q132 177 156 166M153 175L165 165M166 169L173 164', '#ffbb75', 3.4),
  line('head', 'M370 294L381 284M373 302L388 288M375 309L393 291M386 302L393 297', '#cb451d', 1.8),
  ...expression(237, 261, 105),
  // The other paw braces the bag while the near paw waves.
  edge('body', 'M330 356Q367 337 386 375C405 411 375 431 344 404L319 385', paint),
  edge('body', 'M343 362Q324 353 312 366Q296 381 317 396Q339 416 352 403Q366 383 343 362Z', cream),
  line('body', 'M314 370Q320 370 326 377M311 379L321 385'),
  edge(
    'arm',
    'M196 359C150 348 126 324 114 295L62 304C73 365 124 405 170 405Q186 405 196 394',
    paint,
  ),
  mark('arm', 'M69 322Q113 394 188 394C177 419 89 390 69 322Z', shadow),
  edge(
    'paw',
    'M61 326C30 311 18 267 41 257Q53 230 77 243Q100 231 110 255Q131 249 132 271Q137 309 109 323Q78 338 61 326Z',
    cream,
  ),
  line('paw', 'M40 258Q44 253 54 256M75 244Q81 249 81 258M110 255L107 265'),
  mark('paw', 'M58 298C61 281 74 277 88 282C104 287 108 306 90 308Q61 314 58 298Z', '#f79b71'),
  ...[53, 78, 104].map((x, i) => mark('paw', oval(x, i === 1 ? 264 : 271, 6.8, 8.4), '#f9a47b')),
];
