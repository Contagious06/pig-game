import type { Prize } from "./hats";
import { AIR, BELT_L, BELT_R, CELL, CLAY, COLS, COOKIE, CRACKED, CRYSTAL, DIGGABLE, DIRT, DOOR, DOORS, FLIP, HONEY, ICE, MOSS, ROOM_H, ROOM_W, ROOT, ROWS, SAND, STONE, STREAM, SWITCHES, TILE, WATER, type Power, type Room, type Spot, type Tip, type Tool } from "./room";

/** What a player is holding. Directions are -1, 0 or 1. */
export interface Hold {
  x: number;
  y: number;
  jump: boolean;
  use: boolean;
}
export const NOTHING: Hold = { x: 0, y: 0, jump: false, use: false };

export type Noise =
  | "jump" | "land" | "pop" | "crumb" | "gem" | "nope" | "tool" | "swing" | "hook" | "dash" | "bounce" | "splash" | "saved"
  | "key" | "door" | "click" | "lever" | "thump" | "timber" | "load" | "fire" | "zoom" | "cart" | "baby" | "hat" | "enter" | "wake"
  | "slide" | "warp" | "bump" | "tick" | "skip" | "tune" | "note7" | "note8" | "note9"
  | "crack" | "crumble" | "flip" | "lift" | "toss" | "geyser"
  | "boom" | "bean" | "turn" | "sniff" | "chew" | "regrow";
export type Happening = { type: "clear"; kind: number; x: number; y: number } | { type: Noise; x: number; y: number };

/** Something flat to stand on. Worms can jump up through it. */
export interface Plank extends Spot {
  half: number;
}
export type Mode = "free" | "carried" | "rope" | "ride" | "load" | "shot";
export interface Worm extends Spot {
  slot: number;
  hat: string;
  mode: Mode;
  /** Seconds in this mode. */
  time: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  grounded: boolean;
  /** Holding on to a wall. */
  grip: boolean;
  /** Counts down after each bite of dirt. */
  digging: number;
  digX: number;
  digY: number;
  /** Body pieces behind the head, nearest first. */
  body: Spot[];
  /** The pumpkin on its head. */
  holding: Boulder | null;
  /** The push of the belt it last stood on, kept through a jump. */
  slip: number;
  /** Still touching the flip bell it hit. */
  flipping: boolean;
  tool: Tool | null;
  lamp: boolean;
  snorkel: boolean;
  /** Swimming right now. */
  wet: boolean;
  /** Counts down after touching a beetle. */
  bump: number;
  /** One more jump is left in the air. */
  spare: boolean;
  /** Still standing in the magic hole it came out of. */
  hole: boolean;
  /** The bell it is touching, so each touch rings once. */
  bell: Bell | null;
  /** Bounces off water since it last stood on something. */
  skips: number;
  /** On the hook it last touched, so hats do not swap back and forth. */
  hook: Spot | null;
  fuel: number;
  flying: boolean;
  dash: number;
  dashX: number;
  dashY: number;
  swing: number;
  zoom: number;
  boost: number;
  boostDir: number;
  coil: boolean;
  /** The open tunnel it is in front of, or -1. */
  tunnel: number;
  /** Thrown upwards by something, so letting go of jump does not cut it short. */
  flung: boolean;
  rope: { x: number; y: number; long: number; angle: number; spin: number } | null;
  /** The ring just let go of, so holding use catches the next one instead. */
  lastRing: Spot | null;
  cannon: Cannon | null;
  safe: Spot;
  from: Spot;
  misses: number;
  climbed: number;
  coyote: number;
  early: number;
  popping: number;
  popDir: number;
  noGrip: number;
  rest: number;
  axis: "x" | "y";
  before: Hold;
}
export interface Boulder extends Spot {
  home: Spot;
  /** Only while sliding on ice. */
  vx: number;
  vy: number;
  hole: boolean;
  roll: number;
  /** Pumpkins can be carried and thrown. */
  light: boolean;
  /** Boom berries go off soon after they are let go. */
  boom: boolean;
  fuse: number;
  /** Seconds until a berry that went off grows again. */
  gone: number;
  /** Feather stones fall up. */
  floaty: boolean;
  held: Worm | null;
  flipping: boolean;
}
export interface Beetle extends Spot {
  home: Spot;
  vy: number;
  dir: 1 | -1;
  hole: boolean;
  /** Seconds left tucked into its shell. */
  hide: number;
  /** Goes from 1 to 0 on the flight home. */
  fly: number;
  from: Spot;
  /** A mole, who chews through clay. */
  digger: boolean;
  chew: number;
  /** How far it has roamed lately, to notice when it is stuck. */
  clock: number;
  low: number;
  high: number;
}
export interface Bell extends Spot {
  note: string;
  glow: number;
}
export interface Vent extends Spot {
  tall: number;
  power?: Power;
  beat?: [number, number, number];
  on: boolean;
}
export interface Wind {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  push: number;
  by?: Power;
  stop?: Power;
}
export interface Cookie extends Spot {
  state: "whole" | "cracking" | "gone";
  /** Seconds until the next change. */
  left: number;
}
export interface Bean extends Spot {
  tall: number;
  /** How far up it has grown. */
  grown: number;
  awake: boolean;
}
export interface Mirror extends Spot {
  /** Leaning right, like /. */
  slash: boolean;
}
export interface FlipBlock extends Spot {
  first: boolean;
  solid: boolean;
}
export interface Scale {
  pans: Mover[];
  drop: number;
  /** From -1, with the first pan up, to 1, with it down. */
  lean: number;
}
export interface Mover extends Plank {
  start: Spot;
  by: Spot;
  power?: Power;
  log: boolean;
  t: number;
  scale?: Scale;
}
export interface Door {
  mark: string;
  needs: Power[];
  tiles: Spot[];
  open: boolean;
  unlocked: boolean;
}
export interface Switch extends Spot {
  color: Power;
  lever: boolean;
  by?: "water" | "light";
  /** Hangs from the ceiling, for feather stones. */
  ceiling: boolean;
  on: boolean;
  /** Seconds until a timed lever goes off. */
  left: number;
}
export interface Tree extends Spot {
  chops: number;
  /** 0 while standing, otherwise the way it fell. */
  fell: number;
  age: number;
}
export interface Cannon extends Spot {
  vx: number;
  vy: number;
}
export interface Cart extends Spot {
  path: Spot[];
  along: number;
  total: number;
  state: "waiting" | "going" | "back";
  t: number;
  power?: Power;
}

/** Half the size of the head, which is the part that touches things. */
export const HALF = 6;
export const FUEL = 3;
/** The game always advances by this much. */
export const STEP = 1 / 120;
const ROCK = 7;

const RUN = 108;
const CLIMB = 78;
const DIG = 74;
const JUMP = 278;
const GRAVITY = 900;
const FALL = 290;
/** How far above its home a boulder's bell hangs. */
export const BELL_UP = 32;
const SLIDE = 125;
const SWIM = 98;
const BELT = 62;
const CRUMBLE = 0.9;
const REGROW = 2.6;
const MOSS_BACK = 3.5;
export const FUSE = 1.6;
const BLAST = 40;
/** Springs never run dry, but no more water than this lies about, in cells. */
const POND = 170;
/** What `tunnel` and `entered` say at the first way to another burrow. The next is one more. */
export const PASSAGE = 99;
const LINK = 5;
const REACH = 5;

const toward = (from: number, to: number, by: number) => from + Math.max(-by, Math.min(by, to - from));
const near = (a: Spot, b: Spot, dx: number, dy = dx) => Math.abs(a.x - b.x) < dx && Math.abs(a.y - b.y) < dy;
const solid = (kind: number) => kind !== AIR && kind !== WATER && kind !== STREAM;
const digs = (kind: number) => kind === DIRT || kind === SAND || kind === MOSS;

/** The two best crowns each do the work of three other hats. */
const wearing = (w: Worm, hat: Prize) => w.hat === hat || (w.hat === "champion" && (hat === "party" || hat === "bunny" || hat === "crown"))
  || (w.hat === "galaxy" && (hat === "star" || hat === "viking" || hat === "pot"));

export class World {
  readonly cells: Uint8Array;
  worms: Worm[] = [];
  /** Copies the first worm, left for right. */
  readonly twin: Worm | null;
  readonly crumbs: (Spot & { taken: boolean })[];
  readonly gems: (Spot & { taken: boolean })[];
  readonly boulders: Boulder[];
  readonly movers: Mover[];
  readonly doors: Door[];
  readonly switches: Switch[];
  readonly trees: Tree[];
  readonly keys: (Spot & { holder: Worm | null; used: boolean })[];
  readonly flowers: (Plank & { open: number })[];
  readonly stands: (Spot & { tool: Tool | "lamp" | "snorkel" })[];
  readonly berries: (Spot & { wait: number })[];
  readonly cannons: Cannon[];
  readonly cart: Cart | null;
  readonly baby: Spot | null;
  readonly beetles: Beetle[];
  readonly vents: Vent[];
  readonly bells: Bell[];
  readonly holes: Spot[][];
  readonly winds: Wind[];
  readonly cookies: Cookie[];
  readonly flips: FlipBlock[];
  flipped = false;
  /** Flip bells and buttons that have worked at least once, for the hints. */
  private readonly tried = new Set<string>();
  readonly scales: Scale[];
  readonly beans: Bean[];
  readonly mirrors: Mirror[];
  /** The straight pieces of every sunbeam. */
  rays: [Spot, Spot][] = [];
  /** How close the first worm is to a buried key, from 0 to 1. */
  warmth = 0;
  private readonly mossy: { i: number; left: number }[] = [];
  private readonly springs: Spot[];
  private readonly loose: boolean;
  private ticks = 0;
  private clock = 0;
  /** How many notes of the tune are right so far. */
  progress = 0;
  sung = false;
  /** Seconds since a bell was touched. The bells play the tune when it gets long. */
  private quiet = 4;
  private readonly g: number;
  /** The baby has been reached, so the room is won. */
  won = false;
  /** In the burrow: the tunnel somebody hopped into, and hats that can be worn. */
  entered = -1;
  openTunnels = 0;
  /** Which doors to other burrows are open, in reading order. */
  passages: boolean[] = [];
  hats: (Spot & { hat: string })[] = [];
  /** Things the players have shown they can do. */
  readonly did: Set<Tip>;
  /** Cleared by whoever reads it. */
  happenings: Happening[] = [];
  private planks: Plank[] = [];

