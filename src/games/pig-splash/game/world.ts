import { LEVEL_H, TILE, bridge, cell, floorRow, isPuddle, isSlope, type Level } from "./level";

/** What a player is holding down this frame. */
export interface PlayerInput {
  x: number;
  jump: boolean;
  action: boolean;
  fun: boolean;
}
export const NO_INPUT: PlayerInput = { x: 0, jump: false, action: false, fun: false };

export type PuddleType = "m" | "r" | "u" | "n";
export type VehicleType = "C" | "H" | "U" | "S" | "V" | "Y" | "Z";
export type FriendType = "p" | "e" | "g" | "q" | "z" | "i" | "j" | "k" | "l";

/** Things that happened, for sound and sparkles. The simulation itself never draws or plays anything. */
export type GameEvent =
  | { type: "splash"; x: number; y: number; size: number; puddle: PuddleType; note: number; player: number; first: boolean }
  | { type: "giantSplash"; x: number; y: number; player: number }
  | { type: "greet" | "heart" | "star" | "welly" | "cheer" | "duckling" | "home" | "boing" | "jump" | "swim" | "land" | "bump" | "pop" | "rescue" | "honk" | "fun" | "enter" | "exit" | "finale" | "friendBubble" | "bridge" | "return"; x: number; y: number; player: number };

export interface Body {
  /** Centre. */
  x: number;
  /** Feet. */
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  grounded: boolean;
  /** Vertical speed of the slope being climbed, so ramps launch things. */
  ramp: number;
}

export interface Player extends Body {
  id: number;
  state: "normal" | "rescue" | "friendBubble" | "ride" | "finale";
  t: number;
  fromX: number;
  fromY: number;
  safeX: number;
  safeY: number;
  facing: 1 | -1;
  coyote: number;
  buffer: number;
  stun: number;
  mud: number;
  rainbow: number;
  bubble: number;
  squash: number;
  run: number;
  idle: number;
  fun: number;
  cooldown: number;
  vehicle: Vehicle | null;
  prev: PlayerInput;
  floating: boolean;
  splashStep: number;
  falls: number;
  fallX: number;
}

export interface Vehicle extends Body {
  type: VehicleType;
  homeX: number;
  homeY: number;
  safeX: number;
  safeY: number;
  facing: 1 | -1;
  riders: Player[];
  done: boolean;
  wheel: number;
  tilt: number;
  squash: number;
  rescue: number;
  fromX: number;
  fromY: number;
  away: number;
  honk: number;
}

export interface Puddle {
  type: PuddleType;
  x0: number;
  x1: number;
  y: number;
  splashed: boolean;
  note: number;
  wobble: number;
}
export interface Pickup {
  type: "h" | "s" | "w";
  x: number;
  y: number;
  taken: boolean;
}
export interface Duckling {
  x: number;
  y: number;
  leader: Player | null;
  home: boolean;
  t: number;
}
export interface Grumpy {
  x: number;
  y: number;
  cheered: boolean;
  bumps: number;
  t: number;
}
/** An animal to say hello to. */
export interface Friend {
  type: FriendType;
  x: number;
  y: number;
  met: boolean;
  t: number;
}
export interface Spot {
  x: number;
  y: number;
  t: number;
}
export interface Prop {
  type: "R" | "f" | "t" | "B" | "F" | "K" | "X" | "T";
  x: number;
  y: number;
  col: number;
}

export interface WorldOptions {
  easy?: boolean;
  autoRun?: boolean;
}

const STEP = 34;
const GRAVITY = 1850;
const JUMP = 890;
const RUN = 340;
const sign = (n: number) => (n > 0 ? 1 : n < 0 ? -1 : 0);
const approach = (v: number, to: number, by: number) => (v < to ? Math.min(to, v + by) : Math.max(to, v - by));

export const VEHICLE_SIZE: Record<VehicleType, [number, number]> = { C: [116, 74], H: [124, 104], U: [100, 84], S: [128, 66], V: [120, 60], Y: [104, 84], Z: [104, 104] };
/** Top speed and jump. Flyers and swimmers rise while jump is held instead. */
const DRIVE: Record<VehicleType, { speed: number; jump: number }> = {
  C: { speed: 610, jump: 800 }, H: { speed: 410, jump: 0 }, U: { speed: 500, jump: 960 }, S: { speed: 470, jump: 0 },
  V: { speed: 660, jump: 840 }, Y: { speed: 540, jump: 960 }, Z: { speed: 440, jump: 1010 },
};
const flies = (t: VehicleType) => t === "H" || t === "S";

export class World {
  rows: string[];
  readonly width: number;
  readonly height = LEVEL_H * TILE;
  players: Player[] = [];
  vehicles: Vehicle[] = [];
  puddles: Puddle[] = [];
  pickups: Pickup[] = [];
  ducklings: Duckling[] = [];
  mummies: Spot[] = [];
  grumpies: Grumpy[] = [];
  mushrooms: Spot[] = [];
  friends: Friend[] = [];
  /** Under the sea everyone swims: hold jump to go up. */
  readonly swim: boolean;
  props: Prop[] = [];
  signs: number[] = [];
  /** Columns filled in to help a stuck player. */
  helperCols = new Set<number>();
  goal: { x: number; y: number };
  start: { x: number; y: number };
  events: GameEvent[] = [];
  hearts = 0;
  wellies = 0;
  readonly totalWellies: number;
  time = 0;
  phase: "play" | "finale" | "done" = "play";
  finaleT = 0;
  private landedCount = 0;
  private trampX: number | null = null;

