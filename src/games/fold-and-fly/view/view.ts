import type { Device } from "../controls";
import { PLACES, type Course } from "../rules/course";
import { DYES } from "../rules/craft";
import { ROLL, type Flight } from "../rules/flight";
import { NAMES, type Seat, type Session, type Told } from "../session";
import { circ, COLOURS, cut, fibres, INK, line, poly, rect, sheet, sign, words, type Ctx, type Point } from "./paper";
import { drawPlane, drawShadow } from "./plane";
import { cover, drawGround, drawScene, sceneFor } from "./scenery";
import { bird, drawThing } from "./things";
import { drawWorkshop } from "./workshop";

interface Bit { x: number; y: number; vx: number; vy: number; life: number; colour: string; size: number }
interface Shout { text: string; x: number; y: number; t: number; colour: string }
/** What one strip of the screen remembers between frames. */
interface Eye {
  x: number;
  y: number;
  tall: number;
  roll: number;
  bits: Bit[];
  shouts: Shout[];
  touched: Map<number, number>;
  course: Course | null;
  /** Where the plane has just been, for its trail. */
  path: Point[];
}
const eye = (): Eye => ({ x: -4, y: -1.2, tall: 13, roll: 0, bits: [], shouts: [], touched: new Map(), course: null, path: [] });

const KEYS: Record<Device, { up: string; down: string; press: string }> = {
  left: { up: "W", down: "S", press: "Space" }, right: { up: "↑", down: "↓", press: "Enter" },
  any: { up: "W or ↑", down: "S or ↓", press: "Space" },
  pad0: { up: "Stick up", down: "Stick down", press: "A" }, pad1: { up: "Stick up", down: "Stick down", press: "A" },
  pad2: { up: "Stick up", down: "Stick down", press: "A" }, pad3: { up: "Stick up", down: "Stick down", press: "A" },
};

export class View {
  private eyes = [eye(), eye(), eye(), eye()];
  private demoEye = eye();
  private table: HTMLCanvasElement | null = null;
  private t = 0;

  /** Draws everything into a canvas w by h, in ordinary page pixels. */
  draw(c: Ctx, w: number, h: number, s: Session, dt: number) {
    this.t += dt;
    for (const told of s.told) this.hear(told);
    s.told.length = 0;
    const flying = ["play", "landed", "round", "winner"].includes(s.screen) && s.seats.length;
    if (!flying) {
      const { flight, course, place } = s.demo;
      this.strip(c, w, h, this.demoEye, course, place, flight, dt, flight.t);
    } else {
      const n = s.seats.length;
      s.seats.forEach((seat, i) => {
        const y0 = Math.round((h * i) / n);
        const tall = Math.round((h * (i + 1)) / n) - y0;
        c.save();
        c.beginPath();
        c.rect(0, y0, w, tall);
        c.clip();
        c.translate(0, y0);
        this.seat(c, w, tall, s, seat, dt);
        c.restore();
        if (i) this.tear(c, w, y0);
      });
    }
    const grain = c.createPattern(fibres(), "repeat")!;
    c.fillStyle = grain;
    c.fillRect(0, 0, w, h);
  }
  /** A torn paper edge between two strips. */
  private tear(c: Ctx, w: number, y: number) {
    const edge = (d: number, k: number): Point[] => Array.from({ length: Math.ceil(w / 14) + 2 }, (_, i) => [i * 14, y + d + Math.sin(i * 2.3 + k) * 1.8 + Math.sin(i * 5.1) * 1.2]);
    cut(c, "#fffaf0", poly(...edge(-4, 0), ...edge(4, 2).reverse()), 0);
    line(c, "rgba(45,25,65,.25)", 1.5, ...edge(5, 2));
  }

