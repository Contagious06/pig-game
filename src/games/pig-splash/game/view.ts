import { TILE } from "./level";
import { drawFriend } from "./animals";
import { drawBackground, drawGround } from "./scenery";
import {
  INK, PUDDLE_COLOURS, RAINBOW, drawBubble, drawButterfly, drawDuck, drawGoal, drawGrumpy, drawMushroom, drawPickup, drawPig, drawProp, drawPuddle,
  drawRescue, drawTrampoline, drawVehicle, drawWelly, ellipse, hash, heart, rainbowArc, rounded, star, type Ctx, type Look, type PigKind,
} from "./sprites";
import type { GameEvent, Player, World } from "./world";

export interface Cast {
  pig: PigKind;
  look: Look;
  /** What this player presses, for the picture hints. */
  hint: { move: string; jump: string; action: string } | null;
}
export interface Camera {
  x: number;
  y: number;
  zoom: number;
}

type Kind = "blob" | "heart" | "star" | "spark" | "bubble" | "ring" | "note" | "confetti";
interface Particle {
  kind: Kind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  g: number;
  r: number;
  col: string;
  life: number;
  max: number;
  rot: number;
}
const rand = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T,>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)];
const PASTEL = ["#ff7eb0", "#ffd93b", "#8fe3ff", "#c9a5ff", "#ffffff"];

/** Everything in the level except the players. Also used by the level designer. */
export function drawScene(c: Ctx, w: World, t: number, x0: number, x1: number, pigsAndCars?: () => void, editing = false) {
  const theme = w.level.theme;
  const seen = (x: number, pad = 160) => x > x0 - pad && x < x1 + pad;
  for (const p of w.props) if (p.type !== "T" && seen(p.x)) drawProp(c, p.type, p.x, p.y, theme, t, p.col);
  drawGround(c, w.rows, theme, Math.floor(x0 / TILE) - 1, Math.ceil(x1 / TILE) + 1, t, w.helperCols);
  if (seen(w.goal.x, 420) && (!editing || w.rows.some((r) => r.includes("M")))) drawGoal(c, w.goal.x, w.goal.y, t, w.phase === "play" ? 0 : Math.max(0, 1 - (w.finaleT % 0.75)));
  for (const p of w.puddles) if (seen((p.x0 + p.x1) / 2, 500)) drawPuddle(c, p.type, p.x0, p.x1, p.y, t, p.wobble, p.splashed, p.note);
  for (const m of w.mushrooms) if (seen(m.x)) drawMushroom(c, m.x, m.y, m.t, t);
  for (const p of w.props) if (p.type === "T" && seen(p.x)) drawTrampoline(c, p.x, p.y, t);
  for (const f of w.friends) if (seen(f.x)) drawFriend(c, f.type, f.x, f.y, f.met ? f.t : t, f.met, t);
  for (const m of w.mummies) if (seen(m.x)) drawDuck(c, m.x, m.y, t, true, -1, m.t > 0, theme);
  for (const g of w.grumpies) if (seen(g.x)) drawGrumpy(c, g.x, g.y, theme, g.t, g.cheered);
  for (const k of w.pickups) if (!k.taken && seen(k.x)) drawPickup(c, k.type, k.x, k.y, t);
  if (pigsAndCars) pigsAndCars();
  else for (const v of w.vehicles) if (seen(v.x)) drawVehicle(c, v, t, 0, () => {});
  for (const d of w.ducklings) if (seen(d.x)) drawDuck(c, d.x, d.y, d.t, false, d.leader && !d.home ? d.leader.facing : 1, d.home, theme);
}

export class GameView {
  cam: Camera = { x: 0, y: 0, zoom: 1 };
  private parts: Particle[] = [];
  private shake = 0;
  private flash = 0;
  private trails = new Map<number, { x: number; y: number; on: boolean }[]>();
  private meter = 0;
  private bump = { hearts: 0, wellies: 0, rainbow: 0 };
  private learnt = new Map<number, { move: boolean; jump: boolean; fly: number }>();
  /** Screen pixels for each world pixel before zooming. */
  scale = 1;
  viewW = 1280;
  viewH = 720;
  private t = 0;
  private settled = false;