  constructor(readonly level: Level, readonly opts: WorldOptions = {}) {
    this.rows = level.rows.slice();
    this.swim = level.theme === "sea";
    this.width = this.rows[0].length * TILE;
    let start: { x: number; y: number } | null = null;
    let goal: { x: number; y: number } | null = null;
    let note = 0;
    this.rows.forEach((row, r) => {
      const y = (r + 1) * TILE;
      for (let c = 0; c < row.length; c++) {
        const ch = row[c];
        const x = c * TILE + TILE / 2;
        if (isPuddle(ch)) {
          const type = ch as PuddleType;
          const last = this.puddles.at(-1);
          if (type !== "n" && last && last.type === type && last.y === y && last.x1 === c * TILE) last.x1 += TILE;
          else this.puddles.push({ type, x0: c * TILE, x1: (c + 1) * TILE, y, splashed: false, note: type === "n" ? note++ : 0, wobble: 0 });
        } else if (ch === "h" || ch === "s" || ch === "w") this.pickups.push({ type: ch, x, y: y - TILE / 2, taken: false });
        else if (ch === "D") this.ducklings.push({ x, y, leader: null, home: false, t: c });
        else if (ch === "E") this.mummies.push({ x, y, t: 0 });
        else if (ch === "G") this.grumpies.push({ x, y, cheered: false, bumps: 0, t: 0 });
        else if (ch === "o") this.mushrooms.push({ x, y, t: 0 });
        else if ("pegqzijkl".includes(ch)) this.friends.push({ type: ch as FriendType, x, y, met: false, t: c * 0.7 });
        else if (ch in VEHICLE_SIZE) {
          const [w, h] = VEHICLE_SIZE[ch as VehicleType];
          this.vehicles.push({
            type: ch as VehicleType, x, y, w, h, vx: 0, vy: 0, grounded: true, ramp: 0, homeX: x, homeY: y, safeX: x, safeY: y, facing: 1,
            riders: [], done: false, wheel: 0, tilt: 0, squash: 0, rescue: 0, fromX: x, fromY: y, away: 0, honk: 0,
          });
        } else if (ch === "P") start = { x, y };
        else if (ch === "M") goal = { x, y };
        else if ("RftBFKXT".includes(ch) && ch !== ".") {
          this.props.push({ type: ch as Prop["type"], x, y, col: c });
          if (ch === "X") this.signs.push(x);
          if (ch === "T") this.trampX = x;
        }
      }
    });
    this.start = start ?? { x: 100, y: ((floorRow(this.rows, 1) ?? LEVEL_H - 3)) * TILE };
    this.goal = goal ?? { x: this.width - 300, y: (floorRow(this.rows, Math.floor(this.width / TILE) - 5) ?? LEVEL_H - 3) * TILE };
    this.totalWellies = this.pickups.filter((p) => p.type === "w").length;
    if (opts.easy && !this.swim) this.bridgeSmallGaps();
  }

  get rainbow(): number {
    if (!this.puddles.length) return 1;
    return this.puddles.filter((p) => p.splashed).length / this.puddles.length;
  }

  addPlayer(id: number): Player {
    const near = this.players.find((p) => p.state === "normal");
    const x = near ? near.x - 30 : this.start.x - this.players.length * 44;
    const y = near ? near.y - 90 : this.start.y;
    const p: Player = {
      id, x: Math.max(40, x), y, w: 46, h: 58, vx: 0, vy: 0, grounded: false, ramp: 0, state: "normal", t: 0, fromX: 0, fromY: 0,
      safeX: near ? near.safeX : this.start.x, safeY: near ? near.safeY : this.start.y, facing: 1, coyote: 0, buffer: 0, stun: 0, mud: 0, rainbow: 0, bubble: 0,
      squash: 0, run: 0, idle: 0, fun: 0, cooldown: 0, vehicle: null, prev: NO_INPUT, floating: false, splashStep: 0, falls: 0, fallX: 0,
    };
    this.players.push(p);
    return p;
  }

  removePlayer(id: number) {
    const p = this.players.find((q) => q.id === id);
    if (!p) return;
    if (p.vehicle) p.vehicle.riders = p.vehicle.riders.filter((r) => r !== p);
    this.players = this.players.filter((q) => q !== p);
    for (const d of this.ducklings) if (d.leader === p) d.leader = this.players[0] ?? null;
  }

  private emit(type: Exclude<GameEvent["type"], "splash">, x: number, y: number, player = 0) {
    this.events.push({ type, x, y, player } as GameEvent);
  }

  // ---- ground ---------------------------------------------------------

  private solid(col: number, row: number) {
    return cell(this.rows, col, row) === "#";
  }