  private hear({ seat, what }: Told) {
    const e = seat ? this.eyes[seat.slot] : this.demoEye;
    const { x, y } = what;
    const burst = (n: number, colours: string[], speed: number, size = 0.12) => {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        const v = speed * (0.4 + Math.random());
        e.bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.5 + Math.random() * 0.5, colour: colours[i % colours.length], size: size * (0.6 + Math.random()) });
      }
    };
    const shout = (text: string, colour = INK) => {
      e.shouts = e.shouts.filter((o) => o.text !== text).slice(-2);
      if (seat) e.shouts.push({ text, x, y: y + 1.4, t: 0, colour });
    };
    switch (what.type) {
      case "gold": shout("Perfect throw!", "#c98300"); burst(24, ["#ffd84d", "#fff"], 5); break;
      case "throw": burst(8, ["#fff"], 3); break;
      case "puff": burst(12, ["#fff", "#e8f2ff"], 3, 0.25); break;
      case "swoop": shout("Swoosh!", "#2f7fd0"); burst(10, ["#fff", "#bfe3ff"], 4); break;
      case "loop": shout("Loop! +1 puff", "#c0359a"); burst(26, ["#ff9de0", "#ffd84d", "#9fe3ff"], 5); break;
      case "set": shout("Three hoops! +1 puff", "#c98300"); burst(24, ["#ffd84d", "#fff3c0"], 5); break;
      case "hoop": burst(10, ["#ffd84d", "#fff3c0"], 4); break;
      case "bump": shout("Bump!", "#d9483b"); burst(16, ["#fffaf0", "#ddd2c0"], 5, 0.18); break;
      case "rocket": shout("Rocket!", "#d9483b"); burst(24, ["#ff7a5c", "#ffd84d"], 6); break;
      case "balloon": shout("Up you go!", "#c0359a"); burst(12, ["#ec6fa8", "#fff"], 4); break;
      case "bubble": shout("Safe in a bubble!", "#2f7fd0"); burst(12, ["#bfe3ff", "#fff"], 4); break;
      case "puffs": shout("+2 puffs", "#2f7fd0"); burst(12, ["#fff", "#cfe4f7"], 4, 0.2); break;
      case "zoom": shout("Zoom!", "#d9483b"); burst(16, ["#ffb13b", "#ffe08a"], 6); break;
      case "pop": shout("Pop!", "#2f7fd0"); burst(14, ["#bfe3ff", "#fff"], 5); break;
      case "roll": shout("On a roll!", "#c98300"); burst(40, ["#ffd84d", "#ff9de0", "#9fe3ff", "#fff"], 8); break;
      case "skip": shout("Boing!", "#2f7fd0"); burst(16, ["#fffaf0", "#cbb9a0"], 4); break;
      case "bird": shout("Hold on!", "#2f7fd0"); break;
      case "lantern": burst(14, ["#ffc13b", "#fff0b0"], 4); break;
      case "horn": shout("HONK!", "#c98300"); burst(12, ["#fff"], 6); break;
      case "bang": burst(20, ["#ff7a5c", "#ffd84d", "#7fe0ff"], 8); break;
      case "land": burst(14, ["#fffaf0", "#cbb9a0"], 3); break;
    }
  }

  private seat(c: Ctx, w: number, h: number, s: Session, seat: Seat, dt: number) {
    const colour = COLOURS[seat.slot];
    const keys = KEYS[seat.device];
    const u = Math.max(0.62, Math.min(1.2, h / 620));
    if (seat.phase === "pick" || seat.phase === "wait") {
      this.table ??= table();
      cover(c, this.table, w, h);
      drawWorkshop(c, seat.workshop, w, h, colour, this.t, keys, seat.phase === "wait");
      this.tag(c, s, seat, u);
      return;
    }
    const e = this.eyes[seat.slot];
    const f = seat.flight;
    this.strip(c, w, h, e, s.course, s.place, f, dt, f?.t ?? 0, s, seat);
    this.tag(c, s, seat, u);
    if (seat.phase === "throw") {
      if (seat.throwing.pulling) words(c, "Let go on gold!", w / 2, h * 0.14, 40 * u, seat.throwing.gold ? "#c98300" : INK);
      else {
        words(c, `Hold ${keys.press} to pull back`, w / 2, h * 0.13, 38 * u);
        words(c, `${keys.up} and ${keys.down} aim`, w / 2, h * 0.13 + 38 * u, 25 * u, "#5f5169");
      }
      return;
    }
    if (!f) return;
    // How far, in the middle where it is easy to glance at.
    const far = seat.phase === "fly" ? f.distance : f.distance * (1 - (1 - seat.tape) ** 3);
    const beat = s.record > 0 && f.distance > s.record;
    if (s.screen !== "play") return;
    words(c, `${Math.floor(far)} m`, w / 2, 36 * u + 4, (seat.phase === "fly" ? 54 : 70) * u, beat ? "#c98300" : INK);
    if (beat && seat.phase === "fly") words(c, "New best!", w / 2, 142 * u, 26 * u, "#c98300");
    if (seat.phase === "fly") {
      for (let i = 0; i < Math.max(3, f.puffs); i++) this.puff(c, w / 2 + (i - (Math.max(3, f.puffs) - 1) / 2) * 36 * u, 84 * u, 11 * u, i < f.puffs);
      this.chain(c, w / 2, 112 * u, f, u);
      this.rivals(c, w, h, s, seat, u);
      if (s.save.flights < 5 && s.mode !== "contest") this.nudge(c, w, h, f, keys, u);
      if (s.mode === "contest" && s.t % 1 < 0.7 && f.stalled) words(c, `Dive! ${keys.down}`, w / 2, Math.max(h * 0.3, 138 * u), 34 * u, "#d9483b");
    } else if (s.mode === "contest" && seat.phase === "done") {
      words(c, `${keys.press} to cheer`, w / 2, h - 26 * u, 24 * u, "#5f5169");
      if (seat.cheer) words(c, ["Hooray!", "Go go go!", "Woohoo!", "Wheee!"][seat.slot], w * 0.75, h * 0.45, 40 * u, colour);
    }
  }
  private tag(c: Ctx, s: Session, seat: Seat, u: number) {
    if (s.mode !== "contest") return;
    const best = seat.rounds.length ? ` · best ${Math.floor(Math.max(...seat.rounds))} m` : "";
    const text = `${NAMES[seat.slot]}${best}`;
    c.font = `${Math.round(22 * u)}px "Patrick Hand", cursive`;
    const wide = c.measureText(text).width + 24 * u;
    cut(c, "rgba(45,25,65,.25)", rect(14, 14, wide, 34 * u, 6), 0);
    cut(c, COLOURS[seat.slot], rect(11, 10, wide, 34 * u, 6), 0);
    words(c, text, 11 + wide / 2, 11 + 17 * u, 22 * u, "#fffaf0", "center", "");
  }
  private puff(c: Ctx, x: number, y: number, r: number, full: boolean) {
    c.save();
    c.globalAlpha = full ? 1 : 0.35;
    const shape = (k: Ctx) => { for (const [dx, dy, q] of [[-0.8, 0.2, 0.7], [0, -0.2, 1], [0.85, 0.2, 0.75]]) { k.moveTo(x + dx * r + q * r, y + dy * r); k.arc(x + dx * r, y + dy * r, q * r, 0, Math.PI * 2); } };
    c.lineWidth = 5;
    c.strokeStyle = INK;
    c.beginPath();
    shape(c);
    c.stroke();
    cut(c, full ? "#fff" : "#a89db0", shape, 0);
    c.restore();
  }
  /** Tricks in a row fill up five stars. They fade when it is nearly too late. */
  private chain(c: Ctx, x: number, y: number, f: Flight, u: number) {
    if (!f.chain) return;
    c.save();
    c.globalAlpha = f.chainLeft < 1.6 ? 0.45 + Math.sin(this.t * 16) * 0.3 : 1;
    for (let i = 0; i < ROLL; i++) words(c, "★", x + (i - (ROLL - 1) / 2) * 26 * u, y, 26 * u, i < f.chain ? "#f2b01e" : "#b8adc0");
    c.restore();
  }
  /** Who is in front, and by how much. */
  private rivals(c: Ctx, w: number, h: number, s: Session, seat: Seat, u: number) {
    const me = seat.flight!.distance;
    s.seats.filter((o) => o !== seat && o.flight).forEach((o, i) => {
      const gap = Math.round(o.flight!.distance - me);
      const y = Math.max(76, h * 0.22) + i * 40 * u;
      cut(c, COLOURS[o.slot], rect(w - 122 * u, y - 18 * u, 112 * u, 36 * u, 6), 0);
      words(c, gap >= 0 ? `+${gap} m ▶` : `◀ ${gap} m`, w - 66 * u, y, 27 * u, "#fffaf0", "center", "");
    });
  }
  /** A word of help for the first few flights. */
  private nudge(c: Ctx, w: number, h: number, f: Flight, keys: { up: string; down: string; press: string }, u: number) {
    const nose = Math.sin(f.angle);
    const height = f.y - f.floor();
    let say = "";
    if (f.stalled || (f.v < 6.6 && height > 4 && nose > -0.2)) say = `Dive! ${keys.down}`;
    else if (height < 3.2 && f.v > 8.5 && nose < -0.1) say = `Pull up! ${keys.up}`;
    else if (height < 2.2 && f.v < 7.5 && f.puffs > 0) say = `Puff! ${keys.press}`;
    if (say) words(c, say, w / 2, h * 0.27, 42 * u, "#d9483b");
  }

  private strip(c: Ctx, w: number, h: number, e: Eye, course: Course, place: number, f: Flight | null, dt: number, clock: number, s?: Session, seat?: Seat) {
    if (e.course !== course) Object.assign(e, eye(), { course });
    const many = s ? s.seats.length : 1;
    // The view pulls back with speed and height.
    const base = [13, 10.5, 8.8, 7.6][many - 1];
    const want = f && !f.down ? base * (1 + Math.min(0.3, Math.max(0, f.v - 10) * 0.028)) + (many === 1 ? Math.max(0, f.y - 9) * 0.5 : 0) : base * 0.92;
    const ease = 1 - Math.exp(-dt * 2.6);
    e.tall += (want - e.tall) * ease;
    const scale = h / e.tall;
    const wide = w / scale;
    const px = f?.x ?? 0;
    const py = f?.y ?? 5;
    e.x += (px - wide * (f?.down ? 0.45 : 0.27) - e.x) * (f && !f.down ? 1 - Math.exp(-dt * 9) : ease);
    const low = -1.15;
    e.y += (Math.max(low, Math.min(16 - e.tall * 0.4, py - e.tall * (py < 3 ? 0.4 : 0.52))) - e.y) * (1 - Math.exp(-dt * 6));

    const scene = sceneFor(PLACES[place].id);
    drawScene(c, scene, e.x, e.y, scale, w, h);
    c.save();
    c.transform(scale, 0, 0, -scale, -e.x * scale, h + e.y * scale);
    drawGround(c, scene, e.x - 1, e.x + wide + 1);
    const seen = course.between(e.x - 8, e.x + wide + 8);
    if (f) for (const id of f.taken) if (!e.touched.has(id)) e.touched.set(id, clock);
    const order = { air: 0, rain: 3, box: 1, hoop: 2, zoom: 2, gift: 2, bird: 2, lantern: 2, horn: 2, bang: 2 };
    for (const i of [...seen].sort((a, b) => order[a.kind] - order[b.kind])) drawThing(c, i, clock + (f ? 0 : this.t), e.touched.has(i.id) ? clock - e.touched.get(i.id)! : -1);
    if (e.x < 6) hand(c, seat);
    if (s?.record) {
      const x = s.record;
      line(c, "#fffaf0", 0.14, [x, 0], [x, 3.4]);
      cut(c, "#f2b01e", poly([x, 3.4], [x + 2, 2.95 + Math.sin(this.t * 4) * 0.08], [x, 2.4]));
      sign(c, "Best", x + 0.72, 2.93, 0.62);
    }
    if (f) {
      const speedy = Math.max(0, f.v - 9);
      if (!f.down && speedy > 0) for (let i = 0; i < 5; i++) { const [cx, cy] = [Math.cos(f.angle), Math.sin(f.angle)]; const d = 1.4 + ((this.t * 7 + i * 0.7) % 2.2); const off = ((i * 0.37) % 1) - 0.5; line(c, `rgba(255,255,255,${Math.min(0.6, speedy * 0.09)})`, 0.06, [f.x - cx * d - cy * off, f.y - cy * d + cx * off], [f.x - cx * (d + 1) - cy * off, f.y - cy * (d + 1) + cx * off]); }
      this.trail(c, e, f, dt);
      if (f.skimming) for (let i = 0; i < 2; i++) e.bits.push({ x: f.x - 0.6, y: f.floor() + 0.1, vx: -2 - Math.random() * 3, vy: 1 + Math.random() * 3, life: 0.35, colour: ["#ffd84d", "#fff"][i], size: 0.09 });
      if (seat && seat.phase !== "fly") {
        // The tape measure rolls out to where it landed.
        const x = f.x * (1 - (1 - seat.tape) ** 3);
        cut(c, "#ffd84d", rect(Math.max(e.x - 1, 0), 0.05, Math.max(0, x - Math.max(e.x - 1, 0)), 0.34));
        cut(c, "#e4574b", circ(x, 0.4, 0.5));
        sign(c, `${Math.floor(x)}`, x, 0.4, 0.42, "#fffaf0");
      }
    }
    for (const b of e.bits) { b.life -= dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vy -= 5 * dt; b.vx *= 1 - dt * 2; cut(c, b.colour, circ(b.x, b.y, Math.max(0.01, b.size * Math.min(1, b.life * 3))), 0); }
    e.bits = e.bits.filter((b) => b.life > 0).slice(-160);
    c.restore();

    const X = (x: number) => (x - e.x) * scale;
    const Y = (y: number) => h - (y - e.y) * scale;
    const size = Math.max(27, scale * 1.12);
    // Rivals and your own past best fly along as faint copies.
    if (s && f && seat) {
      const k = Math.min(s.ghost.length / 3 - 1, f.t * 10);
      if (k >= 0) {
        const i = Math.floor(k) * 3;
        const j = Math.min(s.ghost.length - 3, i + 3);
        const at = (n: number) => s.ghost[i + n] + (s.ghost[j + n] - s.ghost[i + n]) * (k % 1);
        drawPlane(c, f.craft, X(at(0)), Y(at(1)), size * 0.9, { angle: s.ghost[i + 2], alpha: 0.32 });
      }
      for (const o of s.seats) if (o !== seat && o.flight) {
        drawPlane(c, o.flight.craft, X(o.flight.x), Y(o.flight.y), size * 0.85, { angle: o.flight.angle, alpha: 0.42 });
      }
    }
    if (f) {
      const floor = f.floor();
      drawShadow(c, X(f.x), Y(floor) - 1, size, f.y - floor);
      const flutter = f.stalled ? Math.sin(this.t * 40) * 0.35 : 0;
      e.roll += (Math.sin(this.t * 2.2) * 0.12 - Math.sin(f.angle) * 0.35 - e.roll) * ease;
      drawPlane(c, f.craft, X(f.x), Y(f.y) + (f.down ? -size * 0.12 : 0), size, { angle: f.angle + flutter * 0.25, roll: e.roll + flutter, bent: f.bent + f.wet * 1.5 + (f.tired - 1) * 0.25 });
      if (f.bubble) {
        const r = size * 1.25;
        c.strokeStyle = "rgba(255,255,255,.85)";
        c.lineWidth = 3;
        cut(c, "rgba(120,200,240,.28)", circ(X(f.x), Y(f.y), r), 0);
        c.stroke();
        cut(c, "rgba(255,255,255,.7)", circ(X(f.x) - r * 0.45, Y(f.y) - r * 0.5, r * 0.12, r * 0.18), 0);
      }
      if (f.balloon > 0) {
        c.save();
        c.transform(scale, 0, 0, -scale, -e.x * scale, h + e.y * scale);
        const [bx, by] = [f.x + Math.sin(this.t * 3) * 0.15, f.y + 2.2];
        line(c, "#fffaf0", 0.05, [f.x, f.y], [bx, by]);
        cut(c, "#ec6fa8", circ(bx, by + 0.6, 0.72, 0.85));
        cut(c, "rgba(255,255,255,.6)", circ(bx - 0.25, by + 0.9, 0.12, 0.2), 0);
        c.restore();
      }
      if (f.tow > 0) { c.save(); c.transform(scale, 0, 0, -scale, -e.x * scale, h + e.y * scale); bird(c, f.x + 1.3, f.y + 1, this.t); c.restore(); }
    } else if (seat) this.aiming(c, seat, X, Y, size, scale);
    for (const o of e.shouts) {
      o.t += dt;
      const u = Math.max(0.7, Math.min(1.2, h / 620));
      c.save();
      c.globalAlpha = Math.min(1, (1.1 - o.t) * 3);
      words(c, o.text, Math.max(120, Math.min(w - 120, X(o.x) - size * 1.2 - 70 * u + (f ? (f.x - o.x) * scale * 0.6 : 0))), Math.max(100 * u, Y(o.y) - o.t * 46), 36 * u * (1 + Math.max(0, 0.12 - o.t) * 3), o.colour);
      c.restore();
    }
    e.shouts = e.shouts.filter((o) => o.t < 1.1);
  }
  /** The trail each plane was given, and the flames of a boost. */
  private trail(c: Ctx, e: Eye, f: Flight, dt: number) {
    const { trail, colour } = f.craft;
    const tail: Point = [f.x - Math.cos(f.angle) * 0.9, f.y - Math.sin(f.angle) * 0.9];
    if (!f.down) e.path.push(tail);
    e.path = e.path.slice(-Math.round(0.75 / Math.max(dt, 0.004)));
    const bit = (colours: string[], size: number, vy: number) => e.bits.push({ x: tail[0], y: tail[1], vx: -1 - Math.random(), vy: vy + Math.random() * 2, life: 0.8, colour: colours[Math.floor(Math.random() * colours.length)], size });
    if (f.rocket > 0) for (let i = 0; i < 2; i++) bit(["#ff7a5c", "#ffb13b", "#ffe08a"], 0.24, 0.5);
    if (f.down || e.path.length < 3) return;
    const often = Math.random() < dt * 22;
    if (trail === "sparks" && often) bit(["#ffd84d", "#fff", "#ffb13b"], 0.13, 1);
    if (trail === "bubbles" && often) bit(["#bfe3ff", "#e8f6ff", "#9fd6ee"], 0.2, 3.5);
    if (trail === "hearts" && Math.random() < dt * 9) e.shouts.push({ text: "♥", x: tail[0], y: tail[1], t: 0.45, colour: DYES[colour] });
    if (trail === "ribbon" || trail === "rainbow") {
      const bands = trail === "ribbon" ? [DYES[colour]] : ["#ef5a4c", "#f2b01e", "#43a860", "#3d8be0", "#8f62c9"];
      bands.forEach((k, b) => {
        for (let i = 1; i < e.path.length; i++) {
          const wave = (n: number): Point => [e.path[n][0], e.path[n][1] + (b - (bands.length - 1) / 2) * 0.13 + (trail === "ribbon" ? Math.sin(n * 0.4 + this.t * 9) * 0.1 : 0)];
          c.globalAlpha = i / e.path.length;
          line(c, k, trail === "ribbon" ? 0.2 : 0.14, wave(i - 1), wave(i));
        }
      });
      c.globalAlpha = 1;
    }
  }
  private aiming(c: Ctx, seat: Seat, X: (x: number) => number, Y: (y: number) => number, size: number, scale: number) {
    const { aim, pulling, ring, gold } = seat.throwing;
    const back = pulling ? 0.35 + ring * 0.75 : Math.sin(this.t * 2.4) * 0.08;
    const [dx, dy] = [Math.cos(aim), Math.sin(aim)];
    const [x, y] = [X(-dx * back), Y(5 - dy * back)];
    for (let i = 1; i < 9; i++) cut(c, `rgba(255,250,240,${1 - i / 10})`, circ(X(dx * i * 0.95), Y(5 + dy * i * 0.95 - i * i * 0.012), Math.max(2.5, scale * 0.075)), 0);
    if (pulling) {
      const most = size * 1.75;
      c.strokeStyle = "rgba(242,176,30,.45)";
      c.lineWidth = most * 0.18;
      c.beginPath();
      c.arc(x, y, most * 0.94, 0, Math.PI * 2);
      c.stroke();
      c.strokeStyle = gold ? "#f2b01e" : "#fffaf0";
      c.lineWidth = gold ? 8 : 5;
      c.beginPath();
      c.arc(x, y, most * (0.35 + ring * 0.62), 0, Math.PI * 2);
      c.stroke();
    }
    drawPlane(c, seat.craft!, x, y, size, { angle: aim, roll: 0.1 });
  }
}

