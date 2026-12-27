// The same clearing, inside a box. From the front it is a story. From the back it is one shaft with two discs, and whoever
// turns the crank decides how fast the story goes, and in which direction.
import type { Shot } from '../stage/camera';
import { Film } from '../stage/film';
import { clamp, ease, mix, unit, type V3 } from '../stage/math';
import type { Painter, Picture } from '../stage/paint';
import type { Moment } from '../stage/take';
import { BRASS, STEEL, frame, linear, type Solid } from '../stage/wood';
import type { Cast } from '../meeting/perform';
import { bend, slab, tube, type Mesh } from '../table/shapes';
import { TURNS, outline, radius, rides, type Wait, type Which } from './cams';
import { crank } from './crank';
import * as cut from './parts';
import {
  AXLE,
  BIRCH,
  CLOTH,
  CUT,
  FOREST,
  METAL,
  PAINTED,
  Room,
  TABLE,
  WALL,
  type Thing,
} from './room';

/** How many millimetres of the box one unit of the clearing is. */
export const PER = 70;
/** How long the paw takes to a hand that is somewhere else, in seconds. */
const CALM = 1.1;
const TURN = Math.PI * 2;
/** Where the table is, in units of the clearing. */
const LOW = (cut.LOW - cut.WALL - cut.FEET) / PER,
  WALL_AT = -5.2;
const colour = {
  box: linear('#175246'),
  bori: linear('#e8481a'),
  mo: linear('#3c8a60'),
  leaf: linear('#8cc79c'),
  ink: linear('#1a211d'),
  iron: linear('#2b2f33'),
  face: linear('#f7f1e2'),
  pale: linear('#ffe9c8'),
  sand: linear('#d8b88c'),
  plaster: linear('#f1ebdf'),
  bare: [1, 1, 1] as V3,
};
const [RIGHT, UP, AHEAD]: V3[] = [
  [1, 0, 0],
  [0, 1, 0],
  [0, 0, 1],
];

export interface Views {
  /** Inside the forest, in front of the box, and behind it. */
  start: Shot;
  front: Shot;
  back: Shot;
}
/** From one direction around the box to another, the short way. */
export const around = (from: number, to: number) => {
  const d = (((to - from) % TURN) + TURN) % TURN;
  return d > Math.PI ? d - TURN : d;
};
export const yawOf = ({ from }: Shot) => Math.atan2(from[0], from[2]);
const pitchOf = ({ from }: Shot) => Math.asin(unit(from)[1]);

type Spot = [number, number];
/** The tightest line around all of these points. */
function wrap(points: Spot[]) {
  const all = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (list: Spot[]) => {
    const out: Spot[] = [];
    for (const p of list) {
      while (out.length > 1) {
        const [a, b] = out.slice(-2);
        if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) > 0) break;
        out.pop();
      }
      out.push(p);
    }
    return out.slice(0, -1);
  };
  return [...half(all), ...half(all.reverse())];
}

export class BoxFilm extends Film {
  views!: Views;
  /** How far the viewer has gone around the box, and how far out of the forest. */
  yaw = 0;
  out = 0;
  /** How far the crank stands from where it should be while it settles. */
  slip = 0;
  private readonly room_: Room;
  /** What never moves in the box, what stays with the viewer, and the backdrop. */
  private readonly standing: Thing[];
  private readonly around: Thing[];
  private readonly drop: Solid;
  private readonly moving;
  /** What is cut again for another meeting, or bent again for every picture. */
  private readonly changing;