  private slopeAt(x: number, feet: number): number | null {
    const col = Math.floor(x / TILE);
    const f = x / TILE - col;
    for (let row = Math.floor((feet - 41) / TILE); row <= Math.floor((feet + 40) / TILE); row++) {
      const c = cell(this.rows, col, row);
      if (!isSlope(c)) continue;
      const top = row * TILE;
      const y = c === "a" ? top + TILE - f * 32 : c === "b" ? top + 32 - f * 32 : c === "c" ? top + f * 32 : top + 32 + f * 32;
      if (Math.abs(y - feet) <= 40) return y;
    }
    return null;
  }

  /** Move a body one step. Returns the piece it landed on, if it landed this step. */
  private move(b: Body, dt: number): { landed: string | null; speed: number; wall: boolean } {
    const prevY = b.y;
    let wall = false;
    b.x += b.vx * dt;
    if (b.x < b.w / 2 || b.x > this.width - b.w / 2) {
      b.x = Math.max(b.w / 2, Math.min(this.width - b.w / 2, b.x));
      b.vx = 0;
    }
    const dir = sign(b.vx);
    if (dir) {
      const col = Math.floor((b.x + (dir * b.w) / 2) / TILE);
      for (let row = Math.floor((b.y - b.h) / TILE); row <= Math.floor((b.y - 1) / TILE); row++) {
        if (this.solid(col, row) && row * TILE < b.y - STEP) {
          b.x = dir > 0 ? col * TILE - b.w / 2 - 0.01 : (col + 1) * TILE + b.w / 2 + 0.01;
          b.vx = 0;
          wall = true;
          break;
        }
      }
    }
    const speed = b.vy;
    const was = b.grounded;
    b.y += b.vy * dt;
    b.grounded = false;
    let landed: string | null = null;
    if (b.vy >= 0) {
      const slope = this.slopeAt(b.x, b.y);
      if (slope !== null && (b.y >= slope || (was && b.y > slope - 24))) {
        b.y = slope;
        landed = "a";
      } else if (slope === null) {
        const c0 = Math.floor((b.x - b.w / 2 + 4) / TILE);
        const c1 = Math.floor((b.x + b.w / 2 - 4) / TILE);
        for (let row = Math.floor((prevY - STEP) / TILE); row <= Math.floor(b.y / TILE) && !landed; row++) {
          const y = row * TILE;
          if (b.y < y) continue;
          for (let c = c0; c <= c1; c++) {
            const ch = cell(this.rows, c, row);
            if ((ch === "#" && y >= prevY - STEP && !this.solid(c, row - 1)) || ((ch === "=" || ch === "~") && prevY <= y + 4)) {
              b.y = y;
              // Prefer solid ground over a bouncy cloud when standing on both.
              if (landed !== "#") landed = ch;
            }
          }
        }
      }
      if (landed) {
        b.ramp = landed === "a" ? (b.y - prevY) / dt : 0;
        b.vy = 0;
        b.grounded = true;
      } else if (was && b.ramp < -60) {
        b.vy = Math.max(-820, b.ramp * 1.9);
        b.ramp = 0;
      }
    } else {
      const row = Math.floor((b.y - b.h) / TILE);
      const c0 = Math.floor((b.x - b.w / 2 + 6) / TILE);
      const c1 = Math.floor((b.x + b.w / 2 - 6) / TILE);
      for (let c = c0; c <= c1; c++)
        if (this.solid(c, row)) {
          b.y = (row + 1) * TILE + b.h;
          b.vy = 0;
          break;
        }
    }
    return { landed: landed && !was ? landed : landed === "~" ? "~" : null, speed, wall };
  }

  /** A jump that only just misses a ledge gets lifted onto it. */
  private ledgeHelp(b: Body, dir: number) {
    if (b.grounded || b.vy < -200) return;
    const col = Math.floor((b.x + dir * (b.w / 2 + 4)) / TILE);
    const row = Math.floor((b.y - 1) / TILE);
    for (const r of [row, row - 1])
      if (this.solid(col, r) && !this.solid(col, r - 1) && b.y - r * TILE <= 84) b.vy = -Math.sqrt(2 * GRAVITY * (b.y - r * TILE + 16));
  }

  private firmGround(b: Body) {
    const row = Math.floor((b.y + 2) / TILE);
    const reach = Math.max(56, b.w / 2);
    const firm = (x: number) => this.solid(Math.floor(x / TILE), row);
    return b.grounded && firm(b.x - reach) && firm(b.x) && firm(b.x + reach);
  }

  // ---- helping hands ---------------------------------------------------