  private sky = new Uint8Array(COLS * ROWS);
  constructor(readonly room: Room, did = new Set<Tip>()) {
    this.did = did;
    this.cells = room.cells.slice();
    // Open air spreads from the top row, under ledges too, until walls or doors stop it.
    const todo = [...this.cells.keys()].slice(0, COLS).filter((i) => this.cells[i] === AIR);
    for (let i = todo.pop(); i !== undefined; i = todo.pop()) {
      if (this.sky[i]) continue;
      this.sky[i] = 1;
      for (const j of [i - COLS, i + COLS, i % COLS ? i - 1 : -1, (i + 1) % COLS ? i + 1 : -1]) if (this.cells[j] === AIR) todo.push(j);
    }
    const at = (marks: string) => [...marks].flatMap((m) => (room.at[m] ?? []).map((s) => ({ ...s, mark: m })));
    this.crumbs = at("oc").map((c) => ({ ...c, taken: false }));
    this.gems = at("gG").map((g) => ({ ...g, taken: false }));
    this.boulders = at("Ouxv").map((b) => ({ x: b.x, y: b.y + 1, home: { x: b.x, y: b.y + 1 }, vx: 0, vy: 0, roll: 0, hole: false, light: b.mark === "u" || b.mark === "x", boom: b.mark === "x", fuse: 0, gone: 0, floaty: b.mark === "v", held: null, flipping: false }));
    this.beetles = at("ED").map((b) => {
      const home = { x: b.x, y: b.y + 1 };
      return { ...home, home, vy: 0, dir: 1, hole: false, hide: 0, fly: 0, from: home, digger: b.mark === "D", chew: 0, clock: 0, low: b.x, high: b.x };
    });
    this.vents = (room.vents ?? []).map((v) => ({ x: v.at[0] * TILE + 8, y: v.at[1] * TILE + 8, tall: v.tall * TILE, power: v.by, beat: v.beat, on: false }));
    this.winds = (room.winds ?? []).map(({ at: [x, y], size: [w, h], ...v }) => ({ ...v, x0: x * TILE, y0: y * TILE, x1: (x + w) * TILE, y1: (y + h) * TILE }));
    this.cookies = at("=").map((c) => ({ x: c.x, y: c.y, state: "whole", left: 0 }));
    this.flips = at("+-").map((f) => ({ x: f.x, y: f.y, first: f.mark === "+", solid: f.mark === "+" }));
    this.bells = at("789").map((b) => ({ x: b.x, y: b.y, note: b.mark, glow: 0 }));
    this.holes = [at("U"), at("V")].filter((h) => h.length === 2);
    this.g = GRAVITY * (room.gravity ?? 1);
    this.keys = at("Kk").map((k) => ({ ...k, holder: null, used: false }));
    this.trees = at("T").map((t) => ({ ...t, chops: 0, fell: 0, age: 0 }));
    this.flowers = at("F").map((f) => ({ x: f.x, y: f.y, half: 17, open: 0 }));
    this.berries = at("Z").map((b) => ({ ...b, wait: 0 }));
    this.stands = at("APJLS").map((s) => ({ ...s, tool: ({ A: "axe", P: "rope", J: "rocket", L: "lamp", S: "snorkel" } as const)[s.mark as "A"] }));
    const open = (x: number, y: number) => this.cell(Math.floor(x / CELL), Math.floor(y / CELL)) === AIR;
    this.switches = at("123456iy").map((s) => ({
      ...s, color: SWITCHES[s.mark], lever: +s.mark > 3, on: false, left: 0,
      by: s.mark === "i" ? "water" : s.mark === "y" ? "light" : undefined, ceiling: +s.mark < 4 && open(s.x, s.y + 12) && !open(s.x, s.y - 12),
    }));
    this.beans = at("j").map((b, i) => ({ x: b.x, y: b.y + 8, tall: (room.beans?.[i] ?? 8) * TILE, grown: 0, awake: false }));
    this.mirrors = at("/|").map((m) => ({ x: m.x, y: m.y, slash: m.mark === "/" }));
    this.springs = at("t");
    this.loose = this.springs.length > 0 || this.cells.includes(SAND) || this.cells.includes(STREAM);
    this.doors = Object.keys(DOORS).filter((m) => room.at[m]).map((m) => ({ mark: m, needs: DOORS[m], tiles: room.at[m], open: false, unlocked: false }));
    this.movers = (room.movers ?? []).map((m) => {
      const half = (m.wide ?? 3) * 8;
      const start = { x: m.at[0] * TILE + half, y: m.at[1] * TILE + (m.log ? 2 : 0) };
      return { ...start, start, half, by: { x: m.to[0] * TILE, y: m.to[1] * TILE }, power: m.by, log: !!m.log, t: 0 };
    });
    this.scales = (room.scales ?? []).map((s) => {
      const scale: Scale = { pans: [], drop: s.drop * TILE, lean: 0 };
      scale.pans = s.pans.map(([x, y]) => {
        const half = (s.wide ?? 3) * 8;
        const start = { x: x * TILE + half, y: y * TILE };
        return { ...start, start, half, by: { x: 0, y: 0 }, log: false, t: 0, scale };
      });
      this.movers.push(...scale.pans);
      return scale;
    });
    this.cannons = (room.cannons ?? []).map((c) => ({ x: c.at[0] * TILE + 8, y: c.at[1] * TILE + 8, vx: c.fire[0], vy: c.fire[1] }));
    const path = room.cart?.path.map(([x, y]) => ({ x: x * TILE + 8, y: y * TILE + 8 }));
    this.cart = path ? {
      ...path[0], path, along: 0, state: "waiting", t: 0, power: room.cart!.by,
      total: path.slice(1).reduce((n, p, i) => n + Math.hypot(p.x - path[i].x, p.y - path[i].y), 0),
    } : null;
    this.baby = room.at.B?.[0] ?? null;
    const other = room.at.w?.[0];
    this.twin = other ? this.hatch(other.x, other.y + 2, 4, "") : null;
    if (this.twin) this.twin.facing = -1;
  }
  /** Every worm that can touch things, the mirror one too. */
  get everyone() {
    return this.twin ? [...this.worms, this.twin] : this.worms;
  }

  addWorm(slot = 0, hat = ""): Worm {
    const start = this.room.at.W[0];
    const y = start.y + 2;
    let x = start.x + slot * 11;
    if (this.blocked(x, y)) x = start.x;
    const worm = this.hatch(x, y, slot, hat);
    worm.safe.x = start.x;
    this.worms.push(worm);
    return worm;
  }
  private hatch(x: number, y: number, slot: number, hat: string): Worm {
    return {
      x, y, slot, hat, mode: "free", time: 0, vx: 0, vy: 0, facing: 1, grounded: false, grip: false, digging: 0, digX: 0, digY: 0,
      body: Array.from({ length: 5 }, (_, i) => ({ x: x - (i + 1) * LINK, y: y + 2 })),
      holding: null, slip: 0, flipping: false, tool: null, lamp: hat === "sunflower",
      snorkel: hat === "fish", wet: false, bump: 0, spare: true, hole: false, bell: null, skips: 0, hook: null, fuel: FUEL, flying: false, dash: 0, dashX: 0, dashY: 0, swing: 0, zoom: 0, boost: 0, boostDir: 1,
      coil: false, flung: false, rope: null, lastRing: null, cannon: null, safe: { x, y }, from: { x, y }, misses: 0, tunnel: -1,
      climbed: 0, coyote: 0, early: 0, popping: 0, popDir: 1, noGrip: 0, rest: 0, axis: "x", before: NOTHING,
    };
  }
  removeWorm(slot: number) {
    for (const k of this.keys) {
      if (k.holder?.slot !== slot) continue;
      k.holder = null;
      Object.assign(k, this.room.at.K[this.keys.indexOf(k)]);
    }
    for (const b of this.boulders) if (b.held?.slot === slot) Object.assign(b, b.home, { held: null, vx: 0, vy: 0 });
    this.worms = this.worms.filter((w) => w.slot !== slot);
  }

  // ---- What is where ----------------------------------------------------------------

  /** The sides and floor of the room count as stone; above it is open sky. */
  cell(cx: number, cy: number): number {
    if (cx < 0 || cx >= COLS || cy >= ROWS) return STONE;
    return cy < 0 ? AIR : this.cells[cy * COLS + cx];
  }
  private any(x0: number, y0: number, x1: number, y1: number, ...kinds: number[]): boolean {
    const e = 0.001;
    for (let cy = Math.floor(y0 / CELL); cy <= Math.floor((y1 - e) / CELL); cy++) {
      for (let cx = Math.floor(x0 / CELL); cx <= Math.floor((x1 - e) / CELL); cx++) {
        const c = this.cell(cx, cy);
        if (kinds.length ? kinds.includes(c) : solid(c)) return true;
      }
    }
    return false;
  }
  /** Would a worm's head overlap something solid here? */
  blocked(x: number, y: number) {
    return this.any(x - HALF, y - HALF, x + HALF, y + HALF);
  }
  /** The boulder a worm would bump into by moving here. One already overlapping never traps it. */
  private rockAt(w: Worm, x: number, y: number) {
    const reach = HALF + ROCK - 0.01;
    return this.boulders.find((b) => !b.held && near(b, { x, y }, reach) && !near(b, w, reach));
  }
  private stopped(w: Worm, x: number, y: number) {
    return this.blocked(x, y) || !!this.rockAt(w, x, y);
  }
  /** Is this spot inside the ground or a room, and not out in the open air? */
  underground(x: number, y: number) {
    const cx = Math.floor(x / CELL);
    if (this.sky[Math.floor(y / CELL) * COLS + cx]) return false;
    for (let cy = Math.min(ROWS - 1, Math.floor(y / CELL)) - 1; cy >= 0; cy--) {
      const c = this.room.cells[cy * COLS + cx];
      if (c === STONE || c === CRACKED || c === CLAY || digs(c)) return true;
    }
    return false;
  }
  powered(color: Power) {
    return color === "green" ? this.sung : this.switches.some((s) => s.color === color && s.on);
  }
  /** The first thing on the room's to-do list that is not done yet. */
  nextStep(): Spot | null {
    let notes = 0;
    for (const m of this.room.steps) {
      const spot = this.room.at[m]?.[0];
      if (!spot) continue;
      const stand = this.stands.find((s) => s.x === spot.x && s.y === spot.y);
      const cell = this.cell(Math.floor(spot.x / CELL), Math.floor(spot.y / CELL));
      const done =
        m === "K" ? this.keys.every((k) => k.holder || k.used)
        : "789".includes(m) ? this.sung || this.progress > notes++
        : m in SWITCHES ? this.powered(SWITCHES[m]) || (!!this.twin && this.tried.has(SWITCHES[m]))
        : m in DOORS ? this.doors.every((d) => d.mark !== m || d.open)
        : m === "f" ? this.tried.has("flip")
        : m === "u" ? this.boulders.some((b) => b.light && (b.held || this.lost(b)))
        : m === "x" || m === "Q" ? this.tried.has("boom") || (m === "x" && this.boulders.some((b) => b.boom && b.held))
        : m === "O" || m === "v" ? this.boulders.some((b) => b.floaty === (m === "v") && !b.light && this.lost(b))
        : m === "j" ? this.beans[0].awake
        : m === "/" || m === "|" ? this.tried.has("turn")
        : m === "k" ? this.keys.every((k) => k.holder || k.used)
        : m === "T" ? this.trees[0].fell !== 0
        : m === "R" || m === "C" ? cell === AIR
        : stand ? this.worms.some((w) => (stand.tool === "lamp" ? w.lamp : stand.tool === "snorkel" ? w.snorkel : w.tool !== null))
        : this.won;
      if (!done) return spot;
    }
    return null;
  }