/** A cardboard friend on a stool does the throwing. */
function hand(c: Ctx, seat?: Seat) {
  const back = seat?.phase === "throw" && seat.throwing.pulling ? 0.35 + seat.throwing.ring * 0.75 : 0;
  const thrown = !seat || seat.phase !== "throw";
  const [hx, hy] = thrown ? [-0.6, 4.3] : [-0.25 - back, 4.75 - back * 0.1];
  cut(c, "#a8693f", rect(-3.6, 0, 0.25, 1.5));
  cut(c, "#a8693f", rect(-1.9, 0, 0.25, 1.5));
  cut(c, "#c58350", rect(-3.9, 1.4, 2.6, 0.3, 0.06));
  cut(c, "#4a5f94", rect(-3.1, 1.7, 0.5, 1.3));
  cut(c, "#4a5f94", rect(-2.45, 1.7, 0.5, 1.3));
  cut(c, seat ? COLOURS[seat.slot] : "#ef5a4c", rect(-3.25, 2.8, 1.45, 1.6, 0.3));
  cut(c, "#d9a06f", circ(-2.5, 5.1, 0.72));
  cut(c, "#5b3a2a", (k) => { k.arc(-2.5, 5.25, 0.78, -0.1, Math.PI + 0.3); k.closePath(); });
  cut(c, INK, circ(-2.1, 5.05, 0.08), 0);
  line(c, INK, 0.06, [-2.2, 4.75], [-2.05, 4.7], [-1.9, 4.78]);
  line(c, "#d9a06f", 0.34, [-2.1, 4.05], [(-2.1 + hx) / 2, 3.8 + (hy - 4.05) * 0.4], [hx, hy - 0.12]);
  cut(c, "#d9a06f", circ(hx, hy - 0.1, 0.24), 0.04);
}
/** The wooden table and cutting mat in the workshop. */
function table() {
  const c = sheet(1280, 720);
  c.fillStyle = "#e7c79c";
  c.fillRect(0, 0, 1280, 720);
  for (let y = 0; y < 720; y += 90) { c.fillStyle = y % 180 ? "rgba(170,110,60,.13)" : "rgba(255,240,210,.2)"; c.fillRect(0, y, 1280, 88); }
  cut(c, "rgba(45,25,65,.2)", rect(66, 52, 1160, 630, 26), 0);
  cut(c, "#cfe6da", rect(58, 42, 1160, 630, 26), 0);
  for (let x = 98; x < 1200; x += 40) line(c, "rgba(90,150,130,.22)", 1, [x, 52], [x, 662]);
  for (let y = 82; y < 660; y += 40) line(c, "rgba(90,150,130,.22)", 1, [68, y], [1208, y]);
  return c.canvas;
}