  private bridgeSmallGaps() {
    const w = this.rows[0].length;
    let from = -1;
    for (let c = 1; c < w; c++) {
      const empty = floorRow(this.rows, c) === null;
      if (empty && from < 0) from = c;
      if (!empty && from >= 0) {
        if (c - from <= 9) this.addBridge(from, c - 1);
        from = -1;
      }
    }
  }
  private addBridge(from: number, to: number) {
    this.rows = bridge(this.rows, from, to);
    for (let c = from; c <= to; c++) this.helperCols.add(c);
  }
  /** After three falls in the same place, clouds fill the gap. */
  private helpAt(p: Player) {
    let c = Math.floor(p.safeX / TILE);
    const w = this.rows[0].length;
    const dir = p.x >= p.safeX ? 1 : -1;
    while (c > 0 && c < w - 1 && floorRow(this.rows, c) !== null) c += dir;
    let from = c;
    let to = c;
    while (from > 0 && floorRow(this.rows, from - 1) === null) from--;
    while (to < w - 1 && floorRow(this.rows, to + 1) === null) to++;
    if (to - from > 10) return;
    this.addBridge(from, to);
    this.emit("bridge", (from + to + 1) * 0.5 * TILE, p.safeY, p.id);
  }

  // ---- main step -------------------------------------------------------

  update(dt: number, inputs: Map<number, PlayerInput>) {
    this.time += dt;
    for (const p of this.puddles) p.wobble = Math.max(0, p.wobble - dt * 1.6);
    for (const m of this.mushrooms) m.t = Math.max(0, m.t - dt * 2.5);
    for (const g of this.grumpies) g.t += dt;
    for (const f of this.friends) f.t += dt;
    for (const m of this.mummies) m.t = Math.max(0, m.t - dt);
    if (this.phase !== "play") {
      this.updateFinale(dt);
      this.updateDucklings(dt);
      return;
    }
    for (const v of this.vehicles) this.updateVehicle(v, dt, inputs);
    for (const p of this.players) {
      const input = { ...(inputs.get(p.id) ?? NO_INPUT) };
      if (this.opts.autoRun && Math.abs(input.x) < 0.2) input.x = 1;
      this.updatePlayer(p, dt, input);
      p.prev = input;
      if (this.phase !== "play") return;
    }
    this.keepTogether();
    this.updateDucklings(dt);
  }