  // ---- One small step of time ---------------------------------------------------------

  step(holds: (Hold | undefined)[]) {
    this.clock += STEP;
    this.moveThings();
    for (const w of this.worms) this.stepWorm(w, holds[w.slot] ?? NOTHING);
    if (this.twin) {
      const h = holds[this.worms[0]?.slot] ?? NOTHING;
      this.stepWorm(this.twin, { ...h, x: -h.x });
    }
    this.moveBoulders();
    this.moveBeetles();
    this.playTune();
    this.updateCookies();
    this.updateFlips();
    this.updateMoss();
    if (this.loose && this.ticks++ % 3 === 0) this.pour();
    this.updateBeans();
    if (this.room.beams) this.shine();
    if (this.room.sniff) this.sniff();
    this.updateSwitches();
    this.updateDoors();
  }

  private listPlanks() {
    this.planks = [
      ...this.movers,
      ...this.flowers.filter((f) => f.open > 0),
      ...this.trees.filter((t) => t.fell && t.age > 0.6).map((t) => ({ x: t.x + (t.fell * this.treeLong) / 2, y: t.y + 8, half: this.treeLong / 2 })),
    ];
  }
  get treeLong() {
    return (this.room.tree ?? 8) * TILE;
  }

  private ridersOf(m: Mover) {
    return {
      worms: this.everyone.filter((w) => w.mode === "free" && w.vy >= 0 && Math.abs(w.x - m.x) < m.half + 3 && Math.abs(w.y + HALF - m.y) < 1),
      rocks: this.boulders.filter((b) => !b.held && Math.abs(b.x - m.x) < m.half + 3 && Math.abs(b.y + ROCK - m.y) < 1),
    };
  }
  /** Is this vent blowing? Geysers come and go. */
  private blowing(v: Vent) {
    if (v.power && !this.powered(v.power)) return false;
    if (!v.beat) return true;
    const [on, off, start] = v.beat;
    return (this.clock + start) % (on + off) < on;
  }

  private moveThings() {
    for (const v of this.vents) {
      const on = this.blowing(v);
      if (on && !v.on && v.beat) this.say("geyser", v);
      v.on = on;
    }
    for (const s of this.scales) {
      // A boulder weighs as much as two worms. So does a worm with a pumpkin.
      const [a, b] = s.pans.map((m) => {
        const { worms, rocks } = this.ridersOf(m);
        return worms.reduce((n, w) => n + (w.holding ? 2 : 1), 0) + rocks.reduce((n, r) => n + (r.light ? 1 : 2), 0);
      });
      s.lean = toward(s.lean, Math.sign(a - b), (44 / s.drop) * STEP);
    }
    for (const m of this.movers) {
      if (m.power && !this.powered(m.power)) continue;
      const long = Math.max(2.2, Math.hypot(m.by.x, m.by.y) / 42);
      m.t = (m.t + STEP / long) % 2;
      // Wait a moment at each end, and ease in between.
      const u = Math.max(0, Math.min(1, (m.t < 1 ? m.t : 2 - m.t) * 1.4 - 0.2));
      const s = u * u * (3 - 2 * u);
      const dx = m.start.x + m.by.x * s - m.x;
      const sunk = m.scale ? m.scale.lean * m.scale.drop * (m.scale.pans[0] === m ? 1 : -1) : m.by.y * s;
      const dy = m.start.y + sunk - m.y;
      const { worms: riding, rocks } = this.ridersOf(m);
      m.x += dx;
      m.y += dy;
      for (const w of riding) {
        if (!this.stopped(w, w.x + dx, w.y)) w.x += dx;
        if (!this.stopped(w, w.x, m.y - HALF)) w.y = m.y - HALF;
      }
      for (const b of rocks) Object.assign(b, { x: b.x + dx, y: m.y - ROCK });
    }
    for (const f of this.flowers) {
      const lit = this.everyone.some((w) => w.lamp && near(w, f, 92));
      if (lit && f.open <= 0) this.say("wake", f);
      f.open = lit ? 3 : Math.max(0, f.open - STEP);
    }
    for (const t of this.trees) if (t.fell) t.age += STEP;
    for (const b of this.berries) b.wait = Math.max(0, b.wait - STEP);
    if (this.cart) this.moveCart(this.cart);
    this.listPlanks();
  }

  private moveCart(c: Cart) {
    c.t += STEP;
    const riders = this.worms.filter((w) => w.mode === "ride");
    if (!c.power || this.powered(c.power)) {
      for (const w of this.worms) {
        if (w.mode !== "free" || w.rest > 0 || c.state === "back" || !near(w, c, 13, 14)) continue;
        this.setMode(w, "ride");
        riders.push(w);
        if (c.state === "waiting") c.t = 0;
        this.say("cart", c);
      }
    }
    if (c.state === "waiting" && riders.length && c.t > 0.7) c.state = "going";
    // Pick up speed, slow for the end, and roll home when empty.
    if (c.state === "going") c.along = Math.min(c.total, c.along + Math.min(235, 70 + c.along * 1.4) * STEP);
    if (c.state === "back") c.along = Math.max(0, c.along - 260 * STEP);
    let left = c.along;
    for (let i = 1; i < c.path.length; i++) {
      const [a, b] = [c.path[i - 1], c.path[i]];
      const long = Math.hypot(b.x - a.x, b.y - a.y);
      if (left <= long || i === c.path.length - 1) {
        c.x = a.x + ((b.x - a.x) * left) / long;
        c.y = a.y + ((b.y - a.y) * left) / long;
        break;
      }
      left -= long;
    }
    riders.forEach((w, i) => {
      w.x = c.x + (i - (riders.length - 1) / 2) * 7;
      w.y = c.y - 5;
      w.facing = 1;
    });
    if (c.state === "going" && c.along >= c.total) {
      for (const w of riders) {
        this.setMode(w, "free");
        w.x = c.x;
        w.y = c.y;
        w.vy = -185;
        w.rest = 1.5;
        w.flung = true;
        this.say("pop", w);
      }
      c.state = "back";
      c.t = 0;
    }
    if (c.state === "back" && c.along === 0) c.state = "waiting";
  }

  private moveBoulders() {
    for (const b of this.boulders) {
      if (b.held) {
        Object.assign(b, { x: b.held.x, y: b.held.y - 13, vx: 0, vy: 0 });
        continue;
      }
      if (b.gone > 0) {
        b.gone = Math.max(0, b.gone - STEP);
        if (!b.gone) Object.assign(b, b.home, { vx: 0, vy: 0 });
        continue;
      }
      if (b.fuse > 0) {
        b.fuse = Math.max(0, b.fuse - STEP);
        if (!b.fuse) {
          this.explode(b);
          continue;
        }
      }
      const free = (x: number, y: number) =>
        !this.any(x - ROCK, y - ROCK, x + ROCK, y + ROCK) && !this.boulders.some((o) => o !== b && !o.held && near(o, { x, y }, ROCK * 2 - 0.01));
      if (b.floaty) {
        this.floatUp(b, free);
        continue;
      }
      if (!b.light) this.undermine(b, b.y + ROCK + 1);
      b.vy = Math.min(FALL, b.vy + this.g * STEP);
      const d = b.vy * STEP;
      const plank = this.under(b.x, b.y + ROCK, d);
      const hard = b.vy > 110;
      if (plank !== null) {
        b.y = plank - ROCK;
        b.vy = 0;
      } else if (free(b.x, b.y + d)) b.y += d;
      else {
        b.y = Math.floor((b.y + d + ROCK) / CELL) * CELL - ROCK;
        b.vy = 0;
      }
      if (hard && !b.vy) this.say("thump", b);
      const belt = b.vy ? 0 : this.belt(b.x, b.y + ROCK, ROCK);
      if (belt && free(b.x + belt * 50 * STEP, b.y)) {
        b.x += belt * 50 * STEP;
        b.roll += (belt * 50 * STEP) / ROCK;
      }
      if (b.light && !this.onIce(b, ROCK)) {
        // A thrown pumpkin flies, bounces off walls and soon stops rolling.
        if (b.vy) b.vx = toward(b.vx, b.vx + this.windAt(b) * 3, 260 * STEP);
        else b.vx = toward(b.vx, 0, 620 * STEP);
        const x = b.x + b.vx * STEP;
        if (free(x, b.y)) {
          b.x = x;
          b.roll += (b.vx * STEP) / ROCK;
          // Rising beside a wall, it keeps trying, and tips over the top.
        } else if (b.vy >= 0) b.vx *= -0.35;
        const hit = (this.room.at.f ?? []).some((f) => near(f, b, 14));
        if (hit && !b.flipping) this.flip(b);
        b.flipping = hit;
      } else if (b.vx) {
        // Ice keeps it going. Another boulder in the way takes over the slide.
        const x = b.x + b.vx * STEP;
        if (b.vy || !this.onIce(b, ROCK)) b.vx = 0;
        else if (free(x, b.y)) {
          b.x = x;
          b.roll += (b.vx * STEP) / ROCK;
        } else {
          const next = this.boulders.find((o) => o !== b && !o.held && near(o, { x, y: b.y }, ROCK * 2 - 0.01));
          if (next) next.vx = b.vx;
          b.vx = 0;
          this.say("thump", b);
        }
      }
      if (this.warp(b, 1)) b.vx = 0;
      const wet = this.any(b.x - 2, b.y - 2, b.x + 2, b.y + 2, WATER);
      if (wet || (this.lost(b) && this.rung(b.home))) {
        this.say(wet ? "splash" : "click", b);
        Object.assign(b, b.home, { vx: 0, vy: 0 });
      }
    }
  }

