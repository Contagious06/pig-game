import { AIR, CELL, COLS, CRYSTAL, DIRT, ROOM_H, ROOM_W, ROOT, ROWS, WATER, type Power, type Spot, type Theme } from "../rules/room";
import { GEMS_PER_HAT } from "../rules/hats";
import { BELL_UP, LEAF_HALF, type Happening, type World } from "../rules/world";
import { Ground } from "./ground";
import { disc, sheet, speck, stamp, type Ctx } from "./pixels";
import { drawLights, drawPlant, drawSky, paintScene } from "./scenery";
import { BELL, BELLS, BERRY, CRUMB, DIGITS, GEM, HATS, KEY, POWERS, PRIZE_HATS, SHAPES, SPROUT, TOOLS, type Sprite } from "./sprites";
import { drawBaby, drawWorm } from "./worm";

export const VIEW_W = ROOM_W;
export const VIEW_H = 360;
/** A little more sky above the room fills the screen's shape. */
export const TOP = VIEW_H - ROOM_H;
const INK = "#3a1b33";

interface Bit extends Spot {
  vx: number;
  vy: number;
  life: number;
  colour: string;
  size: number;
  weight: number;
}
/** What the burrow shows about how far everyone has got. */
export interface Home {
  /** How many babies there are altogether. */
  babies: number;
  open: number;
  saved: number;
  gems: number;
  perLevel: number[];
}

const put = (c: Ctx, s: Sprite, x: number, y: number, flip = false) => stamp(c, s.rows, s.ink, Math.round(x - s.rows[0].length / 2), Math.round(y - s.rows.length / 2), flip);
const number = (c: Ctx, n: number, x: number, y: number, colour: string) =>
  [...String(n)].forEach((d, i, all) => stamp(c, DIGITS[+d], { w: colour }, x - all.length * 2 + i * 4 + 0.5, y));

export class View {
  private c = sheet(VIEW_W, VIEW_H);
  private night = sheet(ROOM_W, ROOM_H);
  private scene: HTMLCanvasElement;
  private ground: Ground;
  private bits: Bit[] = [];
  private wilting: (Spot & { t: number })[] = [];
  private plants: { x: number; cy: number; kind: number }[] = [];
  private water: { x: number; y: number; w: number; top: boolean }[] = [];
  private lift: number[] = [0, 0, 0, 0];
  private lastY: number[] = [];
  private springs = new Map<number, number>();
  private gates = new Map<string, number>();
  private fly: Spot = { x: -40, y: 60 };
  private t = 0;
  /** Where the firefly is leading, if it is out. */
  lead: Spot | null = null;
  /** How open the round curtain is, from 0 to 1. */
  curtain = 1;
  curtainAt: Spot = { x: VIEW_W / 2, y: VIEW_H / 2 };

  constructor(private world: World, private theme: Theme, private seed = 0, private home: Home | null = null) {
    this.ground = new Ground(world, theme);
    this.scene = paintScene(theme);
    const at = (cx: number, cy: number) => (cy < 0 ? AIR : world.room.cells[cy * COLS + cx]);
    for (let cx = 1; cx < COLS - 1; cx++) {
      if (speck(cx, 3 + seed, 8) < 0.62) continue;
      for (let cy = 0; cy < ROWS; cy++) {
        if (at(cx, cy) === AIR) continue;
        if (at(cx, cy) === DIRT && at(cx, cy - 1) === AIR) this.plants.push({ x: cx * CELL + 4, cy, kind: Math.floor(speck(cx, 9 + seed) * 30) });
        break;
      }
    }
    // Only water with air above it has a surface.
    const wet = (cx: number, cy: number) => (cx < 0 || cx >= COLS || at(cx, cy) !== WATER ? 0 : at(cx, cy - 1) === AIR ? 2 : 1);
    for (let cy = 0; cy < ROWS; cy++) for (let cx = 0; cx < COLS; cx++) {
      const kind = wet(cx, cy);
      if (!kind || wet(cx - 1, cy) === kind) continue;
      let n = 1;
      while (wet(cx + n, cy) === kind) n++;
      this.water.push({ x: cx * CELL, y: cy * CELL, w: n * CELL, top: kind === 2 });
    }
  }