  private updatePlayer(p: Player, dt: number, input: PlayerInput) {
    p.squash *= Math.exp(-dt * 9);
    p.stun = Math.max(0, p.stun - dt);
    p.rainbow = Math.max(0, p.rainbow - dt);
    p.cooldown = Math.max(0, p.cooldown - dt);
    p.fun = Math.max(0, p.fun - dt);
    p.mud = Math.max(0, p.mud - dt * 0.03);
    const pressed = input.jump && !p.prev.jump;
    if (input.fun && !p.prev.fun) {
      if (p.vehicle) {
        p.vehicle.honk = 0.4;
        this.emit("honk", p.x, p.y, p.id);
      } else if (p.fun <= 0) {
        p.fun = 0.7;
        this.emit("fun", p.x, p.y - 30, p.id);
      }
    }
    if (Math.abs(input.x) > 0.2 || input.jump || input.action || input.fun) p.idle = 0;
    else p.idle += dt;

    if (p.state === "rescue") {
      p.t += dt / 1.5;
      const e = p.t * p.t * (3 - 2 * p.t);
      p.x = p.fromX + (p.safeX - p.fromX) * e;
      p.y = p.fromY + (p.safeY - 70 - p.fromY) * e - Math.sin(Math.min(1, p.t) * Math.PI) * 90;
      if (p.t >= 1) {
        Object.assign(p, { state: "normal", vx: 0, vy: 0, grounded: false, bubble: 0 });
        this.emit("pop", p.x, p.y - 30, p.id);
      }
      return;
    }
    if (p.state === "friendBubble") {
      const friend = this.players.filter((q) => q !== p && q.state !== "friendBubble").sort((a, b) => b.x - a.x)[0];
      if (!friend) {
        p.state = "normal";
        return;
      }
      const dx = friend.x - 50 - p.x;
      const dy = friend.y - 90 - p.y;
      const d = Math.hypot(dx, dy);
      const s = Math.min(d, 1500 * dt);
      if (d > 1) {
        p.x += (dx / d) * s;
        p.y += (dy / d) * s;
      }
      if (d < 40 && friend.state !== "rescue") {
        Object.assign(p, { state: "normal", vx: 0, vy: 0, grounded: false, safeX: friend.safeX, safeY: friend.safeY });
        this.emit("pop", p.x, p.y - 30, p.id);
        if (friend.vehicle) this.enter(p, friend.vehicle);
      }
      return;
    }
    if (p.state === "ride") {
      const v = p.vehicle!;
      p.facing = v.facing;
      p.x = v.x;
      p.y = v.y - 20;
      p.safeX = v.safeX;
      p.safeY = v.safeY;
      if (input.action && !p.prev.action && v.rescue <= 0) {
        if (this.canGetOut(v)) this.exit(p, v);
        else {
          v.honk = 0.3;
          this.emit("honk", v.x, v.y, p.id);
        }
      } else if (pressed && v.riders[0] !== p) this.emit("fun", v.x, v.y - v.h, p.id);
      this.collect(p, v.x, v.y - v.h / 2, 100);
      if (this.nearGoal(v)) this.startFinale();
      return;
    }

    // Running
    const x = p.stun > 0 ? 0 : input.x;
    const top = RUN * (p.rainbow > 0 ? 1.18 : 1) * Math.min(1, Math.abs(x) * 1.15);
    if (Math.abs(x) > 0.15) {
      p.facing = x > 0 ? 1 : -1;
      const turning = sign(p.vx) !== 0 && sign(p.vx) !== sign(x);
      p.vx = approach(p.vx, sign(x) * top, (turning ? 4200 : 2300) * (p.grounded ? 1 : 0.75) * dt);
    } else if (p.stun <= 0) p.vx = approach(p.vx, 0, (p.grounded ? (this.level.theme === "ice" ? 750 : 2600) : 900) * dt);
    p.run += Math.abs(p.vx) * dt;

    // Jumping, with a little forgiveness either side of the ledge
    p.buffer = pressed ? 0.15 : Math.max(0, p.buffer - dt);
    p.coyote = p.grounded ? 0.15 : Math.max(0, p.coyote - dt);
    p.floating = false;
    if (p.bubble > 0) {
      p.bubble -= dt;
      p.vy = approach(p.vy, p.y - p.h < 70 ? 0 : -150, 1400 * dt);
      if (pressed || p.bubble <= 0) {
        p.bubble = 0;
        p.vy = pressed ? -520 : 0;
        p.buffer = 0;
        this.emit("pop", p.x, p.y - 30, p.id);
      }
    } else if (this.swim) {
      p.buffer = 0;
      if (pressed) {
        p.squash = -0.15;
        this.emit("swim", p.x, p.y - 10, p.id);
      }
      const up = input.jump && p.y - p.h > 40;
      p.vy = up ? approach(p.vy, -270, 1500 * dt) : approach(p.vy, p.y - p.h > 40 ? 150 : 60, 620 * dt);
      p.floating = !p.grounded;
    } else {
      if (p.buffer > 0 && p.coyote > 0) {
        p.vy = -JUMP * (p.rainbow > 0 ? 1.14 : 1) * (this.opts.easy ? 1.08 : 1);
        p.buffer = p.coyote = 0;
        p.grounded = false;
        p.squash = -0.28;
        this.emit("jump", p.x, p.y, p.id);
      }
      if (p.vy < -330 && p.vy > -JUMP * 1.2 && !input.jump && p.prev.jump) p.vy *= 0.62;
      p.floating = input.jump && p.vy > 60;
      p.vy = p.floating ? approach(p.vy, 190, GRAVITY * (p.vy > 190 ? 1.4 : 0.5) * dt) : Math.min(1000, p.vy + GRAVITY * dt);
    }

    const { landed, speed, wall } = this.move(p, dt);
    if (wall && !this.swim && Math.abs(x) > 0.15) this.ledgeHelp(p, sign(x));
    if (landed === "~") {
      p.vy = -1060;
      p.grounded = false;
      p.squash = -0.35;
      this.emit("boing", p.x, p.y, p.id);
    } else if (landed && speed > 120) {
      p.squash = Math.min(0.42, speed / 1900);
      if (!this.touchPuddle(p, p, this.swim ? speed * 4 : speed)) this.emit("land", p.x, p.y, p.id);
    } else if (p.grounded && Math.abs(p.vx) > 60) {
      p.splashStep -= dt;
      if (p.splashStep <= 0) {
        p.splashStep = 0.2;
        this.touchPuddle(p, p, 200);
      }
    }
    if (this.firmGround(p)) {
      p.safeX = p.x;
      p.safeY = p.y;
    }

    for (const m of this.mushrooms) {
      if (Math.abs(m.x - p.x) < 50 && p.y > m.y - 52 && p.y <= m.y + 6 && p.vy >= 0) {
        p.vy = -1230;
        p.grounded = false;
        p.coyote = p.buffer = 0;
        p.squash = -0.4;
        m.t = 1;
        this.emit("boing", m.x, m.y - 40, p.id);
      }
    }
    // Standing on a friend's head gives a boost.
    for (const q of this.players) {
      if (q === p || q.state !== "normal" || p.vy <= 80) continue;
      if (Math.abs(q.x - p.x) < 40 && Math.abs(p.y - (q.y - q.h)) < 18) {
        p.vy = -980;
        p.squash = -0.35;
        q.squash = 0.4;
        this.emit("boing", p.x, p.y, p.id);
      }
    }
    for (const g of this.grumpies) {
      if (g.cheered || Math.abs(g.x - p.x) > 50 || p.y < g.y - 62 || p.y - p.h > g.y) continue;
      if (p.vy > 60 && p.y < g.y - 26) {
        p.vy = -760;
        this.cheer(g, p);
      } else if (p.stun <= 0) {
        p.vx = (sign(p.x - g.x) || -1) * 380;
        p.vy = -400;
        p.grounded = false;
        p.stun = 0.35;
        this.emit("bump", g.x, g.y - 40, p.id);
        if (++g.bumps >= 2) this.cheer(g, p);
      }
    }
    this.collect(p, p.x, p.y - p.h / 2, 58);

    if (p.cooldown <= 0) {
      const press = input.action && !p.prev.action;
      const v = this.vehicles.find(
        (v) => v.rescue <= 0 && Math.abs(v.x - p.x) < v.w / 2 + 14 && p.y > v.y - v.h - 24 && p.y - p.h < v.y + 4 && (press || !v.done),
      );
      if (v) this.enter(p, v);
    }

    if (p.y - p.h > this.height + 40) {
      if (Math.abs(p.fallX - p.x) < 300) p.falls++;
      else p.falls = 1;
      p.fallX = p.x;
      if (p.falls >= 3) {
        this.helpAt(p);
        p.falls = 0;
      }
      Object.assign(p, { state: "rescue", t: 0, fromX: p.x, fromY: p.y, bubble: 0 });
      this.emit("rescue", p.x, this.height - 40, p.id);
    }
    if (this.nearGoal(p) || (this.trampX !== null && this.trampX < this.goal.x && p.x > this.trampX - 34 && p.x < this.goal.x && Math.abs(p.y - this.goal.y) < 260)) this.startFinale();
  }