  constructor(private canvas: HTMLCanvasElement, private world: World, private calm: boolean) {}

  resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = this.canvas.clientWidth;
    const h = this.canvas.clientHeight;
    if (!w || !h) return;
    const pw = Math.round(w * dpr);
    const ph = Math.round(h * dpr);
    if (this.canvas.width !== pw || this.canvas.height !== ph) {
      this.canvas.width = pw;
      this.canvas.height = ph;
    }
    this.scale = Math.min(h / 720, w / 960);
    this.viewW = w / this.scale;
    this.viewH = h / this.scale;
  }

  /** Where a world point is on the page, in CSS pixels from the canvas corner. */
  toScreen(x: number, y: number) {
    const z = this.cam.zoom * this.scale;
    return { x: (x - this.cam.x) * z + (this.viewW * this.scale) / 2, y: (y - this.cam.y) * z + (this.viewH * this.scale) / 2, z };
  }

  // ---- particles -------------------------------------------------------------------

  private add(kind: Kind, x: number, y: number, o: Partial<Particle> = {}) {
    if (this.parts.length > (this.calm ? 160 : 620)) return;
    const max = o.max ?? rand(0.5, 1);
    this.parts.push({ kind, x, y, vx: 0, vy: 0, g: 0, r: 6, col: "#fff", rot: rand(0, 6), ...o, life: max, max });
  }
  private burst(kind: Kind, n: number, x: number, y: number, speed: number, o: Partial<Particle> = {}, cols: readonly string[] = PASTEL) {
    const count = this.calm ? Math.ceil(n / 3) : n;
    for (let i = 0; i < count; i++) {
      const a = rand(0, Math.PI * 2);
      const v = rand(0.35, 1) * speed;
      this.add(kind, x, y, { vx: Math.cos(a) * v, vy: Math.sin(a) * v, col: pick(cols), r: rand(5, 10), max: rand(0.45, 0.95), ...o });
    }
  }

  onEvent(e: GameEvent) {
    const { x, y } = e;
    switch (e.type) {
      case "splash": {
        const [a, b, l] = PUDDLE_COLOURS[e.puddle];
        const cols = e.puddle === "r" ? RAINBOW : e.puddle === "n" ? [RAINBOW[e.note % 6], l] : [a, b, l];
        const n = this.calm ? 7 : Math.round(10 + e.size * 20);
        for (let i = 0; i < n; i++) {
          const side = rand(-1, 1);
          this.add("blob", x + side * 26, y - 4, { vx: side * rand(120, 420) * e.size, vy: -rand(180, 640) * (0.5 + e.size * 0.6) * (1 - Math.abs(side) * 0.4), g: 1700, r: rand(3, 9) * (0.7 + e.size * 0.5), col: pick(cols), max: rand(0.5, 0.95) });
        }
        this.add("ring", x, y + 4, { r: 60 + e.size * 80, col: l, max: 0.5 });
        if (e.first) {
          this.bump.rainbow = 1;
          this.burst("heart", 5, x, y - 40, 210, { g: -100, r: 8 }, ["#ff4f86", "#ff8fbd"]);
        }
        if (e.puddle === "n") this.add("note", x, y - 50, { vy: -120, r: 26, col: RAINBOW[e.note % 6], max: 1 });
        if (e.puddle === "r") this.burst("star", 12, x, y - 40, 340, { g: 200 }, RAINBOW);
        if (e.puddle === "u") this.burst("bubble", 9, x, y - 30, 190, { g: -240 });
        if (!this.calm) this.shake = Math.max(this.shake, e.size > 0.75 ? 5 * e.size : 0);
        break;
      }
      case "giantSplash":
        for (let i = 0; i < (this.calm ? 24 : 110); i++) {
          const side = rand(-1, 1);
          this.add("blob", x + side * 90, y - 6, { vx: side * rand(100, 760), vy: -rand(400, 1350) * (1 - Math.abs(side) * 0.35), g: 1500, r: rand(5, 19), col: pick(i % 4 ? PUDDLE_COLOURS.m : RAINBOW), max: rand(0.9, 1.9) });
        }
        this.burst("heart", 26, x, y - 90, 620, { g: 260, r: 14, max: 1.6 }, ["#ff4f86", "#ff8fbd", "#fff"]);
        this.burst("star", 22, x, y - 90, 700, { g: 260, r: 13, max: 1.6 }, RAINBOW);
        this.add("ring", x, y, { r: 380, col: "#fff", max: 0.7 });
        if (!this.calm) {
          this.shake = 17;
          this.flash = 0.55;
        }
        break;
      case "heart":
        this.bump.hearts = 1;
        this.burst("heart", 5, x, y, 150, { r: 6 }, ["#ff4f86", "#ffb0cc"]);
        break;
      case "star":
        this.bump.hearts = 1;
        this.burst("star", 14, x, y, 270, {}, ["#ffd93b", "#fff"]);
        break;
      case "welly":
        this.bump.wellies = 1;
        this.burst("star", 26, x, y, 420, { g: 180, max: 1.1 }, ["#ffd93b", "#fff", "#ffb13b"]);
        this.add("ring", x, y, { r: 130, col: "#ffe98a", max: 0.6 });
        break;
      case "swim":
        this.burst("bubble", 4, x, y, 90, { g: -160, r: rand(4, 9), max: 0.8 });
        break;
      case "greet":
      case "cheer":
      case "home":
        this.bump.hearts = 1;
        this.burst("heart", 18, x, y, 300, { g: -60, r: 11, max: 1.2 }, ["#ff4f86", "#ff8fbd", "#fff"]);
        break;
      case "duckling":
        this.burst("heart", 6, x, y - 20, 160, { g: -80 }, ["#ff8fbd"]);
        break;
      case "boing":
        this.add("ring", x, y, { r: 70, col: "#fff", max: 0.35 });
        this.burst("spark", 8, x, y, 240);
        break;
      case "jump":
      case "land":
        for (let i = 0; i < 4; i++) this.add("spark", x + rand(-16, 16), y - 3, { vx: rand(-90, 90), vy: rand(-50, -10), r: rand(3, 6), col: "rgba(255,255,255,0.85)", max: 0.35 });
        break;
      case "pop":
      case "friendBubble":
        this.burst("bubble", 12, x, y, 230, { max: 0.6 });
        break;
      case "enter":
      case "exit":
      case "return":
      case "bridge":
        this.burst("star", 14, x, y, 260);
        break;
      case "fun":
        this.burst("heart", 5, x, y - 20, 170, { g: -120 }, ["#ff4f86", "#ffd93b", "#a77bff"]);
        break;
      case "honk":
        this.add("note", x + 40, y - 90, { vy: -100, vx: 30, r: 26, col: pick(RAINBOW), max: 0.8 });
        break;
      case "bump":
        this.burst("star", 6, x, y, 200, { r: 7 }, ["#ffd93b"]);
        break;
    }
  }

  // ---- camera ------------------------------------------------------------------------

  private follow(dt: number) {
    const w = this.world;
    const { viewW, viewH } = this;
    let tx: number;
    let ty: number;
    let tz = 1;
    if (w.phase !== "play") {
      tx = w.goal.x;
      ty = w.goal.y - 235;
      tz = Math.min(1, viewW / 1250, viewH / 730);
    } else {
      const ps = w.players;
      const look = (p: Player) => p.facing * Math.min(130, Math.abs(p.vehicle ? p.vehicle.vx : p.vx) * 0.32);
      const x0 = Math.min(...ps.map((p) => p.x));
      const x1 = Math.max(...ps.map((p) => p.x));
      const y0 = Math.min(...ps.map((p) => p.y));
      const y1 = Math.max(...ps.map((p) => Math.min(p.y, w.height - 60)));
      tx = (x0 + x1) / 2 + ps.reduce((s, p) => s + look(p), 0) / Math.max(1, ps.length) + (ps.length === 1 ? 60 : 0);
      ty = (y0 + y1) / 2 - 70;
      tz = Math.max(0.52, Math.min(1, viewW / (x1 - x0 + 620), viewH / (y1 - y0 + 420)));
      if (ps.some((p) => p.vehicle)) tz = Math.min(tz, 0.88);
    }
    const k = this.settled ? 1 - Math.exp(-dt * 5) : 1;
    this.cam.zoom += (tz - this.cam.zoom) * (this.settled ? 1 - Math.exp(-dt * 2.4) : 1);
    const halfW = viewW / 2 / this.cam.zoom;
    const halfH = viewH / 2 / this.cam.zoom;
    tx = w.width > halfW * 2 ? Math.max(halfW, Math.min(w.width - halfW, tx)) : w.width / 2;
    ty = Math.min(w.height + 20 - halfH, ty);
    this.cam.x += (tx - this.cam.x) * k;
    this.cam.y += (ty - this.cam.y) * (this.settled ? 1 - Math.exp(-dt * 3.6) : 1);
    this.cam.x = w.width > halfW * 2 ? Math.max(halfW, Math.min(w.width - halfW, this.cam.x)) : w.width / 2;
    this.settled = true;
  }

  // ---- drawing --------------------------------------------------------------------------

  draw(dt: number, cast: Map<number, Cast>) {
    this.t += dt;
    const { t, world: w, viewW, viewH } = this;
    this.follow(dt);
    const c = this.canvas.getContext("2d")!;
    const px = (this.canvas.width / this.viewW);
    c.setTransform(px, 0, 0, px, 0, 0);
    drawBackground(c, w.level.theme, this.cam.x - viewW / 2, this.cam.y - w.height + viewH / 2, viewW, viewH, t, this.meter, this.calm);
    this.meter += (w.rainbow - this.meter) * (1 - Math.exp(-dt * 3));

    this.shake *= Math.exp(-dt * 7);
    const z = this.cam.zoom;
    c.save();
    c.translate(viewW / 2 + Math.sin(t * 71) * this.shake, viewH / 2 + Math.cos(t * 83) * this.shake);
    c.scale(z, z);
    c.translate(-this.cam.x, -this.cam.y);
    const x0 = this.cam.x - viewW / 2 / z;
    const x1 = this.cam.x + viewW / 2 / z;
    drawScene(c, w, t, x0, x1, () => {
      this.drawTrails(c, dt, cast);
      for (const v of w.vehicles) {
        const lifted = v.rescue > 0;
        drawVehicle(c, v, t, v.riders.length, (sx, sy, i) => {
          const p = v.riders[i];
          const who = p && cast.get(p.id);
          if (who) drawPig(c, sx, sy + 6, who.pig, who.look, { t: t + p.id, run: 0, moving: false, grounded: true, vy: 0, squash: v.squash * 0.5, facing: 1, mud: p.mud, sitting: true }, 0.8);
        });
        if (lifted) drawRescue(c, v.x, v.y - 48, 88, t);
      }
      for (const p of w.players.slice().reverse()) {
        const who = cast.get(p.id);
        if (!who || p.state === "ride") continue;
        const dancing = w.phase !== "play" && p.t > 1.9;
        const held = p.state === "rescue" || p.state === "friendBubble" || p.bubble > 0;
        drawPig(c, p.x, p.y, who.pig, who.look, {
          t: t + p.id * 1.3, run: p.run, moving: Math.abs(p.vx) > 30, grounded: p.grounded || dancing || held, vy: p.vy, squash: p.squash, facing: p.facing, mud: p.mud,
          mood: dancing ? "dance" : p.state === "rescue" ? "wow" : p.idle > 6 ? (Math.floor(p.idle / 3) % 2 ? "dance" : "happy") : undefined,
          spin: p.fun > 0 ? (1 - p.fun / 0.7) * Math.PI * 2 : w.phase !== "play" && p.t > 0 && p.t < 1.9 ? p.t * 6.6 : 0, glow: p.rainbow,
        });
        if (p.state === "rescue") drawRescue(c, p.x, p.y - 36, 56, t);
        else if (held) drawBubble(c, p.x, p.y - 36, 56, t);
      }
    });
    this.drawParticles(c, dt);
    if (w.phase === "play") this.drawHints(c, cast);
    c.restore();
    if (this.flash > 0.01) {
      c.fillStyle = `rgba(255,255,255,${this.flash})`;
      c.fillRect(0, 0, viewW, viewH);
      this.flash *= Math.exp(-dt * 6);
    }
    this.drawHud(c, dt);
  }

  private drawTrails(c: Ctx, dt: number, cast: Map<number, Cast>) {
    for (const p of this.world.players) {
      const who = cast.get(p.id);
      if (!who) continue;
      const v = p.vehicle;
      const unicorn = v?.type === "U" && v.riders[0] === p;
      const moving = unicorn ? Math.abs(v.vx) + Math.abs(v.vy) > 120 : !v && p.state === "normal" && Math.abs(p.vx) + (p.grounded ? 0 : Math.abs(p.vy)) > 150;
      const style = who.look.trail;
      const ribbon = unicorn || p.rainbow > 0 || style === "rainbow";
      let line = this.trails.get(p.id);
      if (!line) this.trails.set(p.id, (line = []));
      line.push({ x: unicorn ? v.x - v.facing * 60 : p.x, y: unicorn ? v.y - 38 : p.y - 26, on: ribbon && moving });
      const max = unicorn ? 46 : 26;
      while (line.length > max) line.shift();
      if (ribbon && line.length > 2) {
        c.lineJoin = "round";
        c.lineCap = "butt";
        for (let i = 1; i < line.length; i++) {
          const a = line[i - 1];
          const b = line[i];
          if (!a.on || !b.on || Math.hypot(a.x - b.x, a.y - b.y) > 90) continue;
          c.globalAlpha = (i / line.length) * 0.75;
          RAINBOW.forEach((col, k) => {
            const off = (k - 2.5) * (unicorn ? 7 : 5);
            c.beginPath();
            c.moveTo(a.x - Math.sign(b.x - a.x), a.y + off);
            c.lineTo(b.x + Math.sign(b.x - a.x), b.y + off);
            c.lineWidth = unicorn ? 7.4 : 5.4;
            c.strokeStyle = col;
            c.stroke();
          });
        }
        c.globalAlpha = 1;
      }
      if (moving && !v && Math.random() < dt * (this.calm ? 6 : 17)) {
        if (style === "hearts") this.add("heart", p.x - p.facing * 20, p.y - rand(8, 46), { vy: -30, r: rand(5, 9), col: pick(["#ff4f86", "#ff8fbd", "#ffc2d9"]), max: 0.8 });
        if (style === "stars") this.add("star", p.x - p.facing * 20, p.y - rand(8, 46), { vy: -20, r: rand(6, 11), col: pick(["#ffd93b", "#fff3a8", "#ffb13b"]), max: 0.8 });
        if (style === "bubbles") this.add("bubble", p.x - p.facing * 20, p.y - rand(8, 46), { vy: -70, r: rand(5, 11), max: 1 });
      }
    }
  }

  private drawParticles(c: Ctx, dt: number) {
    this.parts = this.parts.filter((p) => (p.life -= dt) > 0);
    for (const p of this.parts) {
      p.vy += p.g * dt;
      if (!p.g) {
        p.vx *= Math.exp(-dt * 3);
        p.vy *= Math.exp(-dt * 3);
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += dt * 3;
      const k = p.life / p.max;
      c.globalAlpha = Math.min(1, k * 2.2);
      c.fillStyle = p.col;
      if (p.kind === "blob") {
        const s = Math.min(1.7, 1 + Math.hypot(p.vx, p.vy) / 1300);
        ellipse(c, p.x, p.y, p.r * s * Math.min(1, k * 2), (p.r / s) * Math.min(1, k * 2), Math.atan2(p.vy, p.vx));
        c.fill();
      } else if (p.kind === "ring") {
        const r = p.r * (1 - k * k);
        ellipse(c, p.x, p.y, r, r * 0.4);
        c.lineWidth = 7 * k;
        c.strokeStyle = p.col;
        c.stroke();
      } else if (p.kind === "bubble") {
        ellipse(c, p.x, p.y, p.r, p.r);
        c.fillStyle = "rgba(190,238,255,0.35)";
        c.fill();
        c.lineWidth = 2;
        c.strokeStyle = "#fff";
        c.stroke();
      } else if (p.kind === "note") {
        c.font = `800 ${p.r * 1.5}px 'Baloo 2', sans-serif`;
        c.textAlign = "center";
        c.lineWidth = 6;
        c.lineJoin = "round";
        c.strokeStyle = "#fff";
        c.strokeText("♪", p.x, p.y);
        c.fillText("♪", p.x, p.y);
      } else {
        if (p.kind === "heart") heart(c, p.x, p.y, p.r * Math.min(1, k * 1.8));
        else if (p.kind === "star") star(c, p.x, p.y, p.r * 1.25 * Math.min(1, k * 1.8), p.rot);
        else ellipse(c, p.x, p.y, p.r * k, p.r * k);
        c.fill();
      }
    }
    c.globalAlpha = 1;
  }

  /** Picture hints: which button to press, until the player has done it once. */
  private drawHints(c: Ctx, cast: Map<number, Cast>) {
    const w = this.world;
    for (const p of w.players) {
      const hint = cast.get(p.id)?.hint;
      let k = this.learnt.get(p.id);
      if (!k) this.learnt.set(p.id, (k = { move: false, jump: false, fly: 0 }));
      if (Math.abs(p.vehicle ? p.vehicle.vx : p.vx) > 120) k.move = true;
      if (!p.grounded && p.vy < -300 && p.state === "normal") k.jump = true;
      if (p.vehicle ? "HS".includes(p.vehicle.type) && p.vehicle.riders[0] === p && p.vehicle.vy < -200 : w.swim && p.vy < -150) k.fly += 1 / 60;
      if (hint && p.state !== "rescue" && p.state !== "friendBubble") {
        const flying = k.fly < 0.7 && (p.vehicle ? "HS".includes(p.vehicle.type) && p.vehicle.riders[0] === p : w.swim && k.move);
        const near = !p.vehicle && w.vehicles.some((v) => v.done && Math.abs(v.x - p.x) < 90 && Math.abs(v.y - p.y) < 100);
        const text = flying ? hint.jump : !k.move && this.t > 0.8 ? hint.move : !p.vehicle && !w.swim && !k.jump && k.move && w.time > 2 ? hint.jump : near ? hint.action : null;
        if (text) speech(c, p.x, p.y - (p.vehicle ? 165 : 112) + Math.sin(this.t * 5) * 5, text, flying ? "up" : undefined);
      }
      if (p.idle > 10 && p.state === "normal") {
        const a = (this.t * 0.55) % 1;
        c.globalAlpha = Math.sin(a * Math.PI);
        drawButterfly(c, p.x + 60 + a * 330, p.y - 100 + Math.sin(a * 12) * 26, this.t);
        c.globalAlpha = 1;
      }
    }
  }

  private drawHud(c: Ctx, dt: number) {
    const w = this.world;
    const { viewW, t } = this;
    const b = this.bump;
    b.hearts = Math.max(0, b.hearts - dt * 4);
    b.wellies = Math.max(0, b.wellies - dt * 2.5);
    b.rainbow = Math.max(0, b.rainbow - dt * 2.5);
    c.lineJoin = "round";
    // Hearts
    rounded(c, 18, 18, 142, 54, 27);
    c.fillStyle = "rgba(255,255,255,0.9)";
    c.fill();
    c.lineWidth = 3.5;
    c.strokeStyle = INK;
    c.stroke();
    heart(c, 48, 45, 16 * (1 + b.hearts * 0.35));
    c.fillStyle = "#ff4f86";
    c.fill();
    c.lineWidth = 3;
    c.stroke();
    c.font = "800 32px 'Baloo 2', sans-serif";
    c.textAlign = "left";
    c.textBaseline = "middle";
    c.fillStyle = INK;
    c.fillText(String(w.hearts), 78, 48);
    c.textBaseline = "alphabetic";
    // Golden wellies
    for (let i = 0; i < w.totalWellies; i++) {
      const latest = i === w.wellies - 1;
      drawWelly(c, 192 + i * 44, 66 - (latest ? b.wellies * 12 : 0), 1.15 * (latest ? 1 + b.wellies * 0.5 : 1), i < w.wellies);
    }
    // Rainbow meter
    if (w.phase === "play") {
      const x = viewW / 2;
      const r = 70 + b.rainbow * 7;
      ellipse(c, x, 92, 92, 84);
      c.save();
      c.beginPath();
      c.rect(x - 120, 0, 240, 92);
      c.clip();
      ellipse(c, x, 92, 86, 82);
      c.fillStyle = "rgba(255,255,255,0.78)";
      c.fill();
      c.lineWidth = 3.5;
      c.strokeStyle = INK;
      c.stroke();
      rainbowArc(c, x, 92, r, 7.4, this.meter);
      c.restore();
      rounded(c, x - 88, 88, 176, 7, 4);
      c.fillStyle = INK;
      c.fill();
      if (this.meter > 0.97) for (let i = 0; i < 4; i++) {
        star(c, x + Math.cos(t * 2 + i * 1.6) * 92, 58 + Math.sin(t * 3 + i * 1.6) * 34, 8, t * 2, 4, 0.35);
        c.fillStyle = "#ffe46b";
        c.fill();
      }
    }
  }
}