  private burst(x: number, y: number, n: number, colours: string[], speed: number, up = 0, weight = 420, life = 0.55) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = speed * (0.4 + Math.random() * 0.8);
      this.bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - up, life: life * (0.6 + Math.random() * 0.6), colour: colours[i % colours.length], size: Math.random() < 0.4 ? 2 : 1, weight });
    }
    if (this.bits.length > 600) this.bits.splice(0, this.bits.length - 600);
  }

  happened(h: Happening) {
    const dirt = this.theme === "frost" ? ["#7d8fc4", "#ffffff", "#a9bbe6"] : this.theme === "moon" ? ["#9c98b8", "#656184", "#c7c3de"] : ["#b06a3b", "#82482b", "#cc8650"];
    const { x, y } = h;
    switch (h.type) {
      case "clear": {
        this.ground.repaint(x, y);
        const colours = h.kind === ROOT ? ["#c79257", "#7a4a2a", "#7da344"] : h.kind === CRYSTAL ? ["#ffffff", "#c99bff", "#8450d6"] : dirt;
        this.burst(x, y, h.kind === DIRT ? 4 : 6, colours, h.kind === CRYSTAL ? 110 : 55, 25);
        this.plants = this.plants.filter((p) => {
          if (Math.abs(p.x - x) > 4 || p.cy !== Math.floor(y / CELL)) return true;
          this.burst(p.x, y - 10, 7, ["#ff8fb3", "#fff3c9", "#5cb86a"], 50, 40, 120, 0.9);
          return false;
        });
        break;
      }
      case "land": this.burst(x, y + 6, 6, ["#e9d3b0", "#cbb08c"], 35, 8, 60, 0.35); break;
      case "pop": this.burst(x, y + 4, 16, [...dirt, "#6cc344"], 95, 70); break;
      case "crumb": this.burst(x, y, 8, ["#ffd34d", "#fffbe0"], 55, 10, 60, 0.4); break;
      case "gem": this.burst(x, y, 26, ["#a5f7e8", "#38d6c4", "#ffffff"], 100, 20, 80, 0.8); break;
      case "leaf": this.burst(x, y, 8, ["#8fe35a", "#4db14b"], 45, 10, 140, 0.4); break;
      case "wilt": this.wilting.push({ x, y, t: 0 }); break;
      case "splash": this.burst(x, y - 4, 26, ["#bfeaff", "#ffffff", "#5fb8f0"], 90, 110, 420, 0.8); break;
      case "bounce": this.springs.set(Math.round(x / 24), 0.35); this.burst(x, y + 6, 8, ["#ffd9dd", "#ffffff"], 60, 10, 120, 0.4); break;
      case "dash": case "fire": this.burst(x, y, 18, ["#ffb03b", "#ff5a5a", "#fff3b0"], 90, 0, 60, 0.4); break;
      case "timber": this.burst(x, y - 40, 24, this.theme === "timber" ? ["#ffc04d", "#ec9235", "#bd5f2d"] : ["#6cc344", "#9be04f"], 80, 10, 140, 1.1); break;
      case "thump": this.burst(x, y + 6, 8, ["#cbb08c", "#8b8fae"], 45, 14, 220, 0.4); break;
      case "tool": case "key": case "hat": case "lever": case "wake": this.burst(x, y, 16, ["#ffffff", "#ffd34d", "#fff3b0"], 75, 10, 40, 0.5); break;
      case "door": for (let i = 0; i < 3; i++) this.burst(x, y + i * 8, 8, ["#fff3b0", "#cbb08c"], 55, 10, 120, 0.5); break;
      case "slide": this.burst(x, y + 7, 5, ["#ffffff", "#c9f1ff"], 45, 10, 60, 0.4); break;
      case "skip": this.burst(x, y + 5, 10, ["#bfeaff", "#ffffff"], 60, 50, 420, 0.5); break;
      case "bump": this.burst(x, y, 10, ["#ffe27a", "#ffffff"], 90, 10, 60, 0.4); break;
      case "warp": this.burst(x, y, 20, ["#d9a6ff", "#8a5bff", "#ffffff"], 80, 10, 0, 0.6); break;
      case "tune": for (const b of this.world.bells) this.burst(b.x, b.y, 18, [BELLS[b.note], "#ffffff"], 90, 20, 60, 1); break;
      case "baby": for (let i = 0; i < 5; i++) this.burst(x, y, 22, ["#ffd34d", "#ff8fb3", "#8fe35a", "#7fd6ff"], 60 + i * 30, 60, 100, 1.6); break;
    }
  }

  draw(out: HTMLCanvasElement, dt: number) {
    const { c, world, theme } = this;
    const { room } = world;
    this.t += dt;
    const t = this.t;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.drawImage(this.scene, 0, 0);
    drawSky(c, theme, t);
    // Nothing but rock above a cave.
    if (room.cells[0] !== AIR) {
      c.fillStyle = "#24101f";
      c.fillRect(0, 0, VIEW_W, TOP);
    }
    c.translate(0, TOP);

    for (const p of this.plants) drawPlant(c, theme, p.kind, p.x, p.cy * CELL + 1, Math.sin(t * 1.6 + p.x * 0.05) * 0.9);
    for (const tree of world.trees) this.tree(c, tree);
    c.drawImage(this.ground.c.canvas, 0, 0);
    if (theme === "party" && !room.dark) drawLights(c, t, 14, 10, ROOM_W - 10);
    if (this.home) this.burrow(c, this.home);

    this.rails(c);
    for (const d of world.doors) this.door(c, d, dt);
    for (const s of world.switches) this.switchOn(c, s);
    for (const r of room.at.r ?? []) {
      disc(c, r.x, r.y, 6, INK);
      disc(c, r.x, r.y, 5, "#ffd34d");
      disc(c, r.x, r.y, 2.6, INK);
      c.fillStyle = "#8b8fae";
      c.fillRect(r.x - 1, r.y - 12, 2, 7);
    }
    for (const v of world.vents) this.vent(c, v, dt);
    world.holes.forEach((pair, i) => pair.forEach((p) => this.magicHole(c, p, i)));
    this.tune(c);
    for (const s of room.at.s ?? []) {
      const ready = world.worms.some((w) => w.seeds < 3);
      if (ready) disc(c, s.x, s.y - 2, 10 + Math.sin(t * 3), "rgba(200,255,150,.3)");
      put(c, SPROUT, s.x + Math.round(Math.sin(t * 2 + s.x) * 0.8), s.y + 2.5);
    }
    for (const s of world.stands) {
      c.fillStyle = INK;
      c.fillRect(s.x - 7, s.y + 4, 14, 4);
      c.fillStyle = "#c79257";
      c.fillRect(s.x - 6, s.y + 5, 12, 3);
      disc(c, s.x, s.y - 5, 9 + Math.sin(t * 3), "rgba(255,240,180,.25)");
      put(c, TOOLS[s.tool], s.x, s.y - 5 + Math.round(Math.sin(t * 2.6 + s.x) * 1.5));
    }
    (room.at.M ?? []).forEach((m) => {
      const id = Math.round(m.x / 24);
      const spring = Math.max(0, (this.springs.get(id) ?? 0) - dt);
      this.springs.set(id, spring);
      const squash = Math.round(Math.sin(spring * 26) * spring * 14);
      c.fillStyle = "#f3e6d2";
      c.fillRect(m.x - 4, m.y - 1 + squash, 8, 9 - squash);
      for (let j = 0; j < 9; j++) {
        const half = Math.round(Math.sqrt(1 - ((8 - j) / 9) ** 2) * (14 + squash));
        c.fillStyle = j === 0 ? "#ff9fb0" : j > 6 ? "#b53a55" : "#ee5a70";
        c.fillRect(m.x - half, m.y - 7 + j + squash, half * 2, 1);
      }
      disc(c, m.x - 6, m.y - 2 + squash, 1.5, "#fff");
      disc(c, m.x + 4, m.y - 4 + squash, 2, "#fff");
    });
    for (const [mark, dir] of [[">", 1], ["<", -1]] as const) for (const z of room.at[mark] ?? []) {
      for (let i = 0; i < 2; i++) stamp(c, ["y..", ".y.", "..y", ".y.", "y.."], { y: (t * 6 + i) % 2 < 1 ? "#ffe27a" : "#ff9d4d" }, z.x - 6 + i * 6, z.y + 1, dir < 0);
    }
    for (const b of world.berries) if (!b.wait) put(c, BERRY, b.x, b.y + Math.sin(t * 3) * 1.5);
    this.collectables(c);
    this.planks(c, dt);
    for (const b of world.boulders) this.boulder(c, b);
    for (const b of world.beetles) this.beetle(c, b);
    for (const k of world.cannons) this.cannon(c, k);
    if (room.mole) this.mole(c);
    if (world.baby) {
      const { x, y } = world.baby;
      const nearest = world.worms[0];
      drawBaby(c, x, y + 3, t, this.seed, nearest && nearest.x > x ? 1 : -1, world.won);
      if (!world.won) {
        const by = Math.round(y - 22 + Math.sin(t * 4) * 1.5);
        c.fillStyle = INK;
        c.fillRect(x - 8, by - 1, 16, 13);
        c.fillStyle = "#fff6df";
        c.fillRect(x - 7, by, 14, 11);
        c.fillRect(x - 1, by + 11, 3, 3);
        // It calls for help: a heart, then an exclamation mark.
        if (t % 2 < 1) stamp(c, [".r.r.", "rrrrr", "rrrrr", ".rrr.", "..r.."], { r: "#ff5a7f" }, x - 2, by + 3);
        else {
          c.fillStyle = "#ff5a5a";
          c.fillRect(x - 1, by + 2, 3, 4);
          c.fillRect(x - 1, by + 7, 3, 2);
        }
      }
    }

    for (const w of world.worms) {
      // Small steps up are instant in the rules, so ease them here.
      const jumped = (this.lastY[w.slot] ?? w.y) - w.y;
      if (jumped > 3 && jumped < 12 && w.vy >= 0 && w.mode === "free") this.lift[w.slot] += jumped;
      this.lift[w.slot] *= Math.exp(-dt * 22);
      this.lastY[w.slot] = w.y;
      if (w.zoom > 0 && Math.random() < dt * 60) this.bits.push({ x: w.body[3].x, y: w.y - 4 + Math.random() * 9, vx: 0, vy: 0, life: 0.4, colour: ["#ff6f7d", "#ffd34d", "#8fe35a", "#6fd6ff", "#c99bff"][Math.floor(Math.random() * 5)], size: 2, weight: 0 });
      drawWorm(c, w, t, this.lift[w.slot], world.won);
      if (w.mode === "carried") this.ladybird(c, w.x, w.y - 13);
    }
    for (const k of world.keys) if (!k.used) put(c, KEY, k.x, k.y + (k.holder ? 0 : Math.sin(t * 3) * 1.5));
    this.pool(c);
    if (world.cart) this.cart(c, world.cart);

    this.bits = this.bits.filter((b) => (b.life -= dt) > 0);
    for (const b of this.bits) {
      b.vy += b.weight * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      c.fillStyle = b.colour;
      c.fillRect(Math.round(b.x), Math.round(b.y), b.size, b.size);
    }
    if (room.dark) this.dark(c);
    this.firefly(c, dt);
    this.drawCurtain(c);

    // Whole-number scaling first, then the browser fits the result to the window.
    const o = out.getContext("2d")!;
    o.imageSmoothingEnabled = false;
    o.drawImage(c.canvas, 0, 0, out.width, out.height);
  }

  private collectables(c: Ctx) {
    const { t, world } = this;
    world.crumbs.forEach((k, i) => {
      if (k.taken) return;
      const loose = world.room.cells[Math.floor(k.y / CELL) * COLS + Math.floor(k.x / CELL)] === AIR;
      const y = k.y + (loose ? Math.round(Math.sin(t * 3 + i) * 1.5) : 0);
      put(c, CRUMB, k.x, y);
      if ((t * 0.8 + i * 0.37) % 2 < 0.16) stamp(c, [".w.", "www", ".w."], { w: "#fff" }, k.x + 1, y - 4);
    });
    for (const g of world.gems) {
      if (g.taken) continue;
      disc(c, g.x, g.y, 9 + Math.sin(t * 3), "rgba(150,255,235,.22)");
      put(c, GEM, g.x, g.y + Math.round(Math.sin(t * 2.4) * 1.5));
    }
  }

  private planks(c: Ctx, dt: number) {
    const { world, t } = this;
    for (const m of world.movers) {
      const x0 = Math.round(m.x - m.half);
      const y = Math.round(m.y);
      const w = m.half * 2;
      if (m.log) {
        c.fillStyle = INK;
        c.fillRect(x0, y, w, 9);
        c.fillStyle = "#a9693c";
        c.fillRect(x0 + 1, y, w - 2, 8);
        c.fillStyle = "#c98a52";
        c.fillRect(x0 + 1, y, w - 2, 2);
        disc(c, x0 + w - 4, y + 4, 3.4, "#e8b97a");
        disc(c, x0 + w - 4, y + 4, 1.4, "#a9693c");
        continue;
      }
      // Dots show where it is going.
      c.fillStyle = "rgba(255,246,223,.45)";
      for (let i = 0; i <= 8; i++) c.fillRect(Math.round(m.start.x + (m.by.x * i) / 8) - 1, Math.round(m.start.y + (m.by.y * i) / 8) + 3, 2, 2);
      c.fillStyle = INK;
      c.fillRect(x0, y, w, 8);
      c.fillStyle = "#e0a45c";
      c.fillRect(x0 + 1, y + 1, w - 2, 5);
      c.fillStyle = "#f7cc88";
      c.fillRect(x0 + 1, y, w - 2, 2);
      for (let i = 5; i < w; i += 12) disc(c, x0 + i, y + 4, 1, INK);
    }
    this.wilting = this.wilting.filter((l) => (l.t += dt) < 0.6);
    for (const l of this.wilting) this.leaf(c, l.x + Math.sin(l.t * 12) * 3, l.y + l.t * l.t * 90, 1 - l.t, "#c9b44a", "#a07c34");
    for (const w of world.worms) for (const l of w.leaves) {
      const stood = world.worms.some((o) => o.grounded && Math.abs(o.x - l.x) < LEAF_HALF + 3 && Math.abs(o.y + 6 - l.y) < 1);
      const [light, dark] = [["#7ed957", "#3f9b45"], ["#6fd6d0", "#2c8a94"], ["#c3e34a", "#7f9a2a"], ["#ffc24d", "#c77a2b"]][w.slot % 4];
      this.leaf(c, l.x, l.y + (stood ? 1 : 0), Math.min(1, l.age / 0.12) * (l.age < 0.25 ? 1.12 : 1), light, dark);
    }
    for (const f of world.flowers) {
      const open = f.open > 0;
      // It droops as a warning just before it closes.
      const wide = open ? Math.round(17 * Math.min(1, 0.4 + f.open)) : 4;
      c.fillStyle = "#2c8a94";
      for (let i = 0; i < 16; i++) c.fillRect(Math.round(f.x + Math.sin(i / 4 + t) * 1.5), f.y + 6 + i, 2, 1);
      if (open) disc(c, f.x, f.y + 3, 24 + Math.sin(t * 4) * 2, "rgba(125,255,230,.14)");
      c.fillStyle = open ? "#1f7f86" : "#33406e";
      c.fillRect(f.x - wide, f.y, wide * 2, 6);
      c.fillStyle = open ? "#7dffe6" : "#4e5f96";
      c.fillRect(f.x - wide + 1, f.y, wide * 2 - 2, 3);
      if (open) for (let i = -2; i <= 2; i++) disc(c, f.x + i * 6, f.y + 1, 2.2, i % 2 ? "#ffffff" : "#ffb0e6");
      else disc(c, f.x, f.y - 1, 3.5, "#8f9bd0");
    }
  }
  private leaf(c: Ctx, x: number, y: number, size: number, light: string, dark: string) {
    const half = Math.round(LEAF_HALF * Math.max(0.1, size));
    const x0 = Math.round(x) - half;
    const y0 = Math.round(y);
    c.fillStyle = dark;
    c.fillRect(x0 + 1, y0, half * 2 - 2, 5);
    c.fillRect(x0 + 4, y0 + 5, half * 2 - 8, 1);
    c.fillStyle = light;
    c.fillRect(x0 + 2, y0, half * 2 - 4, 3);
    c.fillStyle = "rgba(255,255,255,.5)";
    c.fillRect(x0 + 3, y0, half * 2 - 6, 1);
    c.fillStyle = dark;
    for (let i = 6; i < half * 2 - 5; i += 5) c.fillRect(x0 + i, y0 + 1, 1, 3);
  }

  private tree(c: Ctx, tree: World["trees"][number]) {
    const long = this.world.treeLong;
    const foot = tree.y + 8;
    const autumn = this.theme === "timber";
    const [trunk, bark] = ["#8a5632", "#6b3f26"];
    if (tree.fell && tree.age > 0.6) {
      // Lying flat it is a bridge, so its top is where worms walk.
      const x0 = Math.round(tree.fell > 0 ? tree.x : tree.x - long);
      c.fillStyle = INK;
      c.fillRect(x0, foot, long, 11);
      c.fillStyle = trunk;
      c.fillRect(x0 + 1, foot, long - 2, 10);
      c.fillStyle = "#b57b45";
      c.fillRect(x0 + 1, foot, long - 2, 3);
      for (let i = 8; i < long - 6; i += 14) {
        c.fillStyle = bark;
        c.fillRect(x0 + i, foot + 5, 6, 1);
      }
      return;
    }
    c.save();
    c.translate(Math.round(tree.x), foot);
    if (tree.fell) c.rotate((tree.fell * Math.PI * Math.min(1, (tree.age / 0.6) ** 2)) / 2);
    else if (tree.chops) c.rotate(Math.sin(this.t * 3) * 0.012 * tree.chops);
    c.fillStyle = bark;
    c.fillRect(-7, -long + 30, 14, long - 30);
    c.fillStyle = trunk;
    c.fillRect(-6, -long + 30, 10, long - 30);
    // Each chop leaves a bigger notch.
    c.fillStyle = "#f0cf96";
    if (tree.chops) c.fillRect(-7, -12, 4 + tree.chops * 3, 5);
    const crown = autumn ? ["#bd5f2d", "#ec9235", "#ffc04d"] : ["#2f8a4c", "#4db14b", "#8fe35a"];
    for (const [x, y, r] of [[-15, 38, 15], [15, 38, 15], [0, 24, 20], [0, 48, 17]]) disc(c, x, -long + y, r, crown[0]);
    for (const [x, y, r] of [[-14, 34, 11], [13, 34, 11], [-1, 20, 15], [0, 42, 12]]) disc(c, x, -long + y, r, crown[1]);
    for (const [x, y, r] of [[-15, 29, 4], [10, 29, 4], [-4, 13, 6]]) disc(c, x, -long + y, r, crown[2]);
    c.restore();
  }

  private boulder(c: Ctx, b: World["boulders"][number]) {
    if (this.world.lost(b)) this.callBell(c, b.home);
    disc(c, b.x, b.y - 1, 8.4, INK);
    disc(c, b.x, b.y - 1, 7.4, "#8b8fae");
    disc(c, b.x - 1, b.y - 2, 5.4, "#a3a8c4");
    disc(c, b.x - 2, b.y - 4, 2, "#cfd3e6");
    for (let i = 0; i < 3; i++) {
      const a = b.roll + i * 2.1;
      disc(c, b.x + Math.cos(a) * 4.4, b.y - 1 + Math.sin(a) * 4.4, 1, "#5d6086");
    }
  }

  /** Jump up and ring this to bring something home. */
  private callBell(c: Ctx, home: Spot) {
    const top = home.y - BELL_UP - 9;
    c.fillStyle = "#c79257";
    c.fillRect(home.x - 9, top, 2, BELL_UP + 16);
    c.fillRect(home.x - 9, top, 11, 2);
    put(c, BELL, home.x, home.y - BELL_UP + Math.round(Math.sin(this.t * 5)));
  }

  private beetle(c: Ctx, b: World["beetles"][number]) {
    const { t, world } = this;
    if (world.strayed(b)) this.callBell(c, b.home);
    const x = Math.round(b.x);
    const y = Math.round(b.y);
    const d = b.dir;
    if (b.fly) {
      const flap = Math.sin(t * 55) > 0 ? 5 : 2;
      for (const s of [-1, 1]) disc(c, x + s * 6, y - 5 - flap, 4, "rgba(255,255,255,.75)");
    }
    const tucked = b.hide > 0;
    if (!tucked) {
      const step = b.vy ? 0 : Math.sin(t * 14) * 1.5;
      c.fillStyle = INK;
      for (const [i, dx] of [-5, 0, 5].entries()) c.fillRect(x + dx + Math.round(i % 2 ? step : -step), y + 4, 2, 4);
      disc(c, x + d * 7, y + 1, 4, INK);
      disc(c, x + d * 7, y + 1, 3, "#5a4a7a");
      c.fillStyle = "#ffffff";
      c.fillRect(x + d * 8 - 1, y - 1, 2, 3);
      c.fillStyle = INK;
      c.fillRect(x + d * 8 + (d > 0 ? 0 : -1), y, 1, 2);
      c.fillRect(x + d * 9, y - 5, 1, 2);
      c.fillRect(x + d * 10, y - 6, 1, 1);
    }
    // A shiny round shell, flat underneath.
    const squash = tucked ? 1 : 0;
    for (let j = 0; j < 12 - squash; j++) {
      const half = Math.round(Math.sqrt(1 - ((11 - j) / 12) ** 2) * 9) + squash;
      c.fillStyle = INK;
      c.fillRect(x - half - 1, y - 7 + squash + j, half * 2 + 2, 1);
      c.fillStyle = j < 4 ? "#ffc65c" : j < 8 ? "#f08a2c" : "#c9601f";
      if (j) c.fillRect(x - half, y - 7 + squash + j, half * 2, 1);
    }
    c.fillStyle = INK;
    c.fillRect(x - d, y - 6, 1, 10);
    c.fillStyle = "#fff3c9";
    c.fillRect(x - d * 4 - 1, y - 4, 2, 2);
  }

  private vent(c: Ctx, v: World["vents"][number], dt: number) {
    const on = !v.power || this.world.powered(v.power);
    c.fillStyle = INK;
    c.fillRect(v.x - 11, v.y + 4, 22, 4);
    c.fillStyle = v.power ? POWERS[v.power] : "#b4b8d0";
    c.fillRect(v.x - 10, v.y + 5, 20, 3);
    for (let i = -7; i <= 7; i += 5) {
      c.fillStyle = INK;
      c.fillRect(v.x + i - 1, v.y + 4, 3, 2);
    }
    if (!on) return;
    c.fillStyle = "rgba(190,240,255,.16)";
    c.fillRect(v.x - 13, v.y - v.tall, 26, v.tall + 4);
    for (let i = 0; i < v.tall / 7; i++) {
      const up = (this.t * 90 + i * 7 + (i % 3) * 2) % v.tall;
      const x = v.x + Math.sin(this.t * 3 + i * 2.3) * 9;
      const r = 1.5 + (i % 3);
      disc(c, x, v.y - up, r, "rgba(225,250,255,.7)");
      disc(c, x, v.y - up, r - 1, "rgba(150,220,245,.6)");
    }
    if (Math.random() < dt * 12) this.burst(v.x, v.y - v.tall, 2, ["#ffffff", "#bfeaff"], 35, 10, 60, 0.4);
  }

  /** The two ends of a pair share a colour and a shape. */
  private magicHole(c: Ctx, p: Spot, pair: number) {
    const [main, light] = [["#8a5bff", "#d9a6ff"], ["#1fae8f", "#9ff5dc"]][pair];
    const { t } = this;
    disc(c, p.x, p.y - 1, 12 + Math.sin(t * 3) * 0.8, `${main}40`);
    disc(c, p.x, p.y - 1, 9, INK);
    disc(c, p.x, p.y - 1, 8, main);
    disc(c, p.x, p.y - 1, 5, "#24101f");
    for (let i = 0; i < 9; i++) {
      const a = t * (pair ? -4 : 4) + i * 0.7;
      c.fillStyle = light;
      c.fillRect(Math.round(p.x + Math.cos(a) * (8 - i * 0.8)), Math.round(p.y - 1 + Math.sin(a) * (8 - i * 0.8)), 2, 2);
    }
    for (let i = 0; i <= pair; i++) disc(c, p.x + (pair ? i * 5 - 2 : 0), p.y - 14, 1.5, light);
  }

  /** Bells hang where a jump reaches them. The sign shows which comes next. */
  private tune(c: Ctx) {
    const { world, t } = this;
    const { song } = world.room;
    if (!song) return;
    const dots = (x: number, y: number, note: string) => {
      c.fillStyle = INK;
      const n = Number(note) - 6;
      for (let i = 0; i < n; i++) c.fillRect(Math.round(x - n * 1.5 + 0.5) + i * 3, y, 2, 2);
    };
    for (const b of world.bells) {
      const ringing = b.glow > 0;
      const x = b.x + (ringing ? Math.round(Math.sin(t * 40) * 2) : 0);
      const main = BELLS[b.note];
      if (ringing) disc(c, b.x, b.y, 17, `${main}77`);
      c.fillStyle = "#c79257";
      c.fillRect(b.x, b.y - 18, 1, 11);
      disc(c, b.x, b.y - 18, 2, "#c79257");
      disc(c, x, b.y - 2, 7, INK);
      c.fillStyle = INK;
      c.fillRect(x - 9, b.y + 3, 19, 4);
      disc(c, x, b.y + 7, 2, INK);
      disc(c, x, b.y - 2, 6, ringing ? "#ffffff" : main);
      c.fillStyle = ringing ? "#ffffff" : main;
      c.fillRect(x - 8, b.y + 3, 17, 3);
      dots(x, b.y - 1, b.note);
    }
    const x = song.sign[0] * 16 + 8;
    const y = song.sign[1] * 16 + 8;
    const w = song.notes.length * 13 + 5;
    c.fillStyle = "#8a5632";
    c.fillRect(x - 2, y - 8, 4, 16);
    c.fillStyle = INK;
    c.fillRect(x - w / 2 - 1, y - 25, w + 2, 19);
    c.fillStyle = "#e0a45c";
    c.fillRect(x - w / 2, y - 24, w, 17);
    [...song.notes].forEach((n, i) => {
      const nx = Math.round(x - w / 2 + 9 + i * 13);
      const done = world.sung || i < world.progress;
      disc(c, nx, y - 16, 6, done ? "#ffffff" : INK);
      disc(c, nx, y - 16, 5, BELLS[n]);
      dots(nx, y - 17, n);
      if (!done) return;
      stamp(c, ["....g", "...gg", "g.gg.", "ggg..", ".g..."], { g: "#1f8a3d" }, nx - 1, y - 14);
    });
  }

  private shape(c: Ctx, power: Power, x: number, y: number, on = true) {
    stamp(c, SHAPES[power], { w: on ? "#ffffff" : "#2a1730" }, x - 2, y - 2);
  }
  private switchOn(c: Ctx, s: World["switches"][number]) {
    const colour = POWERS[s.color];
    const pulse = s.on ? 0 : Math.sin(this.t * 4) * 1.5;
    const time = this.world.room.timed?.[s.color];
    if (time) {
      // A clock face that empties.
      const [x, y] = [s.x, s.y - 27];
      disc(c, x, y, 9, INK);
      disc(c, x, y, 8, "#fff6df");
      const left = s.on ? s.left / time : 1;
      for (let i = 0; i < 40 * left; i++) {
        const a = -Math.PI / 2 - (i / 40) * Math.PI * 2;
        for (let r = 1; r < 7; r++) {
          c.fillStyle = s.on && left < 0.35 && this.t % 0.3 < 0.15 ? "#ffffff" : colour;
          c.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r), 1, 1);
        }
      }
      disc(c, x, y, 1, INK);
    }
    if (s.lever) {
      disc(c, s.x, s.y, 12 + pulse, `${colour}33`);
      c.fillStyle = INK;
      c.fillRect(s.x - 8, s.y + 3, 16, 5);
      c.fillStyle = colour;
      c.fillRect(s.x - 7, s.y + 4, 14, 4);
      const lean = s.on ? 1 : -1;
      for (let i = 0; i < 11; i++) {
        c.fillStyle = i % 4 ? "#dfe6f2" : "#9aa6c2";
        c.fillRect(Math.round(s.x - 1 + lean * i * 0.6), s.y + 3 - i, 3, 1);
      }
      disc(c, s.x + lean * 7, s.y - 9, 5, INK);
      disc(c, s.x + lean * 7, s.y - 9, 4, colour);
      this.shape(c, s.color, Math.round(s.x + lean * 7), s.y - 9);
      return;
    }
    const down = s.on ? 3 : 0;
    c.fillStyle = INK;
    c.fillRect(s.x - 9, s.y + 6, 18, 2);
    c.fillStyle = colour;
    c.fillRect(s.x - 7, s.y + 2 + down, 14, 5 - down);
    c.fillStyle = "rgba(255,255,255,.5)";
    c.fillRect(s.x - 7, s.y + 2 + down, 14, 1);
    if (!s.on) {
      disc(c, s.x, s.y - 14 + pulse, 6, INK);
      disc(c, s.x, s.y - 14 + pulse, 5, colour);
      this.shape(c, s.color, s.x, Math.round(s.y - 14 + pulse));
    }
  }

  private door(c: Ctx, d: World["doors"][number], dt: number) {
    if (this.world.room.mole && d.mark === "N") return;
    const was = this.gates.get(d.mark) ?? (d.open ? 1 : 0);
    const open = was + ((d.open ? 1 : 0) - was) * Math.min(1, dt * 9);
    this.gates.set(d.mark, open);
    const x0 = Math.min(...d.tiles.map((q) => q.x)) - 8;
    const x1 = Math.max(...d.tiles.map((q) => q.x)) + 8;
    const y0 = Math.min(...d.tiles.map((q) => q.y)) - 8;
    const y1 = Math.max(...d.tiles.map((q) => q.y)) + 8;
    const h = Math.round((y1 - y0) * (1 - open));
    if (h < 2) return;
    const locked = d.mark === "H";
    const main = locked ? "#b57b45" : d.needs.length > 1 ? "#cfc6e6" : POWERS[d.needs[0]];
    c.fillStyle = INK;
    c.fillRect(x0, y0, x1 - x0, h);
    c.fillStyle = main;
    c.fillRect(x0 + 2, y0, x1 - x0 - 4, h - 2);
    c.fillStyle = "rgba(255,255,255,.35)";
    c.fillRect(x0 + 2, y0, 2, h - 2);
    c.fillStyle = "rgba(40,10,40,.25)";
    for (let y = 7; y < h - 2; y += 8) c.fillRect(x0 + 2, y0 + y, x1 - x0 - 4, 1);
    if (h < 14) return;
    const mid = Math.round((x0 + x1) / 2);
    if (locked) {
      disc(c, mid, y0 + h / 2 - 2, 5, "#ffd34d");
      disc(c, mid, y0 + h / 2 - 3, 1.5, INK);
      c.fillStyle = INK;
      c.fillRect(mid - 1, y0 + h / 2 - 2, 2, 4);
    } else d.needs.forEach((p, i) => {
      const y = Math.round(y0 + (h * (i + 1)) / (d.needs.length + 1));
      const on = this.world.powered(p);
      disc(c, mid, y, 5, INK);
      disc(c, mid, y, 4, POWERS[p]);
      this.shape(c, p, mid, y, on || d.needs.length === 1);
    });
  }

  private cannon(c: Ctx, k: World["cannons"][number]) {
    // A turnip, pointing the way it fires.
    const far = Math.hypot(k.vx, k.vy);
    const [dx, dy] = [k.vx / far, k.vy / far];
    const loaded = this.world.worms.some((w) => w.mode === "load" && w.cannon === k);
    const shake = loaded ? Math.sin(this.t * 60) : 0;
    for (const [grow, main, tip] of [[1.3, INK, INK], [0, "#f7eef7", "#c56bb5"]] as const) {
      disc(c, k.x + shake, k.y - 1, 9 + grow, main);
      for (let i = 3; i <= 15; i += 2) disc(c, k.x + dx * i + shake, k.y - 1 + dy * i, 6 + grow, i > 9 ? tip : main);
    }
    disc(c, k.x + dx * 17 + shake, k.y - 1 + dy * 17, 4, "#4d1f4a");
    stamp(c, ["g.g.g", ".ggg.", "..g.."], { g: "#5cc34a" }, k.x - dx * 12 - 2, k.y + 3);
  }

  private rails(c: Ctx) {
    const { cart } = this.world;
    if (!cart) return;
    for (let i = 1; i < cart.path.length; i++) {
      const [a, b] = [cart.path[i - 1], cart.path[i]];
      const n = Math.round(Math.hypot(b.x - a.x, b.y - a.y));
      for (let j = 0; j < n; j++) {
        const x = Math.round(a.x + ((b.x - a.x) * j) / n);
        const y = Math.round(a.y + ((b.y - a.y) * j) / n) + 7;
        c.fillStyle = j % 8 < 3 ? "#8a5632" : "#b4b8d0";
        c.fillRect(x, y, 1, j % 8 < 3 ? 4 : 2);
        if (j % 40 === 0 && a.y < 140) {
          c.fillStyle = "#8a563299";
          c.fillRect(x, y + 3, 2, 12);
        }
      }
    }
  }
  private cart(c: Ctx, k: NonNullable<World["cart"]>) {
    const x = Math.round(k.x);
    const y = Math.round(k.y + (k.state === "going" ? Math.sin(this.t * 40) * 0.6 : 0));
    const ready = !k.power || this.world.powered(k.power);
    c.fillStyle = INK;
    c.fillRect(x - 14, y - 5, 28, 11);
    c.fillStyle = ready ? "#e8743b" : "#8b8fae";
    c.fillRect(x - 13, y - 4, 26, 8);
    c.fillStyle = "rgba(255,255,255,.4)";
    c.fillRect(x - 13, y - 4, 26, 2);
    for (const s of [-8, 8]) {
      disc(c, x + s, y + 5, 3.6, INK);
      disc(c, x + s, y + 5, 2, "#dfe6f2");
    }
    if (k.power) {
      disc(c, x, y, 3.6, POWERS[k.power]);
      this.shape(c, k.power, x, y, ready);
    }
  }

  private mole(c: Ctx) {
    const gate = this.world.doors.find((d) => d.mark === "N")!;
    const x = gate.tiles[1].x;
    const free = gate.open;
    const at = this.gates.get("mole") ?? 0;
    const up = at + ((free ? 1 : 0) - at) * 0.06;
    this.gates.set("mole", up);
    // Once free he pops up on top of the ledge and dances.
    const y = gate.tiles[4].y + 2 - up * 62 + (free ? -Math.abs(Math.sin(this.t * 7)) * 5 : 0);
    const wob = free ? Math.sin(this.t * 7) * 3 : Math.sin(this.t * 14) * 0.8;
    disc(c, x + wob, y + 4, 22, INK);
    disc(c, x + wob, y + 4, 21, "#6b5a80");
    disc(c, x + wob, y + 12, 13, "#a08db3");
    disc(c, x + wob, y - 8, 15, "#7d6a94");
    disc(c, x + wob - 1, y - 4, 7, "#f2b7c0");
    disc(c, x + wob - 1, y - 6, 4, "#ff7f98");
    for (const s of [-1, 1]) {
      disc(c, x + wob + s * 7, y - 13, 2, INK);
      disc(c, x + wob + s * 19, y + 7 - (free ? 10 : 0), 5, "#f2b7c0");
      if (!free) {
        // Worried eyebrows.
        c.fillStyle = INK;
        c.fillRect(Math.round(x + wob + s * 8) - 2, Math.round(y - 18), 4, 1);
      }
    }
    c.fillStyle = INK;
    c.fillRect(Math.round(x + wob) - 3, Math.round(y + 3), 6, free ? 3 : 1);
    if (!free) (["red", "blue", "gold"] as const).forEach((p, i) => {
      const lx = x - 14 + i * 14;
      const ly = gate.tiles[0].y - 34;
      const on = this.world.powered(p);
      disc(c, lx, ly, 7, INK);
      disc(c, lx, ly, 6, on ? POWERS[p] : "#7a6d86");
      this.shape(c, p, lx, ly, on);
    });
  }

  private ladybird(c: Ctx, x: number, y: number) {
    const flap = Math.sin(this.t * 60) > 0 ? 4 : 2;
    disc(c, x - 5, y - 4 - flap, 3, "rgba(255,255,255,.8)");
    disc(c, x + 5, y - 4 - flap, 3, "rgba(255,255,255,.8)");
    disc(c, x, y - 3, 6, INK);
    disc(c, x, y - 3, 5, "#ff5a5a");
    c.fillStyle = INK;
    c.fillRect(Math.round(x), Math.round(y) - 8, 1, 10);
    for (const [dx, dy] of [[-3, -4], [3, -4], [-2, -1], [2, -1]]) c.fillRect(Math.round(x + dx), Math.round(y + dy), 1, 1);
  }

  private pool(c: Ctx) {
    for (const w of this.water) {
      c.fillStyle = this.world.room.at.S ? "rgba(70,170,230,.28)" : "rgba(52,140,220,.62)";
      const drop = w.top ? 3 : 0;
      c.fillRect(w.x, w.y + drop, w.w, CELL - drop);
      if (!w.top) continue;
      for (let x = 0; x < w.w; x++) {
        const y = Math.round(Math.sin((w.x + x) / 9 + this.t * 2.4) * 1.2);
        c.fillStyle = "#c8f0ff";
        c.fillRect(w.x + x, w.y + 2 + y, 1, 1);
        c.fillStyle = "rgba(90,175,240,.8)";
        c.fillRect(w.x + x, w.y + 3 + y, 1, 1);
      }
    }
  }

  private dark(c: Ctx) {
    const n = this.night;
    n.globalCompositeOperation = "source-over";
    n.clearRect(0, 0, ROOM_W, ROOM_H);
    n.fillStyle = "rgba(12,8,36,.76)";
    n.fillRect(0, 0, ROOM_W, ROOM_H);
    n.globalCompositeOperation = "destination-out";
    const glow = (s: Spot, r: number) => {
      const flicker = Math.sin(this.t * 3 + s.x) * 1.5;
      disc(n, s.x, s.y, r + 14 + flicker, "rgba(0,0,0,.4)");
      disc(n, s.x, s.y, r + flicker, "rgba(0,0,0,.6)");
      disc(n, s.x, s.y, r * 0.72, "rgba(0,0,0,1)");
    };
    const { world } = this;
    for (const w of world.worms) glow(w, w.lamp ? 82 : 34);
    if (world.baby) glow(world.baby, 26);
    for (const f of world.flowers) glow(f, f.open > 0 ? 30 : 7);
    for (const s of world.switches) glow(s, 15);
    for (const s of world.stands) glow(s, 20);
    for (const g of world.gems) if (!g.taken) glow(g, 9);
    for (const s of world.room.at.s ?? []) glow(s, 18);
    if (world.room.mole) glow({ x: world.doors[0].tiles[1].x, y: world.doors[0].tiles[0].y }, 46);
    c.drawImage(n.canvas, 0, 0);
  }

  private firefly(c: Ctx, dt: number) {
    const { t, lead } = this;
    const home = this.world.worms[0] ?? { x: -40, y: 40 };
    if (!lead) {
      this.fly = { x: home.x - 260, y: -30 };
      return;
    }
    // It loops between the worm and the thing to try next.
    const k = Math.min(1, ((t * 0.45) % 1) * 1.6);
    const s = k * k * (3 - 2 * k);
    const x = home.x + (lead.x - home.x) * s;
    const y = home.y - 16 + (lead.y - 14 - home.y + 16) * s - Math.sin(s * Math.PI) * 18;
    const pull = 1 - Math.exp(-dt * 7);
    this.fly.x += (x - this.fly.x) * pull;
    this.fly.y += (y + Math.sin(t * 9) * 3 - this.fly.y) * pull;
    if (Math.random() < dt * 30) this.bits.push({ ...this.fly, vx: 0, vy: 6, life: 0.7, colour: "#f4ff9a", size: 1, weight: 0 });
    disc(c, this.fly.x, this.fly.y, 9, "rgba(240,255,130,.22)");
    disc(c, this.fly.x, this.fly.y, 5, "rgba(240,255,130,.4)");
    disc(c, this.fly.x, this.fly.y, 2, "#fdffd0");
    if (k === 1) stamp(c, [".yyyyy.", "y.....y", "y.....y", "y.....y", ".yyyyy."].map((r) => r), { y: "#f4ff9a" }, lead.x - 3, lead.y - 24);
  }

  private burrow(c: Ctx, home: Home) {
    const { t, world } = this;
    const lit = (home.saved + 4) / (home.babies + 4);
    drawLights(c, t, 58, 90, 550, lit);
    drawLights(c, t + 3, 182, 60, 540, lit);
    const colours = ["#6cc344", "#45cf95", "#ec9235", "#8f7bcb", "#ea9062", "#ffd34d", "#9bdcf7", "#38b6e8", "#f0a030", "#c7c3de"];
    (world.room.at.p ?? []).forEach((p, i) => {
      const open = i < home.open;
      const y = p.y - 2;
      disc(c, p.x, y, 17, INK);
      disc(c, p.x, y, 15.5, open ? colours[i] : "#7b6a68");
      disc(c, p.x, y, 12, "#24101f");
      if (open) {
        for (let j = 0; j < 3; j++) disc(c, p.x + Math.cos(t * 1.5 + j * 2.1) * 7, y + Math.sin(t * 1.5 + j * 2.1) * 7, 1.4, colours[i]);
        number(c, i + 1, p.x, y - 3, "#ffffff");
        for (let j = 0; j < 3; j++) disc(c, p.x - 7 + j * 7, y - 24, 2.4, j < home.perLevel[i] ? "#38d6c4" : "#2a1730");
      } else for (const [dx, dy, r] of [[-5, 5, 6], [5, 6, 5], [0, -2, 7], [-6, -5, 4], [7, -3, 4]]) {
        disc(c, p.x + dx, y + dy, r, "#5d6086");
        disc(c, p.x + dx - 1, y + dy - 1, r - 1.5, "#8b8fae");
      }
      // A light bounces over the newest tunnel.
      if (i === home.open - 1 && home.saved < home.babies) stamp(c, ["yyyyyyy", ".yyyyy.", "..yyy..", "...y..."], { y: "#ffe27a" }, p.x - 3, y - 36 + Math.sin(t * 5) * 3);
    });
    (world.room.at.h ?? []).forEach((h, i) => {
      const won = home.gems >= (i + 1) * GEMS_PER_HAT;
      c.fillStyle = "#a0733d";
      c.fillRect(h.x - 1, h.y - 34, 1, won ? 27 : 20);
      if (won) put(c, HATS[PRIZE_HATS[i]], h.x, h.y - 3 + Math.sin(t * 2 + i));
      else {
        // The gems still needed for this hat.
        put(c, GEM, h.x - 5, h.y - 8);
        number(c, (i + 1) * GEMS_PER_HAT, h.x + 6, h.y - 10, "#fff6df");
      }
    });
    for (let i = 0; i < home.saved; i++) {
      // The babies potter about at home.
      const wide = 90 + (i % 3) * 40;
      const k = t * (0.12 + (i % 4) * 0.03) + i * 0.7;
      const x = 100 + ((i * 67) % 380) + (Math.abs((k % 2) - 1) - 0.5) * wide;
      drawBaby(c, x, 235, t + i, i, k % 2 < 1 ? -1 : 1, i % 5 === Math.floor(t / 2) % 5);
    }
  }

  private drawCurtain(c: Ctx) {
    if (this.curtain >= 1) return;
    const r = this.curtain * 760;
    c.fillStyle = "#24101f";
    for (let y = -TOP; y < ROOM_H; y++) {
      const dy = y - this.curtainAt.y;
      const half = Math.abs(dy) < r ? Math.round(Math.sqrt(r * r - dy * dy)) : 0;
      const x = Math.round(this.curtainAt.x);
      c.fillRect(0, y, x - half, 1);
      c.fillRect(x + half, y, ROOM_W, 1);
    }
  }
}