  private nearGoal(b: Body) {
    // Sailing right over the puddle still counts.
    if (this.goal.x > this.start.x && b.x > this.goal.x + 120) return true;
    return Math.abs(b.x - this.goal.x) < 190 && b.y > this.goal.y - 60 && b.y < this.goal.y + 20;
  }

  private collect(p: Player, x: number, y: number, r: number) {
    for (const k of this.pickups) {
      if (k.taken || Math.abs(k.x - x) > r || Math.abs(k.y - y) > r) continue;
      k.taken = true;
      if (k.type === "h") {
        this.hearts++;
        this.emit("heart", k.x, k.y, p.id);
      } else if (k.type === "s") {
        this.hearts += 5;
        this.emit("star", k.x, k.y, p.id);
      } else {
        this.wellies++;
        this.hearts += 10;
        this.emit("welly", k.x, k.y, p.id);
      }
    }
    for (const f of this.friends) {
      if (f.met || Math.abs(f.x - x) > r + 26 || Math.abs(f.y - 30 - y) > r + 26) continue;
      f.met = true;
      f.t = 0;
      this.hearts += 3;
      this.emit("greet", f.x, f.y - 60, p.id);
    }
    for (const d of this.ducklings) {
      if (d.leader || d.home || Math.abs(d.x - x) > r + 14 || Math.abs(d.y - 20 - y) > r + 14) continue;
      d.leader = p;
      this.emit("duckling", d.x, d.y, p.id);
    }
  }

  private cheer(g: Grumpy, p: Player) {
    if (g.cheered) return;
    g.cheered = true;
    g.t = 0;
    this.hearts += 5;
    this.emit("cheer", g.x, g.y - 50, p.id);
  }

  private touchPuddle(b: Body, p: Player, speed: number): boolean {
    const q = this.puddles.find((u) => Math.abs(u.y - b.y) < 8 && b.x > u.x0 - b.w * 0.3 && b.x < u.x1 + b.w * 0.3);
    if (!q) return false;
    const size = Math.max(0.3, Math.min(1.3, speed / 850)) * (b === p ? 1 : 1.3);
    const first = !q.splashed;
    q.splashed = true;
    q.wobble = 1;
    this.events.push({ type: "splash", x: b.x, y: q.y, size, puddle: q.type, note: q.note, player: p.id, first });
    if (q.type === "m") p.mud = Math.min(1, p.mud + 0.3 * size);
    if (q.type === "r") p.rainbow = 10;
    if (q.type === "u") {
      p.mud = 0;
      if (b === p && p.bubble <= 0) {
        p.bubble = 4.5;
        p.vy = -260;
        p.grounded = false;
      }
    }
    for (const g of this.grumpies) if (Math.abs(g.x - b.x) < 330 && Math.abs(g.y - b.y) < 200) this.cheer(g, p);
    return true;
  }

  // ---- vehicles ----------------------------------------------------------

  private enter(p: Player, v: Vehicle) {
    v.riders.push(p);
    v.squash = 0.25;
    Object.assign(p, { state: "ride", vehicle: v, bubble: 0, rainbow: 0, floating: false });
    this.emit("enter", v.x, v.y - v.h, p.id);
  }

  private canGetOut(v: Vehicle) {
    if (v.grounded || this.swim) return true;
    const col = Math.floor(v.x / TILE);
    const row = Math.floor(v.y / TILE);
    for (let r = row; r < row + 5; r++) if (this.solid(col, r) || cell(this.rows, col, r) === "=") return true;
    return false;
  }

  private exit(p: Player, v: Vehicle) {
    v.riders = v.riders.filter((r) => r !== p);
    const slot = this.players.indexOf(p);
    Object.assign(p, { state: "normal", vehicle: null, y: v.y - 40, vx: v.facing * (190 + slot * 50), vy: -620, grounded: false, cooldown: 1.1, prev: { ...p.prev, jump: true } });
    // The ground below the vehicle becomes the place to come back to.
    const col = Math.floor(v.x / TILE);
    for (let r = Math.floor(v.y / TILE); r < LEVEL_H; r++)
      if (this.solid(col, r)) {
        p.safeX = v.x;
        p.safeY = r * TILE;
        break;
      }
    this.emit("exit", p.x, p.y - 30, p.id);
  }