  constructor(
    readonly brush: Painter,
    cast: Cast,
  ) {
    super(brush, cast);
    this.room_ = new Room(brush, LOW);
    const solid = (mesh: Mesh) => brush.solid(mesh);
    const handle = cut.crank(),
      lantern = cut.lantern(),
      wire = this.wire([0, 0, 0], [0, 40, 0], [10, 40, 60]),
      discs = this.discs();
    this.changing = {
      bori: solid(discs.bori),
      mo: solid(discs.mo),
      onBori: solid(discs.onBori),
      onMo: solid(discs.onMo),
      sector: solid(this.sector(crank.round)),
      rodBori: solid(wire),
      rodMo: solid(wire),
    };
    crank.heard.push(() => {
      const { changing } = this,
        discs = this.discs();
      for (const name of ['bori', 'mo', 'onBori', 'onMo'] as const)
        brush.recut(changing[name], discs[name].data);
      this.dial(crank.round);
    });
    this.moving = {
      arm: solid(handle.arm),
      grip: solid(handle.grip),
      discs: solid(lantern.discs),
      pins: solid(lantern.pins),
      wheel: solid(cut.wheel()),
      pegs: solid(cut.pegs()),
      roller: solid(cut.roller()),
      leverBori: solid(cut.lever('bori')),
      leverMo: solid(cut.lever('mo')),
      bolt: solid(cut.bolt()),
      hand: solid(cut.hand()),
    };
    this.drop = solid(cut.backdrop());

    const here = this.at([0, 0, 0]);
    const thing = (mesh: Mesh, made: number, tint: V3, more: Partial<Thing> = {}): Thing => ({
      solid: solid(mesh),
      at: here,
      made,
      tint,
      ...more,
    });
    const [fingers, rims, chamber] = [cut.fingers(), cut.rims(), cut.chamber()];
    const raw = (mesh: Mesh, thin: 0 | 1 | 2, shade = false) =>
      thing(mesh, BIRCH, colour.bare, { gloss: 0.62, thin, shade });
    const brass = (mesh: Mesh, gloss = 0.24) => thing(mesh, METAL, BRASS, { gloss });
    this.standing = [
      thing(cut.shell(), PAINTED, colour.box, { gloss: 0.34 }),
      raw(fingers.sides, 0),
      raw(fingers.lids, 1),
      raw(rims.sides, 0),
      raw(rims.lids, 1),
      thing(cut.front(), BIRCH, colour.bare, { gloss: 0.46 }),
      thing(cut.scenery(), FOREST, colour.bare, { shade: false }),
      raw(chamber.sides, 0),
      raw(chamber.lids, 1),
      raw(chamber.wall, 2, true),
      raw(chamber.floor, 1, true),
      thing(cut.feet(), PAINTED, colour.ink, { gloss: 0.7 }),
      brass(cut.screws(), 0.3),
      thing(cut.slots(), PAINTED, colour.ink, { shade: false }),
      thing(cut.arrows(), CUT, colour.face, { gloss: 0.5, shade: false }),
      thing(cut.dial(), PAINTED, colour.face, { gloss: 0.3 }),
      brass(cut.rim(), 0.18),
      thing(cut.marks(), PAINTED, colour.ink, { gloss: 0.6, shade: false }),
      brass(cut.shaft()),
      brass(cut.axle()),
      brass(cut.collars()),
      brass(cut.posts()),
    ];
    // The table and the wall are measured in units of the clearing, around the box.
    const flat = (corners: V3[], n: V3): Mesh => ({
      data: corners.flatMap((p) => [...p, ...n]),
      index: [0, 1, 2, 0, 2, 3],
    });
    this.around = [
      thing(
        flat(
          [
            [-15, LOW, WALL_AT],
            [15, LOW, WALL_AT],
            [15, LOW, 15],
            [-15, LOW, 15],
          ],
          UP,
        ),
        TABLE,
        colour.sand,
        { gloss: 0.36, shade: false },
      ),
      thing(
        flat(
          [
            [-24, LOW, WALL_AT],
            [24, LOW, WALL_AT],
            [24, 14, WALL_AT],
            [-24, 14, WALL_AT],
          ],
          AHEAD,
        ),
        WALL,
        colour.plaster,
        { gloss: 0.9, shade: false },
      ),
    ];
  }