  /** Dirt dug from under half of a boulder cannot hold it, so nobody has to dig in exactly the right place. */
  private undermine(b: Boulder, y: number) {
    const cy = Math.floor(y / CELL);
    const kinds: number[] = [];
    let dug = false;
    for (let cx = Math.floor((b.x - ROCK) / CELL); cx * CELL < b.x + ROCK; cx++) {
      const kind = this.cell(cx, cy);
      kinds.push(kind);
      dug ||= !solid(kind) && solid(this.room.cells[cy * COLS + cx]);
    }
    const open = kinds.filter((k) => !solid(k)).length;
    if (dug && open < kinds.length && open * 2 >= kinds.length - 1 && kinds.every((k) => !solid(k) || digs(k) || k === CRACKED)) this.clear(b.x - ROCK, cy * CELL, b.x + ROCK, (cy + 1) * CELL, CRACKED, ...DIGGABLE);
  }

  /** A feather stone rises until something stops it, and lifts any worm standing on it. */
  private floatUp(b: Boulder, free: (x: number, y: number) => boolean) {
    this.undermine(b, b.y - ROCK - 1);
    const was = b.vy;
    b.vy = Math.max(-95, b.vy - 240 * STEP);
    const d = b.vy * STEP;
    const riders = this.everyone.filter((w) => w.mode === "free" && Math.abs(w.x - b.x) < HALF + ROCK && Math.abs(w.y + HALF - (b.y - ROCK)) < 1.5);
    if (free(b.x, b.y + d) && riders.every((w) => !this.stopped(w, w.x, w.y + d))) {
      b.y += d;
      b.roll += STEP * 2;
      for (const w of riders) w.y += d;
    } else {
      b.vy = 0;
      if (was < -60) this.say("thump", b);
    }
    // Out of the top of the room, or called by its bell.
    if (b.y < -30 || (this.lost(b) && this.rung(b.home))) Object.assign(b, b.home, { vx: 0, vy: 0 });
  }

  private explode(b: Boulder) {
    this.say("boom", b);
    this.tried.add("boom");
    for (let cy = Math.floor((b.y - BLAST) / CELL); cy <= (b.y + BLAST) / CELL; cy++) for (let cx = Math.floor((b.x - BLAST) / CELL); cx <= (b.x + BLAST) / CELL; cx++) {
      const [x, y] = [cx * CELL + 4, cy * CELL + 4];
      if (Math.hypot(x - b.x, y - b.y) < BLAST) this.clear(x - 1, y - 1, x + 1, y + 1, CRACKED, ROOT, ...DIGGABLE);
    }
    for (const w of this.everyone) {
      if (w.mode !== "free" || !near(w, b, 44)) continue;
      // Whee! Nobody is hurt.
      w.vx = (w.x < b.x ? -1 : 1) * 190;
      w.vy = -260;
      w.flung = true;
      w.grip = false;
      w.noGrip = 0.3;
    }
    Object.assign(b, { x: -999, y: 0, vx: 0, vy: 0, gone: 1.2 });
  }

  /** Beetles walk until something is in the way, and drop down any hole. */
  private moveBeetles() {
    for (const b of this.beetles) {
      b.hide = Math.max(0, b.hide - STEP);
      if (b.fly > 0) {
        b.fly = Math.max(0, b.fly - STEP / 1.4);
        const s = 1 - b.fly * b.fly * (3 - 2 * b.fly);
        b.x = b.from.x + (b.home.x - b.from.x) * s;
        b.y = b.from.y + (b.home.y - b.from.y) * s - Math.sin(b.fly * Math.PI) * 30;
        continue;
      }
      const free = (x: number, y: number) => !this.any(x - ROCK, y - ROCK, x + ROCK, y + ROCK) && !this.boulders.some((o) => !o.held && near(o, { x, y }, ROCK * 2 - 0.01) && !near(o, b, ROCK * 2 - 0.01));
      b.vy = Math.min(FALL, b.vy + this.g * STEP);
      const d = b.vy * STEP;
      if (free(b.x, b.y + d)) b.y += d;
      else {
        if (b.vy > 110) this.say("thump", b);
        if (!this.any(b.x - ROCK, b.y - ROCK, b.x + ROCK, b.y + ROCK)) b.y = Math.floor((b.y + d + ROCK) / CELL) * CELL - ROCK;
        b.vy = 0;
        if (!b.hide) {
          const x = b.x + b.dir * 36 * STEP;
          const front = x + b.dir * ROCK;
          if (free(x, b.y)) b.x = x;
          else if (b.digger && this.any(front - 1, b.y - ROCK, front + 1, b.y + ROCK, CLAY)) {
            b.chew += STEP;
            if (b.chew > 0.16) {
              b.chew = 0;
              this.clear(front - 1, b.y - ROCK, front + 1, b.y + ROCK, CLAY);
              this.say("chew", { x: front, y: b.y });
            }
          } else b.dir = b.dir > 0 ? -1 : 1;
        }
      }
      this.warp(b, 1);
      // Beetles that are stuck, wet or called by their bell fly home, unless they are busy on a button.
      b.clock += STEP;
      b.low = Math.min(b.low, b.x);
      b.high = Math.max(b.high, b.x);
      const busy = this.switches.some((s) => !s.lever && Math.abs(b.x - s.x) < 13 && Math.abs(b.y - s.y) < 6);
      const stuck = b.clock > 7 && b.high - b.low < 24;
      if (b.clock > 7) Object.assign(b, { clock: 0, low: b.x, high: b.x });
      const called = this.strayed(b) && this.rung(b.home);
      if (this.any(b.x - 2, b.y - 2, b.x + 2, b.y + 2, WATER) || (!busy && (stuck || called))) {
        Object.assign(b, { fly: 1, from: { x: b.x, y: b.y }, vy: 0, hide: 0 });
        this.say("wake", b);
      }
    }
  }
  lost(b: Boulder) {
    return !b.gone && !b.fuse && Math.abs(b.x - b.home.x) + Math.abs(b.y - b.home.y) > 40;
  }
  /** The bell that calls something home hangs above it. It takes a jump, so nobody rings it by walking past. */
  private rung(home: Spot) {
    return this.everyone.some((w) => w.mode === "free" && near(w, { x: home.x, y: home.y - BELL_UP }, 11, 10));
  }
  /** Has this beetle ended up on another floor? */
  strayed(b: Beetle) {
    return !b.fly && Math.abs(b.y - b.home.y) > 24;
  }