  private updateVehicle(v: Vehicle, dt: number, inputs: Map<number, PlayerInput>) {
    v.squash *= Math.exp(-dt * 8);
    v.honk = Math.max(0, v.honk - dt);
    const driver = v.riders[0];
    if (v.rescue > 0) {
      v.rescue -= dt / 1.6;
      const t = 1 - Math.max(0, v.rescue);
      const e = t * t * (3 - 2 * t);
      v.x = v.fromX + (v.safeX - v.fromX) * e;
      v.y = v.fromY + (v.safeY - 50 - v.fromY) * e - Math.sin(t * Math.PI) * 100;
      if (v.rescue <= 0) {
        v.vx = v.vy = 0;
        this.emit("pop", v.x, v.y - 40, driver?.id ?? 0);
      }
      return;
    }
    const input = { ...((driver && inputs.get(driver.id)) || NO_INPUT) };
    if (driver && this.opts.autoRun && Math.abs(input.x) < 0.2) input.x = 1;
    const pressed = driver ? input.jump && !driver.prev.jump : false;
    const { speed, jump } = DRIVE[v.type];
    const beforeX = v.x;
    if (Math.abs(input.x) > 0.15) v.facing = input.x > 0 ? 1 : -1;
    v.vx = approach(v.vx, Math.abs(input.x) > 0.15 ? sign(input.x) * speed * Math.min(1, Math.abs(input.x) * 1.15) : 0, (flies(v.type) ? 700 : 950) * dt);

    if (flies(v.type) && driver) {
      const up = input.jump ? -310 : v.y < 1 ? 60 : 140;
      v.vy = approach(v.vy, up, 1500 * dt);
      if (v.y - v.h < -40 && v.vy < 0) v.vy = 0;
      if (v.y > this.height - 30) {
        v.vy = -560;
        v.squash = 0.3;
        this.emit("boing", v.x, v.y, driver.id);
      }
      v.tilt += ((v.vx / speed) * 0.2 - v.tilt) * Math.min(1, dt * 6);
    } else {
      driver && (driver.buffer = pressed ? 0.15 : Math.max(0, driver.buffer - dt));
      if (driver && driver.buffer > 0 && v.grounded) {
        v.vy = -jump;
        driver.buffer = 0;
        v.grounded = false;
        v.squash = -0.2;
        this.emit("jump", v.x, v.y, driver.id);
      }
      const glide = v.type === "U" && input.jump && v.vy > 0;
      v.vy = glide ? approach(v.vy, 120, 2600 * dt) : Math.min(this.swim ? 160 : 1000, v.vy + GRAVITY * dt);
      const tilt = v.grounded ? (this.slopeAt(v.x, v.y) !== null ? (v.ramp < -20 ? -0.42 : v.ramp > 20 ? 0.42 : 0) * 1 : 0) : Math.max(-0.3, Math.min(0.3, v.vy / 2600)) * v.facing;
      v.tilt += (tilt - v.tilt) * Math.min(1, dt * 12);
    }
    const { landed, speed: fall, wall } = this.move(v, dt);
    v.wheel += (v.vx * dt) / 20;
    if (wall && driver && Math.abs(input.x) > 0.15 && !flies(v.type)) this.ledgeHelp(v, sign(input.x));
    if (wall && driver && Math.abs(input.x) > 0.5 && !flies(v.type) && v.grounded) {
      // Bump and hop over anything too tall to drive over.
      v.vy = -jump;
      v.grounded = false;
      v.honk = 0.25;
      this.emit("bump", v.x + v.facing * 50, v.y - 40, driver.id);
    }
    if (landed === "~") {
      v.vy = -1000;
      v.grounded = false;
      this.emit("boing", v.x, v.y, driver?.id ?? 0);
    } else if (landed && fall > 150) v.squash = Math.min(0.3, fall / 2600);
    if (driver) {
      if (v.grounded && Math.abs(v.vx) > 60) {
        driver.splashStep -= dt;
        if (driver.splashStep <= 0) {
          driver.splashStep = 0.11;
          if (this.touchPuddle(v, driver, 420 + fall)) for (const r of v.riders) r.mud = Math.max(r.mud, driver.mud);
        }
      } else if (landed && fall > 150) this.touchPuddle(v, driver, fall);
      for (const g of this.grumpies)
        if (!g.cheered && Math.abs(g.x - v.x) < 110 && Math.abs(g.y - v.y) < 100) {
          v.honk = 0.4;
          this.emit("honk", v.x, v.y, driver.id);
          this.cheer(g, driver);
        }
      const sign = this.signs.find((s) => beforeX < s && v.x >= s);
      if (sign !== undefined && this.canGetOut(v)) {
        v.done = true;
        v.vx = 0;
        for (const r of v.riders.slice()) this.exit(r, v);
      }
    } else {
      const near = Math.min(...this.players.map((p) => Math.abs(p.x - v.x)));
      const moved = Math.abs(v.x - v.homeX) > 100;
      // A finished vehicle stays parked, unless everyone is back before it and may need it again.
      const needed = !v.done || this.players.every((p) => p.x < v.x);
      v.away = needed && moved && near > 900 ? v.away + dt : 0;
      if (v.away > 1.2 || v.y > this.height + 160) this.sendHome(v);
    }
    if (this.firmGround(v)) {
      v.safeX = v.x;
      v.safeY = v.y;
    }
    if (driver && v.y - v.h > this.height + 40) {
      Object.assign(v, { rescue: 1, fromX: v.x, fromY: v.y });
      this.emit("rescue", v.x, this.height - 40, driver.id);
    }
  }