  /** Where something of the box is in the clearing. */
  spotAt([x, y, z]: V3): V3 {
    return [AXLE[0] + x / PER, y / PER, z / PER];
  }
  private at(p: V3, right: V3 = RIGHT, up: V3 = UP, front: V3 = AHEAD) {
    return frame(this.spotAt(p), 1 / PER, right, up, front);
  }
  private wire(a: V3, b: V3, c: V3) {
    return tube(bend([a, b, c], 9), 0.95, 10);
  }
  private discs() {
    const { pair, round } = crank;
    const disc = (who: Which) => slab(cut.mirrored(outline(pair[who])), 5, 0.5, 3);
    const paint = cut.painted(pair, round);
    return { bori: disc('bori'), mo: disc('mo'), onBori: paint.bori, onMo: paint.mo };
  }
  private sector(wait: Pick<Wait, 'from' | 'to'>) {
    return cut.strip(
      wait,
      () => 9,
      () => cut.FACE - 6.4,
      1.86,
      1,
    );
  }
  /** Paints the wait on the clock in front. */
  dial(wait: Pick<Wait, 'from' | 'to'>) {
    this.brush.recut(this.changing.sector, this.sector(wait).data);
  }

  /** A place on one of the discs: a share of the way around, and how far from the shaft. */
  onDisc(who: Which, share: number, r: number): V3 {
    const a = (share - crank.share) * TURN;
    return this.spotAt([-Math.sin(a) * r, cut.SHAFT + Math.cos(a) * r, cut.DEPTH[who] - 2.7]);
  }
  /** The middle of the grip, for a crank that stands at this angle. */
  gripAt(angle: number, arm = cut.CRANK.arm): V3 {
    return this.spotAt([
      cut.CRANK.x + 18,
      cut.SHAFT + Math.cos(angle) * arm,
      cut.CRANK.z - Math.sin(angle) * arm,
    ]);
  }
  /**
   * The lines in the picture where it changes between bright and dark behind the words: the outline of the box, its
   * bright front board, and the opening into the forest.
   */
  get edges(): Spot[][] {
    const { HALF, WALL, LOW, HIGH, FRONT, BACK, OPENING } = cut,
      [out, low, high] = [HALF + WALL + 2, LOW - WALL - 2, HIGH + WALL + 2];
    const flat = (points: Spot[], z: number) =>
      points.map(([x, y]) => this.view.place(this.spotAt([x, y, z])));
    const board: Spot[] = [
      [-out, low],
      [out, low],
      [out, high],
      [-out, high],
    ];
    const front = flat(board, FRONT + 9),
      outline = wrap([...front, ...flat(board, BACK)]);
    // Its corners go the other way around when somebody sees the board from behind.
    const [a, b, c] = front;
    if ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0) return [outline];
    const { left, right, round } = OPENING;
    const hole = cut.rounded(left, right, OPENING.low, OPENING.high, round);
    return [outline, front, flat(hole, FRONT + 9)];
  }

  /** Whether the box stands between its crank and a viewer who has gone this far around it. */
  away(yaw = this.yaw) {
    return Math.sin(yaw) < -0.2;
  }
  /** How much of what can be seen now is the back. */
  get behind() {
    const { front, back } = this.views;
    const [a, b] = [front, back].map((shot) => Math.abs(around(this.yaw, yawOf(shot))));
    return ease(0, 1, a / (a + b));
  }
  override frame(_: [Shot, Shot], width: number, height: number, dpr: number) {
    const { start, front, back } = this.views;
    const o = ease(0, 1, this.out);
    const plain = ({ point, at, scale, far }: Shot, pitch: number) => ({
      point,
      at,
      scale,
      far,
      pitch,
    });
    type Plain = ReturnType<typeof plain>;
    const blend = (a: Plain, b: Plain, k: number): Plain => ({
      point: a.point.map((v, i) => mix(v, b.point[i], k)) as V3,
      at: [mix(a.at[0], b.at[0], k), mix(a.at[1], b.at[1], k)],
      scale: a.scale * Math.pow(b.scale / a.scale, k),
      far: mix(a.far, b.far, k),
      pitch: mix(a.pitch, b.pitch, k),
    });
    const [s, f, b] = [start, front, back].map((shot) => plain(shot, pitchOf(shot)));
    const { pitch, ...shot } = blend(s, blend(f, b, this.behind), o);
    const yaw = (this.room_.yaw = mix(yawOf(start), this.yaw, o));
    const flat = Math.cos(pitch);
    const now: Shot = {
      ...shot,
      from: [Math.sin(yaw) * flat, Math.sin(pitch), Math.cos(yaw) * flat],
    };
    super.frame([now, now], width, height, dpr);
  }

  /** They play to the front of the box, wherever the viewer stands. */
  protected override act(seconds: number, idle: boolean, there: boolean) {
    const { view } = this;
    const yaw = clamp(around(0, this.room_.yaw), -0.5, 0.5);
    this.view = { ...view, eye: [Math.sin(yaw) * 8, 1.6, Math.cos(yaw) * 8] };
    super.act(seconds, idle, there);
    this.view = view;
    this.push = 0;
  }
  /** Nobody can say hello in the middle of another hello. While the crank runs home, the hand only leaves word. */
  homing = false;
  /** Where the hand is by then, and how far from the paw it took hold of it. */
  private early: { off: Spot; to: Spot } | null = null;
  /** How long the paw still needs to the hand, in seconds. */
  private late = 0;
  override take(x: number, y: number) {
    this.late = 0;
    if (!this.homing) return super.take(x, y);
    const [u, v] = this.view.place(this.tip);
    this.early = { off: [x - u, y - v], to: [x, y] };
  }
  override move(x: number, y: number) {
    if (this.early) this.early.to = [x, y];
    else super.move(x, y);
  }
  override nudge(s: number, h: number) {
    if (!this.homing) super.nudge(s, h);
  }
  override let() {
    if (this.early) this.early = null;
    else super.let();
  }
  override get holding() {
    return this.early !== null || super.holding;
  }
  /** The crank is at its beginning, and the paw goes to the hand that still wants to hold it. */
  arrive() {
    const { early } = this;
    this.homing = false;
    this.early = null;
    if (!early) return;
    const [u, v] = this.view.place(this.tip);
    super.take(u + early.off[0], v + early.off[1]);
    super.move(...early.to);
    this.late = CALM;
  }
  /** A paw that jumped to the hand would startle anybody. */
  protected override direct(seconds: number, before: Moment) {
    if (!this.hand || this.late <= 0) return super.direct(seconds, before);
    this.late -= seconds;
    const { goal } = this,
      k = ease(0, 1, 1 - this.late / CALM);
    this.goal = { t: 0, s: goal.s * k, h: goal.h * k };
    const there = super.direct(seconds, before);
    this.goal = goal;
    return there;
  }

  /** How long the paw has been still. */
  get stillness() {
    return this.quiet;
  }

  protected override props(): Partial<Picture> {
    const { moving: m, changing: c, room_: room } = this;
    const { pair, share } = crank;
    const angle = crank.turned + this.slip,
      half = angle / TURNS;
    const [cosA, sinA] = [Math.cos(angle), Math.sin(angle)];
    const turning = (x: number) =>
      this.at([x, cut.SHAFT, cut.CRANK.z], [0, -sinA, -cosA], [0, cosA, -sinA], [1, 0, 0]);
    const [cosB, sinB] = [Math.cos(half), Math.sin(half)];
    const disc = (z: number) => this.at([0, cut.SHAFT, z], [cosB, -sinB, 0], [sinB, cosB, 0]);
    const brass = { made: METAL, tint: BRASS, gloss: 0.24 },
      wood = { made: BIRCH, tint: colour.bare, gloss: 0.6 };

    // Each lever rests with its little wheel on the edge of its disc, and a wire goes from its end to whoever it moves.
    const levers = (['bori', 'mo'] as const).map((who): Thing[] => {
      const {
        pivot: [px, py],
        end,
      } = cut.LEVER[who];
      const z = who === 'bori' ? cut.DEPTH.lever : cut.DEPTH.slide,
        way = -Math.sign(px);
      const y = cut.SHAFT + rides(pair[who], share),
        slope = (y + cut.HANG - py) / -px,
        l = Math.hypot(1, slope),
        [x1, y1] = [way / l, (slope * way) / l],
        high = py + slope * (end - px);
      const roll = (half * radius(pair[who], share)) / 4;
      const mm = ([x, y, z]: V3): V3 => [(x - AXLE[0]) * PER, y * PER, z * PER];
      const [bx, by, bz] = mm(who === 'bori' ? this.bori.belly : this.mo.head);
      const wire =
        who === 'bori'
          ? this.wire([end, high, z - 1], [end, high + 60, z - 1], [bx + 6, by + 14, bz - 12])
          : this.wire([end, high, z - 1], [end, high + 74, z - 1], [bx - 8, by + 6, bz - 18]);
      const rod = who === 'bori' ? c.rodBori : c.rodMo;
      this.brush.recut(rod, wire.data);
      return [
        {
          solid: who === 'bori' ? m.leverBori : m.leverMo,
          at: this.at([px, py, z], [x1, y1, 0], [-y1, x1, 0]),
          made: CUT,
          tint: colour[who],
          gloss: 0.34,
        },
        {
          solid: m.roller,
          at: this.at(
            [0, y, cut.DEPTH[who]],
            [Math.cos(roll), Math.sin(roll), 0],
            [-Math.sin(roll), Math.cos(roll), 0],
          ),
          ...brass,
        },
        { solid: m.bolt, at: this.at([0, y, z - 2]), ...brass },
        { solid: m.bolt, at: this.at([end, high, z - 2]), ...brass },
        { solid: rod, at: this.at([0, 0, 0]), made: METAL, tint: STEEL, gloss: 0.3 },
      ];
    });

    const { stays } = room;
    room.things = [
      ...this.around.map((thing) => ({ ...thing, at: stays })),
      ...this.standing,
      { solid: m.arm, at: turning(cut.CRANK.x), ...brass },
      {
        solid: m.grip,
        at: turning(cut.CRANK.x),
        made: PAINTED,
        tint: colour.bori,
        gloss: 0.2,
      },
      {
        solid: c.sector,
        at: this.at([0, cut.SHAFT, cut.ON]),
        made: PAINTED,
        tint: colour.bori,
        gloss: 0.4,
        shade: false,
      },
      { solid: m.hand, at: disc(cut.ON + 3.4), made: METAL, tint: colour.iron, gloss: 0.3 },
      ...levers.map((lever) => lever[lever.length - 1]),
    ];
    const drop = { solid: this.drop, at: this.at([0, 0, 0]), tint: colour.bare, shade: false };
    // From the front the backdrop hides the machine, and from the back it is only gauze.
    if (this.view.eye[2] > cut.DROP / PER) room.things.push({ ...drop, made: FOREST });
    else
      room.things.push(
        { ...drop, made: CLOTH, veil: 0.34 },
        { solid: m.discs, at: turning(cut.PEGS), ...wood },
        { solid: m.pins, at: turning(cut.PEGS), ...brass },
        { solid: m.wheel, at: disc(cut.DEPTH.wheel), ...wood },
        { solid: m.pegs, at: disc(cut.DEPTH.wheel), ...brass },
        ...(['mo', 'bori'] as const).flatMap((who): Thing[] => [
          { solid: c[who], at: disc(cut.DEPTH[who]), made: CUT, tint: colour[who], gloss: 0.34 },
          {
            solid: who === 'bori' ? c.onBori : c.onMo,
            at: disc(cut.DEPTH[who]),
            made: CUT,
            tint: who === 'bori' ? colour.pale : colour.leaf,
            gloss: 0.4,
            shade: false,
          },
        ]),
        ...levers.flatMap((lever) => lever.slice(0, -1)),
      );
    const { HALF, DROP, FRONT } = cut;
    return {
      room: [0.93, 0.91, 0.87],
      ends: [AXLE[0] - HALF / PER, AXLE[0] + HALF / PER, DROP / PER + 0.015, FRONT / PER],
      high: cut.HIGH / PER - 0.05,
      guest: room.paint,
    };
  }
}