function speech(c: Ctx, x: number, y: number, text: string, arrow?: "up") {
  const keys = text.split(" ");
  const gap = 8;
  c.font = "800 26px 'Baloo 2', sans-serif";
  const widths = keys.map((k) => Math.max(40, c.measureText(k).width + 22));
  const total = widths.reduce((a, b) => a + b + gap, -gap) + (arrow ? 34 : 0);
  c.lineJoin = "round";
  c.beginPath();
  c.roundRect(x - total / 2 - 14, y - 32, total + 28, 60, 22);
  c.moveTo(x - 11, y + 27);
  c.lineTo(x, y + 43);
  c.lineTo(x + 11, y + 27);
  c.fillStyle = "#fff";
  c.lineWidth = 7;
  c.strokeStyle = INK;
  c.stroke();
  c.fill();
  let k = x - total / 2;
  c.textAlign = "center";
  keys.forEach((key, i) => {
    const pad = /^\([ABXY]\)$/.test(key);
    const label = pad ? key[1] : key;
    c.beginPath();
    if (pad) c.arc(k + widths[i] / 2, y - 2, 21, 0, Math.PI * 2);
    else c.roundRect(k, y - 22, widths[i], 40, 10);
    c.fillStyle = pad ? { A: "#4fb84f", B: "#e8504c", X: "#3f8fe0", Y: "#efb52e" }[label]! : "#ffe9f2";
    c.fill();
    c.lineWidth = 3;
    c.strokeStyle = INK;
    c.stroke();
    c.fillStyle = pad ? "#fff" : INK;
    c.fillText(label, k + widths[i] / 2, y + 7);
    k += widths[i] + gap;
  });
  if (arrow) {
    c.beginPath();
    c.moveTo(k + 4, y + 2);
    c.lineTo(k + 15, y - 14);
    c.lineTo(k + 26, y + 2);
    c.lineWidth = 6;
    c.strokeStyle = "#ff4f86";
    c.stroke();
  }
}

/** Falling hearts, stars and ribbons for menu backdrops. */
export function drawConfetti(c: Ctx, w: number, h: number, t: number, n = 40) {
  for (let i = 0; i < n; i++) {
    const speed = 40 + hash(i) * 70;
    const x = hash(i + 200) * w + Math.sin(t * 1.3 + i) * 26;
    const y = ((hash(i + 400) * h + t * speed) % (h + 60)) - 30;
    const r = 6 + hash(i + 9) * 9;
    c.fillStyle = RAINBOW[i % 6];
    if (i % 3 === 0) heart(c, x, y, r);
    else star(c, x, y, r * 1.2, t + i, i % 3 === 1 ? 5 : 4, i % 3 === 1 ? 0.5 : 0.35);
    c.fill();
  }
}