  private sendHome(v: Vehicle) {
    Object.assign(v, { x: v.homeX, y: v.homeY, safeX: v.homeX, safeY: v.homeY, vx: 0, vy: 0, facing: 1, away: 0, tilt: 0, done: false });
    this.emit("return", v.x, v.y - 40);
  }

  // ---- friends -------------------------------------------------------------

  private keepTogether() {
    if (this.players.length < 2) return;
    const active = this.players.filter((p) => p.state !== "friendBubble");
    const lead = active.reduce((a, b) => (b.x > a.x ? b : a), active[0]);
    for (const p of active) {
      if (p === lead || lead.x - p.x < 1650 || p.state === "rescue") continue;
      if (p.vehicle) {
        p.vehicle.riders = p.vehicle.riders.filter((r) => r !== p);
        p.vehicle = null;
      }
      Object.assign(p, { state: "friendBubble", bubble: 0 });
      this.emit("friendBubble", p.x, p.y - 30, p.id);
    }
  }

  private updateDucklings(dt: number) {
    const behind = new Map<Player, number>();
    for (const d of this.ducklings) {
      d.t += dt;
      if (d.home || !d.leader) continue;
      const p = d.leader;
      const n = (behind.get(p) ?? 0) + 1;
      behind.set(p, n);
      const tx = p.x - p.facing * (40 + n * 38);
      const ty = p.state === "ride" ? p.y - 20 : p.y;
      const k = 1 - Math.exp(-dt * 8);
      d.x += (tx - d.x) * k;
      d.y += (ty - d.y) * k;
      const mum = this.mummies.find((m) => Math.abs(m.x - p.x) < 130 && Math.abs(m.y - p.y) < 170);
      if (mum) {
        d.home = true;
        d.x = mum.x - 30 - this.ducklings.filter((e) => e.home).length * 30;
        d.y = mum.y;
        mum.t = 3;
        this.hearts += 10;
        this.emit("home", mum.x, mum.y - 50, p.id);
      }
    }
  }

  // ---- the giant finish --------------------------------------------------

  private startFinale() {
    if (this.phase !== "play") return;
    this.phase = "finale";
    this.finaleT = 0;
    this.landedCount = 0;
    this.players.forEach((p, i) => {
      if (p.vehicle) p.vehicle.riders = [];
      const far = Math.abs(p.x - this.goal.x) > 700;
      Object.assign(p, {
        state: "finale", vehicle: null, t: -i * 0.28, bubble: 0, rainbow: 0, vx: 0, vy: 0, stun: 0, facing: 1, floating: false, grounded: false, fun: 0,
        fromX: far ? this.goal.x - 400 - i * 50 : p.x, fromY: far ? this.goal.y : p.y,
      });
      p.x = p.fromX;
      p.y = p.fromY;
    });
    for (const v of this.vehicles) if (Math.abs(v.x - this.goal.x) < 260) v.x = this.goal.x - 520;
    this.emit("finale", this.goal.x, this.goal.y);
  }

  private updateFinale(dt: number) {
    this.finaleT += dt;
    this.players.forEach((p, i) => {
      p.squash *= Math.exp(-dt * 8);
      const before = p.t;
      p.t += dt;
      const target = this.goal.x + (i - (this.players.length - 1) / 2) * 88;
      const up = 1.9;
      if (p.t < 0) return;
      if (p.t < up) {
        const k = p.t / up;
        p.x = p.fromX + (target - p.fromX) * k;
        p.y = p.fromY + (this.goal.y - p.fromY) * k - 4 * 520 * k * (1 - k);
        p.vy = k < 0.5 ? -500 : 500;
        p.run += dt * 300;
      } else {
        if (before < up) {
          p.mud = 1;
          p.squash = 0.5;
          this.landedCount++;
          this.emit("giantSplash", target, this.goal.y, p.id);
        }
        const beat = (p.t - up) * 4.2;
        p.x = target;
        p.y = this.goal.y - Math.abs(Math.sin(beat)) * 46;
        p.vy = 0;
        p.facing = Math.floor(beat / Math.PI / 2) % 2 ? -1 : 1;
        if (Math.floor(beat / Math.PI) !== Math.floor((beat - dt * 4.2) / Math.PI)) p.squash = 0.22;
      }
    });
    if (this.finaleT > 7 + this.rainbow * 2 && this.landedCount >= this.players.length) this.phase = "done";
  }
}