  private onIce(o: Spot, half: number) {
    return this.any(o.x - half, o.y + half, o.x + half, o.y + half + 1, ICE);
  }
  /** Which way a belt under these feet is moving, or 0. */
  private belt(x: number, feet: number, half: number) {
    const way = this.any(x - half, feet, x + half, feet + 1, BELT_R) ? 1 : this.any(x - half, feet, x + half, feet + 1, BELT_L) ? -1 : 0;
    return this.beltsTurned ? -way : way;
  }
  get beltsTurned() {
    return !!this.room.beltBy && this.powered(this.room.beltBy);
  }
  blows(v: Wind) {
    return (!v.by || this.powered(v.by)) && (!v.stop || !this.powered(v.stop));
  }
  private windAt(o: Spot) {
    return this.winds.reduce((n, v) => n + (o.x > v.x0 && o.x < v.x1 && o.y > v.y0 && o.y < v.y1 && this.blows(v) ? v.push : 0), 0);
  }
  private setTile(t: Spot, kind: number) {
    const cx = Math.floor(t.x / CELL) - 1;
    const cy = Math.floor(t.y / CELL) - 1;
    for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) this.cells[(cy + j) * COLS + cx + i] = kind;
  }
  /** Is anything in the way of a tile coming back? */
  private filled(t: Spot) {
    return [...this.everyone, ...this.boulders, ...this.beetles].some((o) => near(t, o, 8 + ROCK));
  }

  private updateCookies() {
    for (const c of this.cookies) {
      c.left = Math.max(0, c.left - STEP);
      if (c.state === "whole") {
        const on = (o: Spot, half: number) => Math.abs(o.x - c.x) < 8 + half && Math.abs(o.y + half - (c.y - 8)) < 1;
        if (!this.everyone.some((w) => w.grounded && on(w, HALF)) && !this.boulders.some((b) => !b.held && !b.vy && on(b, ROCK))) continue;
        Object.assign(c, { state: "cracking", left: CRUMBLE });
        this.say("crack", c);
      } else if (c.left > 0) continue;
      else if (c.state === "cracking") {
        Object.assign(c, { state: "gone", left: REGROW });
        this.setTile(c, AIR);
        this.say("crumble", c);
      } else if (!this.filled(c)) {
        c.state = "whole";
        this.setTile(c, COOKIE);
      }
    }
  }
  private updateMoss() {
    for (let n = this.mossy.length - 1; n >= 0; n--) {
      const m = this.mossy[n];
      if ((m.left -= STEP) > 0) continue;
      const at = { x: (m.i % COLS) * CELL + 4, y: Math.floor(m.i / COLS) * CELL + 4 };
      if (this.cells[m.i] === AIR && this.taken(at)) continue;
      this.mossy.splice(n, 1);
      if (this.cells[m.i] !== AIR) continue;
      this.cells[m.i] = MOSS;
      this.say("regrow", at);
    }
  }
  /** Is anybody in this cell? */
  private taken(at: Spot) {
    return this.everyone.some((w) => near(w, at, HALF + 4)) || this.boulders.some((b) => near(b, at, ROCK + 4)) || this.beetles.some((b) => near(b, at, ROCK + 4));
  }

  /** Sand falls and piles up. Spring water falls and runs along to the nearest drop. */
  private pour() {
    for (const s of this.springs) {
      const i = Math.floor(s.y / CELL) * COLS + Math.floor(s.x / CELL);
      if (this.ticks % 2 && this.cells[i] === AIR) this.cells[i] = STREAM;
    }
    const { cells } = this;
    const even = this.ticks % 2 ? 1 : -1;
    let water = 0;
    let lowest = -1;
    for (let cy = ROWS - 2; cy >= 0; cy--) for (let k = 0; k < COLS; k++) {
      const cx = even > 0 ? k : COLS - 1 - k;
      const i = cy * COLS + cx;
      const kind = cells[i];
      if (kind !== SAND && kind !== STREAM) continue;
      if (kind === STREAM && ++water === 1) lowest = i;
      const room = (x: number, y: number) => {
        const c = this.cell(x, y);
        return (c === AIR || (kind === SAND && (c === STREAM || c === WATER))) && (kind === STREAM || !this.taken({ x: x * CELL + 4, y: y * CELL + 4 }));
      };
      const move = (x: number, y: number) => {
        const j = y * COLS + x;
        cells[i] = cells[j] === STREAM ? STREAM : AIR;
        cells[j] = kind;
      };
      if (room(cx, cy + 1)) move(cx, cy + 1);
      else if (room(cx + even, cy) && room(cx + even, cy + 1)) move(cx + even, cy + 1);
      else if (room(cx - even, cy) && room(cx - even, cy + 1)) move(cx - even, cy + 1);
      else if (kind === STREAM) {
        const drop = (d: number) => {
          for (let n = 1; n < 40; n++) {
            if (!room(cx + d * n, cy)) return 99;
            if (room(cx + d * n, cy + 1)) return n;
          }
          return 99;
        };
        const [l, r] = [drop(-1), drop(1)];
        if (Math.min(l, r) < 99) move(cx + (r < l ? 1 : -1), cy);
        else if (this.cell(cx, cy - 1) === STREAM) {
          // Pushed from above, it spreads out.
          if (room(cx + even, cy)) move(cx + even, cy);
          else if (room(cx - even, cy)) move(cx - even, cy);
        }
      }
    }
    // The oldest water, at the bottom, soaks away.
    if (water > POND && cells[lowest] === STREAM) cells[lowest] = AIR;
  }
  /** How many cells of this kind are in the tile around a spot. */
  private count(at: Spot, kind: number, reach = 12) {
    let n = 0;
    for (let y = at.y - reach + 4; y < at.y + reach; y += CELL) for (let x = at.x - reach + 4; x < at.x + reach; x += CELL) if (this.cell(Math.floor(x / CELL), Math.floor(y / CELL)) === kind) n++;
    return n;
  }

  private updateBeans() {
    for (const b of this.beans) {
      if (!b.awake && this.count({ x: b.x, y: b.y - 8 }, STREAM) >= 2) {
        b.awake = true;
        this.say("bean", b);
      }
      if (!b.awake || b.grown >= b.tall) continue;
      // It pushes up through dirt, but not through stone.
      const top = b.y - b.grown;
      this.clear(b.x - 8, top - 10, b.x + 8, top, ...DIGGABLE);
      if (this.any(b.x - 2, top - 4, b.x + 2, top - 2)) b.tall = b.grown;
      else b.grown = Math.min(b.tall, b.grown + 58 * STEP);
    }
  }
  private onVine(w: Worm) {
    return this.beans.some((b) => b.grown > 8 && Math.abs(w.x - b.x) < 10 && w.y < b.y + 2 && w.y > b.y - b.grown);
  }

  /** Follow each beam through the air, off the mirrors and into any eye. */
  private shine() {
    for (const s of this.switches) if (s.by === "light") s.left = 0;
    this.rays = [];
    for (const { at, dir } of this.room.beams!) {
      let [dx, dy] = dir;
      let from: Spot = { x: at[0] * TILE + 8, y: at[1] * TILE + 8 };
      const p = { ...from };
      for (let n = 0; n < 260; n++) {
        const [x, y] = [p.x + dx * 4, p.y + dy * 4];
        // Half a gap is enough to shine through.
        const shut = [-1, 1].every((k) => solid(this.cell(Math.floor((x + (dx ? 0 : k)) / CELL), Math.floor((y + (dy ? 0 : k)) / CELL))));
        if (shut || y < 0 || this.boulders.some((b) => !b.held && near(b, { x, y }, ROCK))) break;
        p.x += dx * CELL;
        p.y += dy * CELL;
        const eye = this.switches.find((s) => s.by === "light" && s.x === p.x && s.y === p.y);
        if (eye) {
          eye.left = 1;
          break;
        }
        const mirror = this.mirrors.find((m) => m.x === p.x && m.y === p.y);
        if (!mirror) continue;
        this.rays.push([from, { ...p }]);
        from = { ...p };
        [dx, dy] = mirror.slash ? [-dy, -dx] : [dy, dx];
      }
      this.rays.push([from, { ...p }]);
    }
  }

  private sniff() {
    const w = this.worms[0];
    const far = w ? Math.min(...this.keys.filter((k) => !k.holder && !k.used).map((k) => Math.hypot(k.x - w.x, k.y - w.y))) : Infinity;
    const was = this.warmth;
    this.warmth = Math.max(0, 1 - far / 170);
    if (was < 0.75 && this.warmth >= 0.75) this.say("sniff", w);
  }

  private flip(at: Spot) {
    this.flipped = !this.flipped;
    this.did.add("flip");
    this.tried.add("flip");
    this.say("flip", at);
  }
  private updateFlips() {
    for (const f of this.flips) {
      const want = f.first !== this.flipped;
      if (want === f.solid || (want && this.filled(f))) continue;
      f.solid = want;
      this.setTile(f, want ? FLIP : AIR);
    }
  }

  /** In one magic hole and out of the other. */
  private warp(o: Spot & { hole: boolean }, low: number) {
    const pair = this.holes.find((h) => h.some((p) => near(o, p, 9, 11)));
    if (!pair) o.hole = false;
    if (!pair || o.hole) return false;
    const [a, b] = near(o, pair[0], 9, 11) ? pair : [pair[1], pair[0]];
    this.say("warp", a);
    this.say("warp", b);
    o.x = b.x;
    o.y = b.y + low;
    return (o.hole = true);
  }

  /** The bells show the tune again whenever nobody has tried for a while. */
  private playTune() {
    const notes = this.room.song?.notes;
    for (const b of this.bells) b.glow = Math.max(0, b.glow - STEP);
    if (!notes || this.sung) return;
    const was = this.quiet;
    this.quiet += STEP;
    const START = this.progress ? 20 : 6;
    for (let i = 0; i < notes.length; i++) {
      const at = START + i * 0.6;
      if (was < at && this.quiet >= at) this.ding(this.bells.find((b) => b.note === notes[i])!);
    }
    if (this.quiet > START + notes.length * 0.6 + 1) this.quiet = 0;
  }
  private ding(b: Bell) {
    b.glow = 0.5;
    this.say(`note${b.note}` as Noise, b);
  }
  private ring(b: Bell) {
    const notes = this.room.song?.notes ?? "";
    this.ding(b);
    this.quiet = 0;
    this.did.add("ring");
    if (this.sung) return;
    if (notes[this.progress] === b.note) this.progress++;
    else if (notes[this.progress - 1] !== b.note) {
      // Ringing the same bell twice in one jump is no mistake.
      this.progress = notes[0] === b.note ? 1 : 0;
      this.say("nope", b);
    }
    if (this.progress < notes.length) return;
    this.sung = true;
    this.say("tune", b);
  }

  private updateSwitches() {
    for (const s of this.switches) {
      const was = s.on;
      const press = (p: Spot, half: number) => Math.abs(p.x - s.x) < 13 && Math.abs(p.y + half - (s.y + 8)) < 3;
      const free = this.everyone.filter((w) => w.mode === "free");
      const time = this.room.timed?.[s.color];
      if (s.by === "water") s.on ||= this.count(s, STREAM) >= 2;
      else if (s.by === "light") s.on = s.left > 0;
      else if (s.lever) {
        if (free.some((w) => near(w, s, 13))) {
          s.on = true;
          s.left = time ?? 0;
        } else if (time && s.on) {
          const before = s.left;
          s.left -= STEP;
          if (s.left <= 0) s.on = false;
          else if (Math.ceil(s.left) < Math.ceil(before)) this.say("tick", s);
        }
      }
      else if (s.ceiling) s.on = this.boulders.some((b) => b.floaty && Math.abs(b.x - s.x) < 13 && Math.abs(b.y - ROCK - (s.y - 8)) < 3);
      else s.on = this.count({ x: s.x, y: s.y + 4 }, SAND, 8) >= 2 || free.some((w) => press(w, HALF)) || [...this.boulders.filter((b) => !b.held), ...this.beetles].some((b) => press(b, ROCK));
      if (s.on) this.tried.add(s.color);
      if (s.on !== was) this.say(s.lever || s.by ? "lever" : "click", s);
    }
  }

  private updateDoors() {
    for (const d of this.doors) {
      if (d.mark === "H" && !d.unlocked) {
        const key = this.keys.find((k) => k.holder && d.tiles.some((t) => near(k.holder!, t, 24, 18)));
        if (key) {
          key.used = true;
          key.holder = null;
          d.unlocked = this.keys.filter((k) => k.used).length >= (this.room.locks ?? 1);
          if (!d.unlocked) this.say("click", d.tiles[0]);
        }
      }
      const want = d.mark === "H" ? d.unlocked : d.needs.every((p) => this.powered(p));
      if (want === d.open) continue;
      // Never close on top of somebody.
      const inside = [...this.everyone, ...this.boulders, ...this.beetles].some((o) => d.tiles.some((t) => near(o, t, 8 + ROCK)));
      if (!want && inside) continue;
      d.open = want;
      for (const t of d.tiles) this.setTile(t, want ? AIR : DOOR);
      this.say("door", d.tiles[0]);
    }
  }

  // ---- Worms --------------------------------------------------------------------------

  private setMode(w: Worm, mode: Mode) {
    w.mode = mode;
    w.time = 0;
    w.vx = w.vy = 0;
    w.grip = w.grounded = w.flying = w.coil = w.flung = false;
    w.dash = w.digging = w.boost = 0;
    w.rope = null;
    w.from = { x: w.x, y: w.y };
  }

  private stepWorm(w: Worm, h: Hold) {
    w.time += STEP;
    for (const k of ["digging", "coyote", "early", "popping", "noGrip", "rest", "swing", "zoom", "boost", "dash", "bump"] as const) w[k] = Math.max(0, w[k] - STEP);
    if (w.mode === "free") this.stepFree(w, h);
    else if (w.mode === "rope") this.stepRope(w, h);
    else if (w.mode === "carried") {
      // A ladybird lifts the worm back to where it last stood safely.
      const k = Math.min(1, w.time / 1.1);
      const s = k * k * (3 - 2 * k);
      w.x = w.from.x + (w.safe.x - w.from.x) * s;
      w.y = w.from.y + (w.safe.y - w.from.y) * s - Math.sin(k * Math.PI) * 34;
      if (k === 1) {
        this.setMode(w, "free");
        this.say("saved", w);
      }
    } else if (w.mode === "load") {
      w.x = w.cannon!.x;
      w.y = w.cannon!.y;
      if (w.time > 0.6) {
        const { vx, vy } = w.cannon!;
        this.setMode(w, "shot");
        Object.assign(w, { vx, vy, rest: 1.2, facing: vx < 0 ? -1 : 1 });
        this.say("fire", w);
      }
    } else if (w.mode === "shot") {
      const { vx } = w;
      w.vy = Math.min(FALL, w.vy + this.g * STEP);
      this.moveX(w, vx * STEP);
      const { vy } = w;
      this.moveY(w, vy * STEP, false);
      if (!w.vx || (vy && !w.vy)) this.setMode(w, "free");
    }
    this.trail(w);
    this.touch(w, h);
    w.before = { ...h };
  }

  private stepFree(w: Worm, h: Hold) {
    const b = w.before;
    const pressed = { jump: h.jump && !b.jump, use: h.use && !b.use, up: h.y < 0 && b.y >= 0 };
    // With two directions held, the newest one leads.
    if (h.x && h.x !== b.x) w.axis = "x";
    if (h.y && h.y !== b.y) w.axis = "y";
    if (!h.x) w.axis = "y";
    if (!h.y) w.axis = "x";
    if (h.x) w.facing = h.x > 0 ? 1 : -1;
    const fast = (w.zoom > 0 ? 1.7 : 1) * (wearing(w, "rainbow") ? 1.55 : wearing(w, "bunny") ? 1.3 : 1);
    const dig = fast * (w.hat === "miner" ? 2.2 : wearing(w, "viking") ? 1.6 : 1);
    const icy = this.onIce(w, HALF);

    const firm = this.stopped(w, w.x, w.y + 0.5);
    w.grounded = w.vy >= 0 && (firm || (h.y <= 0 && this.under(w.x, w.y + HALF, 0.5) !== null));
    const wind = this.windAt(w);
    if (w.grounded) {
      w.slip = firm ? this.belt(w.x, w.y + HALF, HALF) * BELT : 0;
      w.coyote = 0.1;
      w.fuel = FUEL;
      w.flung = false;
      w.spare = true;
      w.skips = 0;
      if (firm && !wind && !this.any(w.x - 10, w.y, w.x + 10, w.y + 20, WATER, DOOR, COOKIE, FLIP, BELT_L, BELT_R)) w.safe = { x: w.x, y: w.y };
    }
    if (w.grounded) w.lastRing = null;
    if ((pressed.use && w.tunnel < 0) || (h.use && w.tool === "rope" && !w.grounded && this.ringFor(w))) this.use(w, h);
    if (w.mode !== "free") return;

    if (w.dash > 0) {
      this.smash(w);
      this.moveX(w, w.dashX * 370 * STEP);
      this.moveY(w, w.dashY * 370 * STEP, true);
      this.smash(w);
      w.vx = w.dashX * RUN;
      w.vy = w.dashY * 90;
      return;
    }

    const axes: ("x" | "y")[] = w.axis === "x" ? ["x", "y"] : ["y", "x"];
    const digs = () => axes.some((a) => (a === "x" ? h.x && this.digSideways(w, h.x, dig) : h.y && !(h.y > 0 && (w.holding || w.swing)) && this.digUpDown(w, h.y, dig)));
    const jet = this.vents.some((v) => v.on && Math.abs(w.x - v.x) < 14 && w.y < v.y + 8 && w.y > v.y - v.tall);
    w.wet = w.snorkel && this.any(w.x - 1, w.y - 1, w.x + 1, w.y + 1, WATER);
    if (w.wet) {
      w.grip = w.coil = w.flying = w.flung = false;
      w.fuel = FUEL;
      w.spare = true;
      if (digs()) return;
      // At the top, float; up hops out and jump leaps.
      const top = !this.any(w.x - 1, w.y - 9, w.x + 1, w.y - 7, WATER);
      if (top && (pressed.jump || h.y < 0)) {
        w.vy = pressed.jump ? -JUMP : -180;
        w.flung = true;
        this.say(pressed.jump ? "jump" : "skip", w);
      } else {
        if (pressed.jump) w.vy = -210;
        const drift = top ? 0 : -14;
        w.vy = toward(w.vy, jet ? -170 : h.y ? h.y * SWIM * fast : drift, 560 * STEP);
      }
      w.vx = toward(w.vx, h.x * SWIM * fast, 560 * STEP);
      if (h.x || h.y) this.did.add("swim");
      this.moveX(w, w.vx * STEP);
      // Swimming into the bank is enough to climb out.
      if (top && h.x && !w.vx) w.vy = -180;
      this.moveY(w, w.vy * STEP, true);
      return;
    }

    const side = this.wallBeside(w);
    if (pressed.jump || (pressed.up && w.grounded && !side)) w.early = 0.13;
    const coiled = w.coil;
    w.coil = firm && w.grounded && h.y > 0 && !h.x && !w.digging && !this.any(w.x - HALF, w.y + HALF, w.x + HALF, w.y + HALF + 2, ...DIGGABLE);

    if (pressed.jump && wearing(w, "star") && w.tool !== "rocket" && w.spare && !w.coyote && !w.grip && !w.grounded) {
      w.spare = false;
      w.early = 0;
      w.vy = -JUMP * 0.92;
      this.say("bounce", w);
    }
    if (w.early > 0 && (w.coyote > 0 || w.grip)) {
      // Falling in water a few times makes jumps quietly easier.
      w.vy = -(coiled ? 385 : JUMP * (wearing(w, "party") ? 1.2 : 1) * (1 + Math.min(4, w.misses) * 0.03));
      w.flung = coiled;
      w.early = w.coyote = 0;
      w.grip = w.grounded = w.coil = false;
      w.noGrip = 0.22;
      this.did.add("jump");
      this.say(coiled ? "bounce" : "jump", w);
    }

    w.flying = false;
    if (digs()) return;

    if (side && h.y && !w.noGrip && !(h.y > 0 && w.grounded)) w.grip = true;
    if (w.grip && !side) {
      w.grip = false;
      if (h.y < 0) {
        // Climbed out of the top: hop clear, so nobody drops straight back in.
        w.vy = -185;
        w.popping = 0.32;
        this.say("pop", w);
      }
    }
    if (w.grip && w.grounded && h.y >= 0) w.grip = false;
    if (w.grip) {
      w.popDir = side === 2 ? w.facing : side;
      const y = w.y;
      w.vy = 0;
      this.moveY(w, h.y * CLIMB * (w.digging ? dig : fast) * STEP, false);
      this.moveX(w, h.x * RUN * 0.6 * STEP);
      w.vx = 0;
      w.climbed += Math.max(0, y - w.y);
      if (w.climbed > 24) this.did.add("climb");
    } else if (h.y < 0 && w.vy >= 0 && this.any(w.x - 5, w.y - HALF - 13, w.x + 5, w.y - HALF, ...DIGGABLE)) {
      // Stretch up to a low dirt roof, ready to dig into it.
      w.vy = 0;
      this.moveY(w, -CLIMB * STEP, false);
      this.moveX(w, h.x * RUN * STEP);
    } else {
      let want = h.x * RUN * fast;
      if (w.popping > 0 && !h.x) want = w.popDir * 78;
      if (w.boost > 0 && h.x !== -w.boostDir) want = w.boostDir * 290;
      if (w.coil) want = 0;
      if (!w.grounded && wearing(w, "frog")) want *= 1.35;
      // Belts carry on into a jump the same way, and wind is stronger off the ground.
      if (w.grounded || h.x * w.slip > 0) want += w.slip;
      want += wind * (w.grounded ? 0.6 : 1);
      w.vx = toward(w.vx, want, (!w.grounded ? 760 : icy ? (h.x ? 380 : 130) : 1100) * fast * STEP);
      if (jet) {
        w.vy = Math.max(-170, w.vy - 2200 * STEP);
        w.flung = true;
        w.fuel = FUEL;
      } else if ((w.tool === "rocket" || (wearing(w, "propeller") && w.fuel > FUEL - 0.7)) && h.jump && !w.grounded && w.vy > -90 && w.fuel > 0) {
        w.flying = true;
        w.fuel -= STEP;
        w.vy = Math.max(-135, w.vy - 1500 * STEP);
        if (w.tool && w.fuel < FUEL - 0.4) this.did.add("fly");
      } else {
        // Letting go early makes a smaller jump.
        const heavy = w.vy < 0 && !h.jump && h.y >= 0 && !w.popping && !w.flung ? 2.2 : 1;
        const most = wearing(w, "wizard") && h.jump ? 58 : FALL;
        w.vy = Math.min(most, w.vy + this.g * heavy * STEP);
      }
      const x = w.x;
      this.moveX(w, w.vx * STEP);
      if (Math.abs(w.x - x) > 0.3 && Math.abs(w.x - this.room.at.W[0].x) > 60) this.did.add("move");
      this.moveY(w, w.vy * STEP, h.y > 0);
    }
  }

  private stepRope(w: Worm, h: Hold) {
    const r = w.rope!;
    const b = w.before;
    if (h.x) w.facing = h.x > 0 ? 1 : -1;
    r.long = toward(r.long, 42, 60 * STEP);
    r.spin += (-(this.g * 0.8 / r.long) * Math.sin(r.angle) + h.x * 9) * STEP;
    r.spin *= 1 - 0.25 * STEP;
    r.spin = Math.max(-7, Math.min(7, r.spin));
    const angle = r.angle + r.spin * STEP;
    const x = r.x + Math.sin(angle) * r.long;
    const y = r.y + Math.cos(angle) * r.long;
    if (this.stopped(w, x, y) || Math.abs(angle) > 1.7) r.spin *= -0.4;
    else {
      r.angle = angle;
      w.x = x;
      w.y = y;
    }
    if ((h.jump && !b.jump) || (h.use && !b.use)) {
      const vx = Math.cos(r.angle) * r.spin * r.long;
      const vy = -Math.sin(r.angle) * r.spin * r.long;
      this.setMode(w, "free");
      w.vx = vx * 1.1;
      w.vy = Math.min(-150, vy - 130);
      w.flung = true;
      this.say("jump", w);
    }
  }

  /** Dirt, roots or honey close enough to hold: -1 left, 1 right, 2 both, 0 none. */
  private wallBeside(w: Worm) {
    if (this.onVine(w)) return 2;
    const l = this.any(w.x - HALF - REACH, w.y - HALF, w.x - HALF, w.y + 5, ...DIGGABLE, ROOT, HONEY);
    const r = this.any(w.x + HALF, w.y - HALF, w.x + HALF + REACH, w.y + 5, ...DIGGABLE, ROOT, HONEY);
    return l && r ? 2 : l ? -1 : r ? 1 : 0;
  }
  /** The top of the plank just under these feet, if there is one within reach. */
  private under(x: number, feet: number, reach: number): number | null {
    let best: number | null = null;
    for (const p of this.planks) {
      if (Math.abs(p.x - x) >= p.half + 3 || p.y < feet - 1.5 || p.y > feet + reach) continue;
      if (best === null || p.y < best) best = p.y;
    }
    return best;
  }

  private moveX(w: Worm, d: number) {
    if (!d) return;
    const rock = this.rockAt(w, w.x + d, w.y);
    if (rock && !this.blocked(w.x + d, w.y)) {
      // Lean on a boulder and it rolls, slowly.
      const push = d * (wearing(w, "pirate") ? 1 : 0.55);
      const x = rock.x + push;
      const clear = !this.any(x - ROCK, rock.y - ROCK, x + ROCK, rock.y + ROCK) && !this.boulders.some((o) => o !== rock && !o.held && near(o, { x, y: rock.y }, ROCK * 2 - 0.01));
      if (w.grounded && clear) {
        rock.x = x;
        rock.roll += push / ROCK;
        w.x += push;
        if (this.onIce(rock, ROCK)) {
          rock.vx = Math.sign(d) * SLIDE;
          this.say("slide", rock);
        }
      }
      w.vx = Math.sign(w.vx) * Math.min(60, Math.abs(w.vx));
    } else if (!this.stopped(w, w.x + d, w.y)) w.x += d;
    else if (this.canStepUp(w, d)) {
      w.y = Math.floor((w.y + HALF - 0.01) / CELL) * CELL - HALF;
      w.x += d;
    } else w.vx = 0;
  }
  private canStepUp(w: Worm, d: number) {
    const y = Math.floor((w.y + HALF - 0.01) / CELL) * CELL - HALF;
    return (w.grounded || w.popping > 0) && !this.stopped(w, w.x, y) && !this.stopped(w, w.x + d, y);
  }
  private moveY(w: Worm, d: number, dropping: boolean) {
    if (!d) return;
    const fall = w.vy;
    const land = () => {
      w.vy = 0;
      if (fall > 120) this.say("land", w);
    };
    if (d > 0 && !w.grip && !dropping) {
      const top = this.under(w.x, w.y + HALF, d);
      if (top !== null && !this.stopped(w, w.x, top - HALF)) {
        w.y = top - HALF;
        return land();
      }
    }
    if (!this.stopped(w, w.x, w.y + d)) {
      w.y += d;
      return;
    }
    if (this.blocked(w.x, w.y + d)) {
      w.y = d > 0 ? Math.floor((w.y + d + HALF) / CELL) * CELL - HALF : Math.ceil((w.y + d - HALF) / CELL) * CELL + HALF;
    } else if (d > 0) w.y = Math.max(w.y, this.rockAt(w, w.x, w.y + d)!.y - ROCK - HALF);
    land();
  }

  private digSideways(w: Worm, dir: number, fast: number) {
    // Leave a rising jump alone, so worms can hop on top of things.
    if (w.vy < -40 || !this.blocked(w.x + dir * 1.5, w.y) || this.canStepUp(w, dir * 1.5)) return false;
    return this.bite(w, dir, 0, fast);
  }
  private digUpDown(w: Worm, dir: number, fast: number) {
    if (!this.blocked(w.x, w.y + dir * 1.5) || (dir < 0 && w.vy < -160)) return false;
    return this.bite(w, 0, dir, fast);
  }
  /** Dig a tunnel two cells wide. Lines the worm up with the cells first. */
  private bite(w: Worm, dx: number, dy: number, fast: number) {
    const soft = (c: number) => digs(c) || !solid(c);
    const across = dx ? w.y : w.x;
    const mid = Math.round(across / CELL) * CELL;
    const front = Math.floor(((dx ? w.x : w.y) + (dx + dy) * (HALF + 1.5)) / CELL);
    const lane = [mid, across > mid ? mid + CELL : mid - CELL].find((l) =>
      [l / CELL - 1, l / CELL].every((c) => soft(dx ? this.cell(front, c) : this.cell(c, front))) && !this.rockAt(w, dx ? w.x : l, dx ? l : w.y));
    if (lane === undefined) return false;

    const off = lane - across;
    if (Math.abs(off) > 2.01) {
      const slide = Math.sign(off) * Math.min(Math.abs(off) - 2, 110 * STEP);
      const x = w.x + (dx ? 0 : slide);
      const y = w.y + (dx ? slide : 0);
      if (this.any(x - HALF, y - HALF, x + HALF, y + HALF, STONE, ROOT, CRYSTAL, DOOR, ICE, BELT_L, BELT_R, COOKIE, HONEY, FLIP, CRACKED, CLAY) || this.rockAt(w, x, y)) return false;
      this.clear(x - HALF, y - HALF, x + HALF, y + HALF, ...DIGGABLE);
      w.x = x;
      w.y = y;
      // Lined up with an open hole overhead: carry on up into it.
      if (dy < 0 && !this.blocked(w.x, w.y - 2)) {
        w.vy = -200;
        w.popping = 0.2;
        return true;
      }
    } else {
      for (const c of [lane / CELL - 1, lane / CELL]) {
        if (dx) this.clear(front * CELL, c * CELL, (front + 1) * CELL, (c + 1) * CELL, ...DIGGABLE);
        else this.clear(c * CELL, front * CELL, (c + 1) * CELL, (front + 1) * CELL, ...DIGGABLE);
      }
      const x = w.x + dx * DIG * fast * STEP;
      const y = w.y + dy * DIG * fast * STEP;
      if (this.stopped(w, x, y)) return false;
      if (dy < 0) w.climbed += DIG * STEP;
      w.x = x;
      w.y = y;
    }
    w.vx = w.vy = 0;
    w.digging = 0.14;
    w.digX = dx;
    w.digY = dy;
    w.coil = false;
    if (dy) w.grip = !!this.wallBeside(w);
    if (dy > 0) this.did.add("dig");
    if (w.climbed > 24) this.did.add("climb");
    return true;
  }
  private clear(x0: number, y0: number, x1: number, y1: number, ...kinds: number[]) {
    let n = 0;
    for (let cy = Math.max(0, Math.floor(y0 / CELL)); cy <= Math.floor((y1 - 0.001) / CELL); cy++) {
      for (let cx = Math.floor(x0 / CELL); cx <= Math.floor((x1 - 0.001) / CELL); cx++) {
        const kind = this.cell(cx, cy);
        if (cy >= ROWS || !kinds.includes(kind)) continue;
        this.cells[cy * COLS + cx] = AIR;
        if (kind === MOSS) this.mossy.push({ i: cy * COLS + cx, left: MOSS_BACK });
        this.happenings.push({ type: "clear", kind, x: cx * CELL + 4, y: cy * CELL + 4 });
        n++;
      }
    }
    return n;
  }
  /** A dash shatters every crystal joined to the one it hits. */
  private smash(w: Worm) {
    const hit: [number, number][] = [];
    for (let cy = Math.floor((w.y - 9) / CELL); cy <= Math.floor((w.y + 9) / CELL); cy++) {
      for (let cx = Math.floor((w.x - 9) / CELL); cx <= Math.floor((w.x + 9) / CELL); cx++) if (this.cell(cx, cy) === CRYSTAL) hit.push([cx, cy]);
    }
    if (hit.length) this.did.add("dash");
    for (let c = hit.pop(); c; c = hit.pop()) {
      const [cx, cy] = c;
      if (this.cell(cx, cy) !== CRYSTAL) continue;
      this.clear(cx * CELL, cy * CELL, (cx + 1) * CELL, (cy + 1) * CELL, CRYSTAL);
      hit.push([cx + 1, cy], [cx - 1, cy], [cx, cy + 1], [cx, cy - 1]);
    }
  }

  private use(w: Worm, h: Hold) {
    w.swing = 0.25;
    if (w.holding) return this.toss(w, h);
    const mirror = this.mirrors.find((m) => near(w, m, 18, 20));
    if (mirror) {
      mirror.slash = !mirror.slash;
      this.did.add("turn");
      this.tried.add("turn");
      return this.say("turn", mirror);
    }
    const pumpkin = this.boulders.filter((b) => b.light && !b.held && !b.fuse && near(b, w, 24, 22)).sort((p, q) => Math.hypot(p.x - w.x, p.y - w.y) - Math.hypot(q.x - w.x, q.y - w.y))[0];
    if (pumpkin) {
      pumpkin.held = w;
      w.holding = pumpkin;
      this.did.add("carry");
      return this.say("lift", pumpkin);
    }
    if (w.tool === "axe") {
      const tree = this.trees.find((t) => !t.fell && near(w, t, 24, 20));
      const x = w.x + (h.y && !h.x ? 0 : w.facing * 14);
      const y = w.y + (h.x ? 0 : h.y * 14);
      const cut = this.clear(x - 15, y - 15, x + 15, y + 15, ROOT);
      if (cut) this.did.add("chop");
      if (tree && !cut) {
        this.did.add("chop");
        if (++tree.chops >= 3) {
          tree.fell = w.facing;
          this.say("timber", tree);
        } else this.say("thump", tree);
      } else this.say(cut ? "thump" : "swing", w);
    } else if (w.tool === "rope") {
      const ring = this.ringFor(w);
      if (!ring) return this.say("nope", w);
      const speed = w.vx;
      this.setMode(w, "rope");
      const long = Math.hypot(ring.x - w.x, ring.y - w.y);
      const angle = Math.atan2(w.x - ring.x, w.y - ring.y);
      w.rope = { x: ring.x, y: ring.y, long, angle, spin: (speed * Math.cos(angle)) / long };
      w.lastRing = ring;
      this.did.add("swing");
      this.say("hook", ring);
    } else if (w.tool === "rocket" && w.rest <= 0) {
      w.dashX = h.x || (h.y ? 0 : w.facing);
      w.dashY = h.y;
      w.dash = 0.24;
      w.rest = 0.5;
      w.grip = false;
      this.say("dash", w);
    } else this.say("nope", w);
  }

  /** Throw the pumpkin ahead, high with up held, or set it down with down held. */
  private toss(w: Worm, h: Hold) {
    const b = w.holding!;
    const spot = [[0, -13], [-2, -13], [2, -13], [0, -1], [-2, -1], [2, -1]].map(([dx, dy]) => ({ x: w.x + dx, y: w.y + dy })).find((s) =>
      !this.any(s.x - ROCK, s.y - ROCK, s.x + ROCK, s.y + ROCK) && !this.boulders.some((o) => o !== b && !o.held && near(o, s, ROCK * 2 - 0.01)));
    if (!spot) return this.say("nope", w);
    const [vx, vy] = h.y > 0 ? [60, -40] : h.y < 0 ? [45, -380] : [165, -260];
    const arm = w.hat === "beret" ? 1.3 : 1;
    Object.assign(b, spot, { held: null, vx: w.facing * vx * arm, vy: vy * arm, fuse: b.boom ? FUSE : 0 });
    w.holding = null;
    this.say("toss", b);
  }

  /** The best ring to throw a rope to. Ones ahead come first, so swinging along a row just works. */
  private ringFor(w: Worm): Spot | undefined {
    const cost = (r: Spot) => Math.hypot(r.x - w.x, r.y - w.y) + ((r.x - w.x) * w.facing < -8 ? 80 : 0);
    return (this.room.at.r ?? [])
      .filter((r) => r !== w.lastRing && r.y < w.y - 6 && Math.hypot(r.x - w.x, r.y - w.y) < 104)
      .sort((p, q) => cost(p) - cost(q))[0];
  }

  /** The body follows the head like a string of beads. */
  private trail(w: Worm) {
    let ahead: Spot = w;
    const onPlank = w.grounded && !this.blocked(w.x, w.y + 0.5);
    for (const s of w.body) {
      const tight = this.any(s.x - 11, s.y - 1, s.x + 11, s.y + 1);
      // On a plank the tail is pulled up level, instead of dangling through it.
      if (onPlank) s.y = toward(s.y, w.y + 2, 170 * STEP);
      else if (!w.grip && !w.digging && !w.wet && !tight && !this.any(s.x - 1, s.y, s.x + 1, s.y + 5)) s.y += 170 * STEP;
      let dx = s.x - ahead.x;
      const dy = s.y - ahead.y;
      const far = Math.hypot(dx, dy);
      const link = w.coil ? 2 : LINK;
      if (far > link) {
        s.x = ahead.x + (dx / far) * link;
        s.y = ahead.y + (dy / far) * link;
      } else if (w.grounded && !w.coil && far < LINK - 0.5) {
        // Bunched up after a landing or a turn: stretch out again.
        dx = (Math.abs(dx) > 0.2 ? Math.sign(dx) : -w.facing) * 60 * STEP;
        if (!this.any(s.x + dx - 3, s.y - 3, s.x + dx + 3, s.y + 3)) s.x += dx;
      }
      ahead = s;
    }
  }

  /** Everything that happens just by being somewhere. */
  private touch(w: Worm, h: Hold) {
    if (wearing(w, "crown")) for (const c of this.crumbs) {
      const far = Math.hypot(c.x - w.x, c.y - w.y);
      if (c.taken || far > 60 || far < 1) continue;
      c.x += ((w.x - c.x) / far) * 170 * STEP;
      c.y += ((w.y - c.y) / far) * 170 * STEP;
    }
    for (const [list, type] of [[this.crumbs, "crumb"], [this.gems, "gem"]] as const) {
      for (const c of list) {
        if (c.taken || Math.hypot(c.x - w.x, c.y - w.y) > 13) continue;
        c.taken = true;
        this.say(type, c);
      }
    }
    for (const k of this.keys) {
      if (k.used) continue;
      if (!k.holder && near(k, w, 13)) {
        k.holder = w;
        this.say("key", k);
      }
      if (k.holder === w) {
        // Several keys follow in a row.
        const n = this.keys.filter((o) => o.holder === w).indexOf(k);
        k.x += (w.x - w.facing * (16 + n * 11) - k.x) * 7 * STEP;
        k.y += (w.y - 20 - k.y) * 7 * STEP;
      }
    }
    if (this.baby && !this.won && near(w, this.baby, 26, 14)) {
      this.won = true;
      this.say("baby", this.baby);
    }
    if (w.mode !== "free") return;

    if (!w.snorkel && !w.grounded && this.any(w.x - 1, w.y - 1, w.x + 1, w.y + 1, WATER)) {
      if (wearing(w, "duck") && w.skips < 12) {
        w.skips++;
        w.vy = -190;
        w.flung = true;
        return this.say("skip", w);
      }
      this.say("splash", w);
      w.misses++;
      return this.setMode(w, "carried");
    }
    for (const s of this.stands) {
      if (!near(w, s, 11, 14)) continue;
      if (s.tool === "lamp" || s.tool === "snorkel" ? w[s.tool] : w.tool === s.tool) continue;
      if (s.tool === "lamp" || s.tool === "snorkel") w[s.tool] = true;
      else w.tool = s.tool;
      this.say("tool", s);
    }
    for (const b of this.berries) {
      if (b.wait || !near(w, b, 13)) continue;
      w.zoom = 6;
      b.wait = 9;
      this.say("zoom", b);
    }
    const fling = (up: number) => {
      w.vy = -up * (wearing(w, "pot") ? 1.2 : 1);
      w.flung = true;
      w.noGrip = 0.2;
      w.fuel = FUEL;
      this.say("bounce", w);
    };
    for (const m of this.room.at.M ?? []) if (w.vy > 30 && near(w, { x: m.x, y: m.y - 5 }, 15, 6)) fling(Math.min(500, Math.max(410, w.vy * 1.6)));
    for (const o of this.everyone) if (o !== w && o.coil && w.vy > 30 && near(w, { x: o.x, y: o.y - 11 }, 12, 6)) fling(430);
    for (const b of this.beetles) {
      if (b.fly) continue;
      if (w.vy > 30 && !w.bump && near(w, { x: b.x, y: b.y - 11 }, 14, 7)) {
        fling(430);
        // Under a low roof this lets the beetle get away before the next bounce.
        w.bump = 0.7;
        b.hide = 0.4;
      } else if (!b.digger && !b.hide && !w.bump && near(w, b, 12, 11)) {
        w.vx = (w.x < b.x ? -1 : 1) * 200;
        w.vy = -170;
        w.flung = true;
        w.grip = false;
        w.noGrip = 0.25;
        w.bump = 0.6;
        this.say("bump", w);
      }
    }
    const bell = this.bells.find((b) => near(w, b, 12, 13)) ?? null;
    if (bell && bell !== w.bell) this.ring(bell);
    w.bell = bell;
    const flipper = (this.room.at.f ?? []).some((f) => near(w, f, 12, 13));
    if (flipper && !w.flipping) this.flip(w);
    w.flipping = flipper;
    if (this.warp(w, 2)) {
      for (const s of w.body) Object.assign(s, { x: w.x, y: w.y });
      for (const k of this.keys) if (k.holder === w) Object.assign(k, { x: w.x, y: w.y - 14 });

      w.grip = false;
    }
    for (const [mark, dir] of [[">", 1], ["<", -1]] as const) {
      for (const z of this.room.at[mark] ?? []) {
        if (!w.grounded || !near(w, z, 9, 12)) continue;
        if (!w.boost) this.say("zoom", z);
        w.boost = 0.6;
        w.boostDir = dir;
      }
    }
    for (const c of this.cannons) {
      if (w.rest > 0 || !near(w, c, 9, 12)) continue;
      this.setMode(w, "load");
      w.cannon = c;
      this.say("load", c);
      return;
    }
    // Only the use button goes in, so worms can walk past a tunnel or stop to look.
    w.tunnel = (this.room.at.p ?? []).findIndex((p, i) => i < this.openTunnels && near(w, p, 16, 14));
    const door = (this.room.at.q ?? []).findIndex((q, i) => this.passages[i] && near(w, q, 14));
    if (door >= 0) w.tunnel = PASSAGE + door;
    if (this.entered < 0 && w.tunnel >= 0 && h.use && !w.before.use) {
      this.entered = w.tunnel;
      this.say("enter", w);
    }
    // Touch a hook to wear its hat, and touch it again to put the hat back.
    const hook = this.hats.find((t) => near(w, t, 12)) ?? null;
    if (hook && hook !== w.hook) {
      w.hat = w.hat === hook.hat ? "" : hook.hat;
      this.say("hat", hook);
    }
    w.hook = hook;
  }
  private say(type: Noise, at: Spot) {
    this.happenings.push({ type, x: at.x, y: at.y });
  }
}

export const insideRoom = (s: Spot) => s.x > HALF - 0.01 && s.x < ROOM_W - HALF + 0.01 && s.y < ROOM_H - HALF + 0.01;
