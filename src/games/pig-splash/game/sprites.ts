import type { ThemeId } from "./level";
import { drawFamily, drawGrumpyBody, drawRide, drawTreehouse } from "./animals";
import type { VehicleType } from "./world";

export type Ctx = CanvasRenderingContext2D;
export const INK = "#5a2a44";
export const RAINBOW = ["#ff5d73", "#ff9f45", "#ffd93b", "#5fd068", "#4db5ff", "#a77bff"];
const TAU = Math.PI * 2;

/** Repeatable "random" number from 0 to 1. */
export const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return s - Math.floor(s);
};

// ---- characters and clothes ------------------------------------------------

export interface PigKind {
  id: string;
  name: string;
  skin: string;
  shade: string;
  snout: string;
  boots: string;
  spots?: string;
  pitch: number;
}
export const PIGS: PigKind[] = [
  { id: "pip", name: "Pip", skin: "#ffb8cb", shade: "#f796b2", snout: "#ff90ae", boots: "#ffce3a", pitch: 1.1 },
  { id: "rosie", name: "Rosie", skin: "#ffd0b5", shade: "#f7ac8b", snout: "#ff9d86", boots: "#ff5f9e", pitch: 1.3 },
  { id: "truffle", name: "Truffle", skin: "#e9bd94", shade: "#cf9668", snout: "#d98d66", boots: "#4fc26b", spots: "#a8714a", pitch: 0.85 },
  { id: "twinkle", name: "Twinkle", skin: "#dcc2ff", shade: "#b995ee", snout: "#c592f5", boots: "#55bdf5", pitch: 1.45 },
];

export interface Look {
  hat: string;
  outfit: string;
  trail: string;
}
export interface Wearable {
  id: string;
  name: string;
  price: number;
}
export const WARDROBE: Record<keyof Look, Wearable[]> = {
  hat: [
    { id: "none", name: "No hat", price: 0 },
    { id: "bow", name: "Big bow", price: 0 },
    { id: "cap", name: "Cap", price: 0 },
    { id: "horn", name: "Unicorn horn", price: 0 },
    { id: "flowers", name: "Flower crown", price: 40 },
    { id: "party", name: "Party hat", price: 40 },
    { id: "shades", name: "Heart glasses", price: 60 },
    { id: "crown", name: "Golden crown", price: 120 },
  ],
  outfit: [
    { id: "none", name: "Just a pig", price: 0 },
    { id: "scarf", name: "Stripy scarf", price: 0 },
    { id: "tutu", name: "Rainbow tutu", price: 0 },
    { id: "cape", name: "Hero cape", price: 40 },
    { id: "overalls", name: "Overalls", price: 40 },
    { id: "wings", name: "Fairy wings", price: 100 },
  ],
  trail: [
    { id: "none", name: "No trail", price: 0 },
    { id: "hearts", name: "Hearts", price: 0 },
    { id: "stars", name: "Stars", price: 40 },
    { id: "bubbles", name: "Bubbles", price: 60 },
    { id: "rainbow", name: "Rainbow", price: 100 },
  ],
};
export const DEFAULT_LOOKS: Record<string, Look> = {
  pip: { hat: "none", outfit: "scarf", trail: "none" },
  rosie: { hat: "bow", outfit: "tutu", trail: "hearts" },
  truffle: { hat: "cap", outfit: "none", trail: "none" },
  twinkle: { hat: "horn", outfit: "none", trail: "hearts" },
};

// ---- small shapes ------------------------------------------------------------

export function ellipse(c: Ctx, x: number, y: number, rx: number, ry: number, rot = 0) {
  c.beginPath();
  c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot, 0, TAU);
}
export function heart(c: Ctx, x: number, y: number, s: number) {
  c.beginPath();
  c.moveTo(x, y + s * 0.9);
  c.bezierCurveTo(x - s * 1.5, y - s * 0.1, x - s * 0.8, y - s * 1.15, x, y - s * 0.4);
  c.bezierCurveTo(x + s * 0.8, y - s * 1.15, x + s * 1.5, y - s * 0.1, x, y + s * 0.9);
  c.closePath();
}
export function star(c: Ctx, x: number, y: number, r: number, rot = 0, points = 5, inner = 0.5) {
  c.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const a = rot - Math.PI / 2 + (i * Math.PI) / points;
    const k = i % 2 ? r * inner : r;
    c.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k);
  }
  c.closePath();
}
export function rounded(c: Ctx, x: number, y: number, w: number, h: number, r: number) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
}
export function paint(c: Ctx, fill: string, line = 3, ink = INK) {
  c.fillStyle = fill;
  c.fill();
  if (line) {
    c.lineWidth = line;
    c.strokeStyle = ink;
    c.stroke();
  }
}
function flower(c: Ctx, x: number, y: number, r: number, col: string, rot = 0) {
  for (let i = 0; i < 5; i++) {
    const a = rot + (i * TAU) / 5;
    ellipse(c, x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.52, r * 0.52);
    c.fillStyle = col;
    c.fill();
  }
  ellipse(c, x, y, r * 0.42, r * 0.42);
  c.fillStyle = "#ffd93b";
  c.fill();
}
export function rainbowArc(c: Ctx, x: number, y: number, r: number, band: number, filled = 1) {
  c.lineCap = "butt";
  RAINBOW.forEach((col, i) => {
    const k = Math.max(0, Math.min(1, filled * 6 - (5 - i)));
    c.beginPath();
    c.arc(x, y, r - i * band, Math.PI, TAU);
    c.lineWidth = band + 0.6;
    c.strokeStyle = "rgba(255,255,255,0.4)";
    c.stroke();
    if (k > 0) {
      c.beginPath();
      c.arc(x, y, r - i * band, Math.PI, Math.PI + Math.PI * k);
      c.strokeStyle = col;
      c.stroke();
    }
  });
}

// ---- the pig --------------------------------------------------------------------

export interface Pose {
  t: number;
  run: number;
  moving: boolean;
  grounded: boolean;
  vy: number;
  squash: number;
  facing: 1 | -1;
  mud: number;
  mood?: "happy" | "wow" | "dance";
  spin?: number;
  sitting?: boolean;
  glow?: number;
}
export const STILL: Pose = { t: 0, run: 0, moving: false, grounded: true, vy: 0, squash: 0, facing: 1, mud: 0 };

/** Draws a pig standing at (x, y). About 78 pixels tall at scale 1. */
export function drawPig(c: Ctx, x: number, y: number, pig: PigKind, look: Look, p: Pose, scale = 1) {
  const t = p.t;
  const breathe = Math.sin(t * 3.2) * 0.018;
  const stretch = p.grounded ? 0 : Math.max(-0.1, Math.min(0.12, -p.vy / 7000));
  const sq = p.squash - stretch + breathe;
  c.save();
  c.translate(x, y);
  c.scale(scale * p.facing * (1 + sq * 0.7), scale * (1 - sq));
  if (p.spin) {
    c.translate(0, -36);
    c.rotate(p.spin);
    c.translate(0, 36);
  }
  c.lineJoin = c.lineCap = "round";
  const phase = p.run / 17;
  const bob = p.grounded && p.moving ? Math.abs(Math.sin(phase)) * 4 : 0;
  const lean = p.moving && p.grounded ? 0.06 : 0;
  const dance = p.mood === "dance";

  // Behind the body
  c.save();
  c.translate(0, -bob);
  if (look.outfit === "wings") {
    const flap = Math.sin(t * (p.grounded ? 5 : 16)) * 0.22;
    for (const [dx, s] of [[-14, 1], [-10, 0.72]]) {
      c.save();
      c.translate(dx, -30);
      c.rotate(-0.55 + flap - (1 - s) * 1.1);
      ellipse(c, -17 * s, -8, 21 * s, 12 * s);
      c.globalAlpha *= 0.85;
      paint(c, "#d9f4ff", 2.2, "#7fb8e6");
      c.restore();
    }
  }
  if (look.outfit === "cape") {
    const w = Math.sin(t * 9) * (p.moving || !p.grounded ? 5 : 1.5);
    const back = p.moving ? 20 : 8;
    c.beginPath();
    c.moveTo(-6, -36);
    c.quadraticCurveTo(-24 - back, -26 + w, -27 - back, -4 + w);
    c.quadraticCurveTo(-14, -8, 4, -10);
    c.closePath();
    paint(c, "#ff4f6d", 2.6);
  }
  // Curly tail
  c.beginPath();
  c.moveTo(-19, -19);
  c.bezierCurveTo(-32, -18, -33, -32, -25, -30);
  c.bezierCurveTo(-19, -28, -25, -20, -34, -25 + Math.sin(t * 8) * 2);
  c.lineWidth = 6;
  c.strokeStyle = INK;
  c.stroke();
  c.lineWidth = 3;
  c.strokeStyle = pig.shade;
  c.stroke();
  c.restore();

  // Legs in wellies
  if (!p.sitting) {
    for (const k of [1, -1]) {
      let lx = k * 9;
      let ly = 0;
      let rot = 0;
      if (p.moving && p.grounded) {
        lx = Math.cos(phase + (k > 0 ? 0 : Math.PI)) * 14;
        ly = -Math.max(0, Math.sin(phase + (k > 0 ? 0 : Math.PI))) * 9;
        rot = -ly * 0.035;
      } else if (!p.grounded) {
        lx = k * 11 + (p.vy < 0 ? -3 : 2);
        ly = k > 0 ? -5 : 1;
        rot = p.vy < 0 ? 0.35 : -0.2;
      } else if (dance) ly = -Math.max(0, Math.sin(t * 8.4 + (k > 0 ? 0 : Math.PI))) * 8;
      c.save();
      c.translate(lx, ly);
      c.rotate(rot);
      c.beginPath();
      c.moveTo(-6, -17);
      c.lineTo(6, -17);
      c.lineTo(6.5, -8);
      c.quadraticCurveTo(15, -8, 14.5, -1);
      c.lineTo(-7, -1);
      c.closePath();
      paint(c, pig.boots, 2.6);
      c.fillStyle = "rgba(255,255,255,0.55)";
      c.fillRect(-3.5, -14.5, 2.6, 7);
      c.restore();
    }
  }

  c.save();
  c.translate(0, -bob);
  c.rotate(lean + (dance ? Math.sin(t * 8.4) * 0.09 : 0));

  // Tummy
  ellipse(c, 0, -24, 22, 17);
  paint(c, pig.skin);
  c.save();
  ellipse(c, 0, -24, 20.5, 15.5);
  c.clip();
  ellipse(c, -4, -9, 24, 9);
  c.fillStyle = pig.shade;
  c.globalAlpha *= 0.55;
  c.fill();
  c.globalAlpha /= 0.55;
  if (pig.spots) {
    ellipse(c, -13, -25, 6, 5);
    c.fillStyle = pig.spots;
    c.fill();
  }
  if (look.outfit === "overalls") {
    c.fillStyle = "#4b86e8";
    c.fillRect(-26, -22, 52, 24);
    c.fillStyle = "#3a6cc4";
    c.fillRect(-3, -19, 13, 8);
  }
  c.restore();
  if (look.outfit === "overalls") {
    ellipse(c, 0, -24, 22, 17);
    c.lineWidth = 3;
    c.strokeStyle = INK;
    c.stroke();
  }
  if (look.outfit === "tutu") {
    const sway = Math.sin(t * 6 + phase) * 2;
    [[31, -11, 0], [27, -14, 2], [23, -17, 4]].forEach(([w, ty, i]) => {
      c.beginPath();
      c.moveTo(-17, -23);
      c.lineTo(17, -23);
      const n = 6;
      for (let k = 0; k <= n; k++) {
        const px = w - (k * 2 * w) / n;
        if (k === 0) c.lineTo(px, ty + sway * 0.4);
        else c.quadraticCurveTo(px + w / n, ty + 9 + sway * 0.4, px, ty + sway * 0.4);
      }
      c.closePath();
      paint(c, RAINBOW[i], 1.8);
    });
  }

  // Head
  c.save();
  c.translate(3, -48 + (dance ? Math.sin(t * 16.8) * 1.5 : 0));
  const flop = p.grounded ? Math.sin(phase * 2) * (p.moving ? 0.16 : 0) + Math.sin(t * 2.2) * 0.04 : Math.max(-0.5, Math.min(0.5, -p.vy / 1500));
  for (const k of [-1, 1]) {
    c.save();
    c.translate(k * 14 - 2, -17);
    c.rotate(k * 0.35 - flop * k * 0.9);
    c.beginPath();
    c.moveTo(-8, 5);
    c.quadraticCurveTo(-8, -13, k * 3, -17);
    c.quadraticCurveTo(10, -10, 8, 5);
    c.closePath();
    paint(c, k < 0 && pig.spots ? pig.spots : pig.skin, 2.8);
    c.beginPath();
    c.moveTo(-3.5, 3);
    c.quadraticCurveTo(-3.5, -7, k * 1.8, -10.5);
    c.quadraticCurveTo(5, -6, 4, 3);
    c.closePath();
    c.fillStyle = pig.snout;
    c.fill();
    c.restore();
  }
  ellipse(c, 0, 0, 26.5, 23);
  paint(c, pig.skin);
  c.save();
  ellipse(c, 0, 0, 25, 21.5);
  c.clip();
  if (pig.spots) {
    ellipse(c, -17, -9, 10, 9);
    c.fillStyle = pig.spots;
    c.fill();
  }
  ellipse(c, -9, -14, 9, 4.5, -0.4);
  c.fillStyle = "rgba(255,255,255,0.45)";
  c.fill();
  if (p.mud > 0.04) {
    c.globalAlpha *= Math.min(1, p.mud * 1.6);
    c.fillStyle = "#8a5a35";
    for (const [mx, my, mr] of [[-19, 8, 7], [-10, 16, 6], [2, 20, 8], [-20, -4, 4], [14, -17, 5], [19, 15, 4]]) {
      ellipse(c, mx, my, mr, mr * 0.8);
      c.fill();
    }
    c.globalAlpha /= Math.min(1, p.mud * 1.6);
  }
  c.restore();
  // Rosy cheeks
  c.fillStyle = "rgba(255,95,130,0.42)";
  ellipse(c, -9, 7, 5.5, 4);
  c.fill();
  // Eyes
  const wow = p.mood === "wow" || (!p.grounded && p.vy > 500);
  const blink = !wow && t % 3.7 < 0.13;
  const joy = dance || (!p.grounded && p.vy < -150);
  for (const [ex, r] of [[-3, 6.6], [13, 6]]) {
    if (joy || blink) {
      c.beginPath();
      if (joy) c.arc(ex, -3, 5, Math.PI * 1.08, Math.PI * 1.92);
      else {
        c.moveTo(ex - 5, -4);
        c.lineTo(ex + 5, -4);
      }
      c.lineWidth = 3;
      c.strokeStyle = INK;
      c.stroke();
    } else {
      ellipse(c, ex, -5, r, r * 1.2);
      paint(c, "#fff", 2);
      ellipse(c, ex + 1.6, -4.4, wow ? 3 : 3.9, wow ? 3.4 : 4.9);
      c.fillStyle = "#3a1c33";
      c.fill();
      ellipse(c, ex + 0.3, -6.6, 1.6, 1.6);
      c.fillStyle = "#fff";
      c.fill();
    }
  }
  // Snout and smile
  ellipse(c, 15, 6.5, 10.5, 7.6);
  paint(c, pig.snout, 2.6);
  c.fillStyle = INK;
  ellipse(c, 12, 6.5, 1.7, 2.7);
  c.fill();
  ellipse(c, 18.4, 6.5, 1.7, 2.7);
  c.fill();
  if (wow || joy) {
    ellipse(c, 6, 16, wow ? 4 : 5.5, wow ? 4.8 : 4);
    paint(c, "#a52a4d", 2);
  } else {
    c.beginPath();
    c.arc(3.5, 11, 6, 0.25, Math.PI * 0.72);
    c.lineWidth = 2.6;
    c.strokeStyle = INK;
    c.stroke();
  }
  drawHat(c, look.hat, t);
  c.restore();

  if (look.outfit === "scarf") {
    const w = Math.sin(t * 10) * (p.moving || !p.grounded ? 4 : 1);
    c.beginPath();
    c.moveTo(-14, -30);
    c.quadraticCurveTo(-30, -31 + w, -37, -24 + w);
    c.lineTo(-34, -17 + w);
    c.quadraticCurveTo(-24, -24 + w, -12, -23);
    c.closePath();
    paint(c, "#4db5ff", 2.4);
    c.beginPath();
    c.moveTo(-17, -32);
    c.quadraticCurveTo(2, -21, 21, -30);
    c.lineWidth = 11;
    c.strokeStyle = INK;
    c.stroke();
    c.lineWidth = 6.5;
    c.strokeStyle = "#4db5ff";
    c.stroke();
    c.setLineDash([5, 8]);
    c.lineCap = "butt";
    c.strokeStyle = "#fff";
    c.stroke();
    c.setLineDash([]);
    c.lineCap = "round";
  }
  // Arms
  const wave = dance || p.spin ? -2.4 + Math.sin(t * 16.8) * 0.3 : !p.grounded ? -1.9 : p.moving ? Math.sin(phase) * 0.9 : 0.25 + Math.sin(t * 2.2) * 0.08;
  for (const k of [1, -1]) {
    if (k < 0 && !(dance || !p.grounded)) continue;
    c.save();
    c.translate(k > 0 ? 9 : -14, -27);
    c.rotate(k > 0 ? wave : -wave * 0.9);
    c.beginPath();
    c.roundRect(-4.5, -3, 9, 17, 5);
    paint(c, pig.skin, 2.4);
    c.restore();
  }
  c.restore();

  if (p.glow) {
    c.globalAlpha *= Math.min(1, p.glow);
    for (let i = 0; i < 4; i++) {
      const a = t * 3 + (i * TAU) / 4;
      star(c, Math.cos(a) * 38, -38 + Math.sin(a) * 34, 5, a, 4, 0.35);
      c.fillStyle = RAINBOW[(i + Math.floor(t * 6)) % 6];
      c.fill();
    }
  }
  c.restore();
}

function drawHat(c: Ctx, hat: string, t: number) {
  if (hat === "bow") {
    for (const k of [-1, 1]) {
      c.beginPath();
      c.moveTo(-2, -23);
      c.quadraticCurveTo(-2 + k * 12, -39, -2 + k * 20, -31);
      c.quadraticCurveTo(-2 + k * 20, -17, -2, -23);
      paint(c, "#ff5f9e", 2.6);
    }
    ellipse(c, -2, -24, 5, 5);
    paint(c, "#ff8fbd", 2.4);
  } else if (hat === "cap") {
    c.beginPath();
    c.arc(0, -15, 17, Math.PI, 0);
    c.closePath();
    paint(c, "#3fae5a", 2.8);
    c.beginPath();
    c.ellipse(19, -15, 13, 4.5, 0.08, 0, TAU);
    paint(c, "#2f8d47", 2.6);
    ellipse(c, 0, -32, 2.6, 2.6);
    paint(c, "#ffd93b", 1.8);
  } else if (hat === "horn") {
    c.beginPath();
    c.moveTo(-3, -20);
    c.lineTo(10, -47);
    c.lineTo(13, -19);
    c.closePath();
    paint(c, "#fff1a8", 2.6);
    [["#ff8fbd", -25], ["#8fd3ff", -32], ["#c9a5ff", -39]].forEach(([col, y], i) => {
      c.beginPath();
      c.moveTo(-0.5 + i * 3, y as number);
      c.lineTo(12.4 - i * 0.6, (y as number) + 3);
      c.lineWidth = 3;
      c.strokeStyle = col as string;
      c.stroke();
    });
    flower(c, -10, -20, 6, "#ff8fbd", t * 0.3);
  } else if (hat === "flowers") {
    ["#ff7eb0", "#fff", "#a77bff", "#ff9f45", "#fff"].forEach((col, i) => {
      const a = Math.PI * (1.2 + i * 0.155);
      flower(c, Math.cos(a) * 24, Math.sin(a) * 22, 7.5, col, i);
    });
  } else if (hat === "party") {
    c.beginPath();
    c.moveTo(-13, -18);
    c.lineTo(3, -49);
    c.lineTo(14, -18);
    c.quadraticCurveTo(0, -14, -13, -18);
    paint(c, "#4db5ff", 2.6);
    c.fillStyle = "#ffd93b";
    for (const [x, y] of [[-3, -25], [6, -28], [2, -37]]) {
      ellipse(c, x, y, 2.6, 2.6);
      c.fill();
    }
    star(c, 3, -50, 8, t * 2);
    paint(c, "#ff5f9e", 2);
  } else if (hat === "crown") {
    c.beginPath();
    c.moveTo(-15, -17);
    c.lineTo(-18, -37);
    c.lineTo(-8, -28);
    c.lineTo(0, -41);
    c.lineTo(8, -28);
    c.lineTo(18, -37);
    c.lineTo(15, -17);
    c.quadraticCurveTo(0, -13, -15, -17);
    paint(c, "#ffd23b", 2.6);
    [["#ff5d73", -8], ["#4db5ff", 0], ["#5fd068", 8]].forEach(([col, x]) => {
      ellipse(c, x as number, -21, 2.6, 2.6);
      c.fillStyle = col as string;
      c.fill();
    });
  } else if (hat === "shades") {
    for (const x of [-3, 13]) {
      heart(c, x, -4.5, 8);
      paint(c, "#ff3f7f", 2.4);
      ellipse(c, x - 3, -7, 2.2, 1.6);
      c.fillStyle = "rgba(255,255,255,0.8)";
      c.fill();
    }
  }
}

// ---- friends -------------------------------------------------------------------------

export function drawDuck(c: Ctx, x: number, y: number, t: number, mum = false, facing: 1 | -1 = 1, happy = false, theme: ThemeId = "farm") {
  if (drawFamily(c, theme, x, y, t, mum, facing, happy)) return;
  const s = mum ? 1.75 : 0.95;
  const hop = happy ? Math.abs(Math.sin(t * 8)) * 8 : Math.abs(Math.sin(t * 5)) * 2;
  c.save();
  c.translate(x, y - hop);
  c.scale(s * facing, s);
  c.lineJoin = c.lineCap = "round";
  c.strokeStyle = "#ff8a2b";
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(-4, -6);
  c.lineTo(-4, 0);
  c.lineTo(0, 0);
  c.moveTo(5, -6);
  c.lineTo(5, 0);
  c.lineTo(9, 0);
  c.stroke();
  const col = mum ? "#fffaf0" : "#ffdf4d";
  const line = mum ? 1.9 : 2.5;
  c.beginPath();
  c.moveTo(-18, -20);
  c.quadraticCurveTo(-14, -3, 3, -4);
  c.quadraticCurveTo(17, -5, 14, -18);
  c.quadraticCurveTo(0, -24, -8, -17);
  c.closePath();
  paint(c, col, line);
  ellipse(c, 9, -26, 10.5, 10.5);
  paint(c, col, line);
  c.beginPath();
  c.moveTo(17, -28);
  c.quadraticCurveTo(28, -26, 25, -22);
  c.quadraticCurveTo(19, -20, 16, -22);
  c.closePath();
  paint(c, "#ff9f45", line * 0.85);
  ellipse(c, 12, -28, 2.4, 3);
  c.fillStyle = "#3a1c33";
  c.fill();
  c.save();
  c.translate(-5, -14);
  c.rotate(happy ? Math.sin(t * 20) * 0.5 : 0);
  ellipse(c, 0, 0, 8, 5, 0.2);
  paint(c, mum ? "#ffe3ee" : "#ffcb2e", line * 0.75);
  c.restore();
  if (mum) {
    c.beginPath();
    c.moveTo(0, -34);
    c.quadraticCurveTo(8, -45, 18, -34);
    c.closePath();
    paint(c, "#ff7eb0", line);
  }
  c.restore();
}

export function drawGrumpy(c: Ctx, x: number, y: number, theme: ThemeId, t: number, cheered: boolean) {
  const hop = cheered ? Math.abs(Math.sin(t * 7)) * 14 : 0;
  const tilt = cheered ? Math.sin(t * 7) * 0.1 : Math.sin(t * 1.4) * 0.02;
  c.save();
  c.translate(x, y - hop);
  c.rotate(tilt);
  c.lineJoin = c.lineCap = "round";
  const face = (fx: number, fy: number, gap: number) => {
    for (const k of [-1, 1]) {
      if (cheered) {
        c.beginPath();
        c.arc(fx + k * gap, fy, 5, Math.PI * 1.05, Math.PI * 1.95);
        c.lineWidth = 3;
        c.strokeStyle = INK;
        c.stroke();
      } else {
        ellipse(c, fx + k * gap, fy, 6, 6.5);
        paint(c, "#fff", 2);
        ellipse(c, fx + k * gap - 1.5, fy + 1.5, 2.8, 3.2);
        c.fillStyle = "#3a1c33";
        c.fill();
        c.beginPath();
        c.moveTo(fx + k * (gap - 6), fy - 5);
        c.lineTo(fx + k * (gap + 7), fy - 10);
        c.lineWidth = 3.4;
        c.strokeStyle = INK;
        c.stroke();
      }
    }
    c.beginPath();
    if (cheered) c.arc(fx, fy + 11, 7, 0.1, Math.PI - 0.1);
    else c.arc(fx, fy + 20, 6, Math.PI * 1.15, Math.PI * 1.85);
    c.lineWidth = 3;
    c.strokeStyle = INK;
    c.stroke();
    c.fillStyle = "rgba(255,95,130,0.4)";
    for (const k of [-1, 1]) {
      ellipse(c, fx + k * (gap + 7), fy + 9, 4.5, 3.2);
      c.fill();
    }
  };
  if (drawGrumpyBody(c, theme, t, cheered, face)) {
    // One of the newer worlds: already drawn.
  } else if (theme === "farm") {
    c.beginPath();
    c.moveTo(12, -20);
    c.bezierCurveTo(44, -22, 40, -62, 24, -58);
    c.bezierCurveTo(30, -44, 22, -36, 8, -34);
    paint(c, "#38a37f");
    ellipse(c, 0, -28, 24, 25);
    paint(c, "#ff9b52");
    for (const k of [-9, 0, 9]) {
      ellipse(c, k, -60 + Math.abs(k) * 0.5, 6, 8);
      paint(c, "#ff4f5f", 2.4);
    }
    ellipse(c, 0, -42, 20, 18);
    paint(c, "#fff3e0");
    face(0, -45, 8);
    c.beginPath();
    c.moveTo(-5, -38);
    c.lineTo(5, -38);
    c.lineTo(0, -31);
    c.closePath();
    paint(c, "#ffc83b", 2.2);
  } else if (theme === "hills") {
    for (const k of [-1, 1]) {
      c.beginPath();
      c.moveTo(k * 9, -58);
      c.quadraticCurveTo(k * 14, -80, k * 28, -74);
      c.quadraticCurveTo(k * 22, -66, k * 18, -52);
      paint(c, "#d9b98a", 2.6);
    }
    rounded(c, -26, -40, 52, 38, 17);
    paint(c, "#f5f1ea");
    ellipse(c, 0, -46, 22, 21);
    paint(c, "#fffdf8");
    face(0, -49, 9);
    c.beginPath();
    c.moveTo(-6, -27);
    c.lineTo(6, -27);
    c.lineTo(0, -12);
    c.closePath();
    paint(c, "#d8cdbd", 2.2);
  } else if (theme === "clouds") {
    c.beginPath();
    c.arc(-20, -26, 17, 0.6 * Math.PI, 1.45 * Math.PI);
    c.arc(-6, -46, 20, 1.05 * Math.PI, 1.75 * Math.PI);
    c.arc(18, -36, 18, 1.4 * Math.PI, 0.2 * Math.PI);
    c.arc(14, -20, 16, 0, 0.5 * Math.PI);
    c.closePath();
    paint(c, cheered ? "#ffffff" : "#aebbd6");
    if (!cheered)
      for (const k of [-12, 2, 16]) {
        const d = (t * 40 + k * 7) % 16;
        ellipse(c, k, -2 + d * 0.2, 2.4, 4);
        c.fillStyle = "#6ab8ff";
        c.fill();
      }
    else rainbowArc(c, 0, -40, 44, 3.4);
    face(0, -36, 10);
  } else if (theme === "beach") {
    for (const k of [-1, 1]) {
      c.beginPath();
      c.moveTo(k * 22, -20);
      c.lineTo(k * 34, -38);
      c.lineWidth = 7;
      c.strokeStyle = INK;
      c.stroke();
      c.lineWidth = 3;
      c.strokeStyle = "#ff7b5e";
      c.stroke();
      c.beginPath();
      c.arc(k * 36, -46, 12, k > 0 ? -0.9 : -1.6, k > 0 ? 4.7 : 4.0);
      c.lineTo(k * 36, -46);
      c.closePath();
      paint(c, "#ff7b5e", 2.8);
      for (const j of [0, 1]) {
        c.beginPath();
        c.moveTo(k * (18 + j * 7), -8);
        c.lineTo(k * (28 + j * 8), 0);
        c.lineWidth = 4;
        c.strokeStyle = "#d9553c";
        c.stroke();
      }
    }
    ellipse(c, 0, -22, 30, 21);
    paint(c, "#ff8a6b");
    face(0, -27, 10);
  } else {
    ellipse(c, 0, -30, 25, 30);
    paint(c, theme === "party" ? "#8a6fd1" : "#a77a56");
    ellipse(c, 0, -20, 16, 18);
    c.fillStyle = theme === "party" ? "#c6b2f5" : "#e8cba6";
    c.fill();
    for (const k of [-1, 1]) {
      c.beginPath();
      c.moveTo(k * 6, -56);
      c.lineTo(k * 22, -70);
      c.lineTo(k * 22, -46);
      c.closePath();
      paint(c, theme === "party" ? "#8a6fd1" : "#a77a56", 2.6);
      c.save();
      c.translate(k * 23, -30);
      c.rotate(cheered ? -k * (1.6 + Math.sin(t * 14) * 0.4) : k * -0.1);
      ellipse(c, 0, 10, 7, 16);
      paint(c, theme === "party" ? "#7256b8" : "#8b6242", 2.6);
      c.restore();
    }
    face(0, -46, 10);
    c.beginPath();
    c.moveTo(-4, -40);
    c.lineTo(4, -40);
    c.lineTo(0, -33);
    c.closePath();
    paint(c, "#ffb13b", 2);
  }
  c.restore();
}

/** The bird that carries fallen friends home in a bubble. */
export function drawRescue(c: Ctx, x: number, y: number, r: number, t: number) {
  drawBubble(c, x, y, r, t);
  c.save();
  c.translate(x, y - r - 40);
  c.lineJoin = c.lineCap = "round";
  c.beginPath();
  c.moveTo(-8, 14);
  c.lineTo(0, 42);
  c.moveTo(8, 14);
  c.lineTo(0, 42);
  c.lineWidth = 2.5;
  c.strokeStyle = INK;
  c.stroke();
  const flap = Math.sin(t * 22);
  for (const k of [-1, 1]) {
    c.beginPath();
    c.moveTo(k * 10, 0);
    c.quadraticCurveTo(k * 34, -26 * flap - 8, k * 50, -18 * flap);
    c.quadraticCurveTo(k * 32, 10, k * 10, 10);
    c.closePath();
    paint(c, "#6cc7ff", 2.8);
  }
  ellipse(c, 0, 2, 19, 17);
  paint(c, "#8ad6ff");
  ellipse(c, 0, 9, 11, 9);
  c.fillStyle = "#fff";
  c.fill();
  for (const k of [-6, 6]) {
    ellipse(c, k, -3, 2.6, 3.4);
    c.fillStyle = "#3a1c33";
    c.fill();
  }
  c.beginPath();
  c.moveTo(-5, 2);
  c.lineTo(5, 2);
  c.lineTo(0, 9);
  c.closePath();
  paint(c, "#ffb13b", 2);
  c.restore();
}

export function drawBubble(c: Ctx, x: number, y: number, r: number, t: number) {
  const w = Math.sin(t * 6) * 0.03;
  ellipse(c, x, y, r * (1 + w), r * (1 - w));
  const g = c.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r);
  g.addColorStop(0, "rgba(255,255,255,0.08)");
  g.addColorStop(0.75, "rgba(150,220,255,0.14)");
  g.addColorStop(0.92, "rgba(255,170,230,0.34)");
  g.addColorStop(1, "rgba(150,220,255,0.6)");
  c.fillStyle = g;
  c.fill();
  c.lineWidth = 2.4;
  c.strokeStyle = "rgba(255,255,255,0.9)";
  c.stroke();
  c.beginPath();
  c.arc(x, y, r * 0.78, Math.PI * 1.1, Math.PI * 1.42);
  c.lineWidth = r * 0.09;
  c.lineCap = "round";
  c.stroke();
}

export function drawButterfly(c: Ctx, x: number, y: number, t: number) {
  const f = 0.35 + Math.abs(Math.sin(t * 11)) * 0.65;
  c.save();
  c.translate(x, y);
  c.lineJoin = "round";
  for (const k of [-1, 1]) {
    ellipse(c, k * 12 * f, -6, 12 * f, 12, k * 0.4);
    paint(c, "#ff8fd0", 2.2);
    ellipse(c, k * 9 * f, 8, 8 * f, 8);
    paint(c, "#ffd93b", 2.2);
  }
  ellipse(c, 0, 0, 3.4, 13);
  paint(c, "#7a4bb0", 2);
  c.restore();
}

// ---- treasure, puddles and bouncy things ----------------------------------------------

export function drawPickup(c: Ctx, type: "h" | "s" | "w", x: number, y: number, t: number) {
  const bob = Math.sin(t * 3 + x * 0.013) * 5;
  const pulse = 1 + Math.sin(t * 5 + x * 0.02) * 0.05;
  c.save();
  c.translate(x, y + bob);
  c.lineJoin = c.lineCap = "round";
  if (type === "h") {
    c.scale(pulse, pulse);
    heart(c, 0, 0, 16);
    paint(c, "#ff4f86", 3);
    ellipse(c, -7, -5, 4.5, 3, -0.6);
    c.fillStyle = "rgba(255,255,255,0.85)";
    c.fill();
  } else if (type === "s") {
    c.rotate(Math.sin(t * 2) * 0.2);
    c.scale(pulse, pulse);
    star(c, 0, 0, 27);
    paint(c, "#ffd93b", 3);
    for (const k of [-5, 5]) {
      ellipse(c, k, -1, 2, 3);
      c.fillStyle = INK;
      c.fill();
    }
    c.beginPath();
    c.arc(0, 3, 4, 0.2, Math.PI - 0.2);
    c.lineWidth = 2;
    c.stroke();
  } else {
    c.save();
    c.rotate(t * 0.7);
    for (let i = 0; i < 8; i++) {
      c.rotate(TAU / 8);
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(-7, -44);
      c.lineTo(7, -44);
      c.closePath();
      c.fillStyle = "rgba(255,240,150,0.4)";
      c.fill();
    }
    c.restore();
    drawWelly(c, 0, 22, 1.5);
  }
  c.restore();
}
export function drawWelly(c: Ctx, x: number, y: number, s: number, found = true) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.lineJoin = "round";
  c.beginPath();
  c.moveTo(-10, -30);
  c.lineTo(6, -30);
  c.lineTo(6, -13);
  c.quadraticCurveTo(19, -13, 18, -1);
  c.lineTo(-11, -1);
  c.closePath();
  paint(c, found ? "#ffcb2e" : "rgba(255,255,255,0.45)", 2.6, found ? INK : "rgba(90,42,68,0.45)");
  if (found) {
    c.fillStyle = "#ffe98a";
    c.fillRect(-6.5, -26, 3.5, 17);
    c.fillStyle = "#f0a818";
    c.fillRect(-10, -5, 27, 3);
  }
  c.restore();
}

export const PUDDLE_COLOURS = { m: ["#9a6a42", "#7b4f2d", "#c39468"], r: ["#ff9fd0", "#e86fb0", "#fff"], u: ["#8fe3ff", "#4fbbe8", "#fff"], n: ["#ffd06b", "#ee9f35", "#fff6c9"] } as const;

export function drawPuddle(c: Ctx, type: "m" | "r" | "u" | "n", x0: number, x1: number, y: number, t: number, wobble: number, splashed: boolean, note = 0) {
  const cx = (x0 + x1) / 2;
  const rx = (x1 - x0) / 2 - 3;
  const wob = wobble * Math.sin(t * 26) * 0.16;
  const ry = Math.min(15, 9 + rx * 0.05) * (1 + wob);
  const [col, dark, light] = PUDDLE_COLOURS[type];
  c.save();
  c.translate(cx, y + 5);
  ellipse(c, 0, 3, rx + 3, ry + 1);
  c.fillStyle = "rgba(60,25,40,0.22)";
  c.fill();
  ellipse(c, 0, 0, rx * (1 + wob * 0.2), ry);
  const fill = type === "n" ? RAINBOW[note % 6] : col;
  paint(c, fill, 2.8, type === "m" ? "#5a3820" : type === "n" ? INK : dark);
  c.save();
  ellipse(c, 0, 0, rx - 1, ry - 1.5);
  c.clip();
  if (type === "r") RAINBOW.forEach((r, i) => {
    ellipse(c, Math.sin(t * 1.5) * 4, 0, rx * (1 - i * 0.16), ry * (1 - i * 0.16));
    c.fillStyle = r;
    c.fill();
  });
  for (let i = 0; i < 3; i++) {
    const k = ((t * 0.32 + i / 3) % 1);
    ellipse(c, (hash(i + x0) - 0.5) * rx, 0, rx * 0.5 * k, ry * 0.6 * k);
    c.lineWidth = 1.8;
    c.strokeStyle = light;
    c.globalAlpha = (1 - k) * 0.55;
    c.stroke();
  }
  c.globalAlpha = 0.75;
  ellipse(c, -rx * 0.45, -ry * 0.38, rx * 0.24, ry * 0.18);
  c.fillStyle = type === "m" ? "#d8ab80" : "#fff";
  c.fill();
  c.restore();
  // A floating symbol says what each puddle does, not only its colour.
  const lift = Math.sin(t * 2.6 + x0) * 3;
  if (type === "u")
    for (let i = 0; i < 4; i++) {
      const k = (t * 0.45 + i * 0.27 + hash(x0)) % 1;
      drawBubbleDot(c, (hash(i * 3 + x0) - 0.5) * rx * 1.4, -k * 70, 5 + hash(i) * 6, 1 - k);
    }
  if (type === "n") {
    c.globalAlpha = splashed ? 0.45 : 1;
    c.font = "800 30px 'Baloo 2', sans-serif";
    c.textAlign = "center";
    c.lineWidth = 5;
    c.strokeStyle = "#fff";
    c.lineJoin = "round";
    c.strokeText(note % 2 ? "♫" : "♪", 0, -20 + lift);
    c.fillStyle = RAINBOW[note % 6];
    c.fillText(note % 2 ? "♫" : "♪", 0, -20 + lift);
  }
  if (type === "r")
    for (let i = 0; i < 3; i++) {
      const k = (t * 0.6 + i / 3) % 1;
      star(c, (hash(i + x0 * 2) - 0.5) * rx * 1.5, -8 - k * 40, 6 * (1 - k) + 1, t * 2, 4, 0.35);
      c.globalAlpha = 1 - k;
      c.fillStyle = RAINBOW[(i * 2) % 6];
      c.fill();
    }
  c.restore();
}
function drawBubbleDot(c: Ctx, x: number, y: number, r: number, a: number) {
  c.globalAlpha = Math.max(0, a);
  ellipse(c, x, y, r, r);
  c.fillStyle = "rgba(190,238,255,0.5)";
  c.fill();
  c.lineWidth = 1.8;
  c.strokeStyle = "#fff";
  c.stroke();
}

export function drawMushroom(c: Ctx, x: number, y: number, bounce: number, t: number) {
  const s = 1 - Math.sin(bounce * Math.PI * 3) * bounce * 0.28;
  c.save();
  c.translate(x, y);
  c.scale(2 - s, s);
  c.lineJoin = "round";
  rounded(c, -13, -28, 26, 29, 9);
  paint(c, "#fff3dd");
  c.beginPath();
  c.moveTo(-38, -25);
  c.bezierCurveTo(-38, -66, 38, -66, 38, -25);
  c.quadraticCurveTo(0, -15, -38, -25);
  c.closePath();
  paint(c, "#ff5f8f");
  c.fillStyle = "#fff";
  for (const [dx, dy, r] of [[-20, -35, 6], [2, -45, 7.5], [22, -34, 5.5]]) {
    ellipse(c, dx, dy, r, r * 0.8);
    c.fill();
  }
  for (const k of [-5, 5]) {
    ellipse(c, k, -13, 2, t % 4 < 0.12 ? 0.6 : 3);
    c.fillStyle = INK;
    c.fill();
  }
  c.beginPath();
  c.arc(0, -10, 3.5, 0.2, Math.PI - 0.2);
  c.lineWidth = 2;
  c.strokeStyle = INK;
  c.stroke();
  c.restore();
}

export function drawTrampoline(c: Ctx, x: number, y: number, t: number) {
  c.save();
  c.translate(x, y);
  c.lineCap = c.lineJoin = "round";
  c.lineWidth = 7;
  c.strokeStyle = INK;
  for (const k of [-32, 32]) {
    c.beginPath();
    c.moveTo(k, -20);
    c.lineTo(k * 1.12, 0);
    c.stroke();
  }
  rounded(c, -46, -30, 92, 13, 7);
  paint(c, "#a77bff");
  for (let i = 0; i < 6; i++) {
    c.fillStyle = RAINBOW[i];
    c.fillRect(-40 + i * 13.4, -27, 13.4, 7);
  }
  for (let i = 0; i < 3; i++) {
    const k = (t * 1.1 + i / 3) % 1;
    c.globalAlpha = Math.sin(k * Math.PI);
    c.beginPath();
    c.moveTo(-13, -48 - k * 52);
    c.lineTo(0, -62 - k * 52);
    c.lineTo(13, -48 - k * 52);
    c.lineWidth = 11;
    c.strokeStyle = INK;
    c.stroke();
    c.lineWidth = 6;
    c.strokeStyle = "#ffd93b";
    c.stroke();
  }
  c.restore();
}

export function drawGoal(c: Ctx, x: number, y: number, t: number, wobble: number) {
  c.save();
  c.translate(x, y);
  c.lineJoin = c.lineCap = "round";
  // Bunting behind the puddle
  for (const k of [-1, 1]) {
    rounded(c, k * 232 - 6, -168, 12, 170, 5);
    paint(c, "#fff");
    for (let i = 0; i < 6; i++) {
      c.fillStyle = RAINBOW[i];
      c.fillRect(k * 232 - 4.5, -160 + i * 27, 9, 13);
    }
    star(c, k * 232, -180, 20, Math.sin(t * 2) * 0.3);
    paint(c, "#ffd93b");
  }
  const sag = (u: number) => -160 + Math.sin(u * Math.PI) * 46 + Math.sin(t * 2 + u * 9) * 2;
  c.beginPath();
  for (let i = 0; i <= 24; i++) c.lineTo(-232 + (i / 24) * 464, sag(i / 24));
  c.lineWidth = 3;
  c.strokeStyle = INK;
  c.stroke();
  for (let i = 0; i < 11; i++) {
    const u = (i + 0.5) / 11;
    const fx = -232 + u * 464;
    const fy = sag(u);
    c.beginPath();
    c.moveTo(fx - 13, fy);
    c.lineTo(fx + 13, fy);
    c.lineTo(fx + Math.sin(t * 5 + i) * 3, fy + 25);
    c.closePath();
    paint(c, RAINBOW[i % 6], 2.2);
  }
  const w = 1 + wobble * Math.sin(t * 20) * 0.05;
  ellipse(c, 0, 10, 208, 27);
  c.fillStyle = "rgba(60,25,40,0.25)";
  c.fill();
  ellipse(c, 0, 6, 202 * w, 25 / w);
  paint(c, "#96653c", 4, "#5a3820");
  c.save();
  ellipse(c, 0, 6, 199, 23);
  c.clip();
  ellipse(c, 0, 14, 178, 16);
  c.fillStyle = "#7f5230";
  c.fill();
  for (let i = 0; i < 7; i++) {
    const k = (t * 0.4 + hash(i)) % 1;
    const bx = (hash(i + 9) - 0.5) * 320;
    const r = 4 + k * 13;
    ellipse(c, bx, 5 + (hash(i + 4) - 0.5) * 16, r, r * 0.62);
    c.globalAlpha = 1 - k;
    paint(c, "#b98556", 1.8, "#5a3820");
  }
  c.globalAlpha = 0.8;
  ellipse(c, -80, -4, 54, 4);
  c.fillStyle = "#cda077";
  c.fill();
  c.restore();
  for (let i = 0; i < 6; i++) {
    const k = (t * 0.5 + i / 6) % 1;
    star(c, (hash(i + 30) - 0.5) * 380, -10 - k * 90, 9 * Math.sin(k * Math.PI), t + i, 4, 0.35);
    c.fillStyle = "#fff6b0";
    c.fill();
  }
  c.restore();
}

// ---- vehicles -------------------------------------------------------------------------------

/** `riders` is called at the right moment so pigs sit inside, not on top. */
export function drawVehicle(
  c: Ctx,
  v: { type: VehicleType; x: number; y: number; facing: 1 | -1; tilt: number; wheel: number; squash: number; honk: number; vx: number },
  t: number,
  occupied: number,
  riders: (seatX: number, seatY: number, i: number) => void,
) {
  c.save();
  c.translate(v.x, v.y);
  c.rotate(v.type === "H" || v.type === "S" ? v.tilt : v.tilt * (v.type === "U" ? 0.7 : 1));
  c.scale(v.facing * (1 + v.squash * 0.4), 1 - v.squash * 0.6);
  c.lineJoin = c.lineCap = "round";
  const seat = (x: number, y: number, gap: number) => {
    for (let i = occupied - 1; i >= 0; i--) riders(x - i * gap, y, i);
  };
  if (v.type === "C") {
    const hum = occupied ? Math.sin(t * 40) * 0.8 : 0;
    c.translate(0, hum);
    // Flag
    c.beginPath();
    c.moveTo(-52, -40);
    c.lineTo(-57, -92);
    c.lineWidth = 3;
    c.strokeStyle = INK;
    c.stroke();
    c.beginPath();
    c.moveTo(-57, -92);
    c.quadraticCurveTo(-78, -96 + Math.sin(t * 9) * 4, -92, -84 + Math.sin(t * 9 + 1) * 4);
    c.quadraticCurveTo(-74, -80, -55, -72);
    c.closePath();
    paint(c, "#ff5f9e", 2.6);
    seat(8, -26, 32);
    // Body
    c.beginPath();
    c.moveTo(-64, -20);
    c.quadraticCurveTo(-66, -44, -46, -44);
    c.lineTo(20, -44);
    c.quadraticCurveTo(34, -46, 44, -38);
    c.quadraticCurveTo(68, -34, 66, -18);
    c.quadraticCurveTo(66, -12, 58, -12);
    c.lineTo(-58, -12);
    c.quadraticCurveTo(-64, -12, -64, -20);
    c.closePath();
    paint(c, "#ff7d3b", 3.4);
    c.fillStyle = "#ffb27d";
    rounded(c, -52, -40, 66, 6, 3);
    c.fill();
    heart(c, -8, -24, 9);
    paint(c, "#fff", 0);
    for (let i = 0; i < 6; i++) {
      c.fillStyle = RAINBOW[i];
      c.fillRect(-56 + i * 4.6, -30, 4.7, 16);
    }
    // Windscreen, lamp and smile
    c.beginPath();
    c.moveTo(26, -44);
    c.lineTo(34, -68);
    c.lineWidth = 8;
    c.strokeStyle = INK;
    c.stroke();
    c.lineWidth = 3.5;
    c.strokeStyle = "#c8f0ff";
    c.stroke();
    ellipse(c, 58, -29, 8, 8.5);
    paint(c, "#fff6b0", 2.8);
    if (v.honk > 0) {
      c.lineWidth = 4;
      c.strokeStyle = "#ffd93b";
      for (const a of [-0.5, 0, 0.5]) {
        c.beginPath();
        c.moveTo(74 + Math.cos(a) * 6, -30 + Math.sin(a) * 16);
        c.lineTo(74 + Math.cos(a) * 20, -30 + Math.sin(a) * 32);
        c.stroke();
      }
    }
    for (const x of [-38, 38]) {
      c.save();
      c.translate(x, -15 - hum);
      ellipse(c, 0, 0, 19, 19);
      paint(c, "#5c4a63", 3.4);
      c.rotate(v.wheel);
      ellipse(c, 0, 0, 10.5, 10.5);
      paint(c, "#ffd93b", 2.6);
      flower(c, 0, 0, 8, "#fff");
      c.restore();
    }
  } else if (v.type === "H") {
    const bob = occupied ? Math.sin(t * 5) * 2 : 0;
    c.translate(0, bob);
    // Tail
    c.beginPath();
    c.moveTo(-30, -62);
    c.lineTo(-86, -72);
    c.lineTo(-88, -60);
    c.lineTo(-28, -36);
    c.closePath();
    paint(c, "#ff8fc0", 3.2);
    c.save();
    c.translate(-88, -68);
    c.rotate(t * (occupied ? 24 : 1));
    for (let i = 0; i < 4; i++) {
      c.rotate(Math.PI / 2);
      ellipse(c, 9, 0, 9, 4);
      paint(c, "#fff", 2);
    }
    c.restore();
    // Skids
    c.lineWidth = 4.5;
    c.strokeStyle = INK;
    c.beginPath();
    c.moveTo(-34, -3);
    c.lineTo(38, -3);
    c.quadraticCurveTo(46, -4, 47, -11);
    c.moveTo(-18, -20);
    c.lineTo(-22, -4);
    c.moveTo(20, -20);
    c.lineTo(24, -4);
    c.stroke();
    // Heart-shaped cabin
    ellipse(c, 6, -47, 50, 34);
    paint(c, "#ff5f9e", 3.4);
    c.save();
    ellipse(c, 6, -47, 48, 32);
    c.clip();
    ellipse(c, 2, -17, 56, 14);
    c.fillStyle = "#e2407f";
    c.fill();
    ellipse(c, 14, -56, 40, 24);
    c.fillStyle = "#c9f0ff";
    c.fill();
    c.restore();
    c.save();
    c.beginPath();
    c.rect(-60, -150, 140, 117);
    c.clip();
    seat(18, -20, 26);
    c.restore();
    c.beginPath();
    c.ellipse(14, -56, 40, 24, 0, 0, TAU);
    c.lineWidth = 3;
    c.strokeStyle = INK;
    c.stroke();
    c.fillStyle = "rgba(255,255,255,0.28)";
    c.fill();
    heart(c, -26, -40, 9);
    paint(c, "#fff", 0);
    // Rotor
    c.beginPath();
    c.moveTo(4, -80);
    c.lineTo(4, -97);
    c.lineWidth = 6;
    c.strokeStyle = INK;
    c.stroke();
    const spin = occupied ? Math.abs(Math.sin(t * 30)) : 0.95;
    ellipse(c, 4, -98, 74 * Math.max(0.25, spin), 5.5);
    paint(c, occupied ? "rgba(255,255,255,0.75)" : "#fff", 2.6);
    heart(c, 4, -101, 8);
    paint(c, "#ffd93b", 2.2);
  } else if (drawRide(c, v.type, t, v.wheel, v.vx, Math.abs(v.tilt) > 0.1, seat)) {
    // One of the animal rides: already drawn.
  } else {
    const run = Math.abs(v.vx) > 40 && Math.abs(v.tilt) < 0.1;
    const phase = v.wheel * 0.9;
    const hop = run ? Math.abs(Math.sin(phase)) * 5 : 0;
    c.translate(0, -hop);
    // Rainbow tail
    for (let i = 0; i < 6; i++) {
      c.beginPath();
      c.moveTo(-40, -50 + i * 1.5);
      c.quadraticCurveTo(-68, -62 + i * 6, -80 + i * 2, -30 + i * 6 + Math.sin(t * 6 + i * 0.5) * 6);
      c.lineWidth = 6;
      c.strokeStyle = RAINBOW[i];
      c.stroke();
    }
    [-28, -14, 20, 34].forEach((x, i) => {
      const a = run ? Math.sin(phase + (i % 2) * Math.PI + (i > 1 ? 0.6 : 0)) * 0.6 : Math.abs(v.tilt) > 0.1 ? (i > 1 ? -0.7 : 0.7) : 0;
      c.save();
      c.translate(x, -28);
      c.rotate(a);
      rounded(c, -6, -4, 12, 32, 5);
      paint(c, i % 2 ? "#fff" : "#f0e4ff", 2.8);
      rounded(c, -6.5, 20, 13, 9 + hop * 0, 3);
      paint(c, "#ffd23b", 2.4);
      c.restore();
    });
    ellipse(c, 2, -42, 46, 22);
    paint(c, "#fff", 3.2);
    // Neck and head
    c.beginPath();
    c.moveTo(22, -46);
    c.quadraticCurveTo(34, -78, 44, -88);
    c.lineTo(66, -76);
    c.quadraticCurveTo(54, -56, 46, -36);
    c.closePath();
    paint(c, "#fff", 3);
    seat(-6, -48, 28);
    ellipse(c, 60, -84, 21, 15, 0.25);
    paint(c, "#fff", 3);
    ellipse(c, 73, -79, 9, 9);
    paint(c, "#ffd6e8", 2.4);
    c.beginPath();
    c.moveTo(52, -97);
    c.lineTo(66, -126);
    c.lineTo(67, -96);
    c.closePath();
    paint(c, "#ffe46b", 2.6);
    c.beginPath();
    c.moveTo(42, -94);
    c.lineTo(42, -112);
    c.lineTo(53, -98);
    c.closePath();
    paint(c, "#fff", 2.6);
    ellipse(c, 61, -87, 3, 4.4);
    c.fillStyle = "#3a1c33";
    c.fill();
    ellipse(c, 60, -89, 1.2, 1.4);
    c.fillStyle = "#fff";
    c.fill();
    ellipse(c, 54, -78, 4.5, 3);
    c.fillStyle = "rgba(255,95,150,0.4)";
    c.fill();
    for (let i = 0; i < 6; i++) {
      c.beginPath();
      c.moveTo(48 - i * 3.4, -100 + i * 7);
      c.quadraticCurveTo(30 - i * 3, -98 + i * 9, 26 - i * 1.5 + Math.sin(t * 6 + i) * 3, -80 + i * 7);
      c.lineWidth = 7;
      c.strokeStyle = RAINBOW[i];
      c.stroke();
    }
  }
  c.restore();
}

// ---- pretty things -----------------------------------------------------------------------------

export function drawProp(c: Ctx, type: string, x: number, y: number, theme: ThemeId, t: number, seed: number) {
  c.save();
  c.translate(x, y);
  c.lineJoin = c.lineCap = "round";
  const sway = Math.sin(t * 1.6 + seed) * 0.05;
  const r = hash(seed);
  if (type === "f") {
    for (let i = 0; i < 3; i++) {
      const dx = (i - 1) * 18 + hash(seed + i) * 6;
      const h = 22 + hash(seed * 3 + i) * 20;
      const bend = Math.sin(t * 2 + i + seed) * 4;
      c.beginPath();
      c.moveTo(dx, 2);
      c.quadraticCurveTo(dx, -h / 2, dx + bend, -h);
      c.lineWidth = 4;
      c.strokeStyle = theme === "party" ? "#3f8f86" : "#4cae5b";
      c.stroke();
      const col = ["#ff7eb0", "#fff", "#a77bff", "#ff9f45", "#ff5d73"][Math.floor(hash(seed + i * 7) * 5)];
      if ((theme === "beach" || theme === "sea") && i === 1) {
        star(c, dx, -8, 13, r);
        paint(c, "#ff9f7a", 2.2);
      } else flower(c, dx + bend, -h, 11, col, seed + i);
    }
  } else if (type === "R") drawTreehouse(c, t);
  else if (type === "t" && theme === "ice") {
    rounded(c, -8, -24, 16, 26, 4);
    paint(c, "#a8714a");
    for (let i = 0; i < 3; i++) {
      const w = 48 - i * 11;
      const y = -18 - i * 34;
      c.beginPath();
      c.moveTo(-w, y);
      c.lineTo(0, y - 58);
      c.lineTo(w, y);
      c.quadraticCurveTo(0, y + 12, -w, y);
      paint(c, "#4f9f8c");
      c.beginPath();
      c.moveTo(-w * 0.48, y - 29);
      c.lineTo(0, y - 58);
      c.lineTo(w * 0.48, y - 29);
      c.quadraticCurveTo(w * 0.2, y - 18, 0, y - 28);
      c.quadraticCurveTo(-w * 0.2, y - 18, -w * 0.48, y - 29);
      paint(c, "#fff", 2.4);
    }
    star(c, 0, -150, 14, sway * 4);
    paint(c, "#ffd93b", 2.6);
  } else if (type === "t" && theme === "desert") {
    for (const [k, h] of [[-1, -92], [1, -112]]) {
      for (const [w, col] of [[25, INK], [19, "#5cbf6a"]] as const) {
        c.beginPath();
        c.moveTo(0, -48 - (k > 0 ? 16 : 0));
        c.lineTo(k * 38, -48 - (k > 0 ? 16 : 0));
        c.lineTo(k * 38, h);
        c.lineWidth = w;
        c.strokeStyle = col;
        c.stroke();
      }
    }
    rounded(c, -16, -140, 32, 143, 16);
    paint(c, "#6cd07a");
    c.lineWidth = 2.6;
    c.strokeStyle = "#46a356";
    for (const k of [-6, 6]) {
      c.beginPath();
      c.moveTo(k, -126);
      c.lineTo(k, -6);
      c.stroke();
    }
    flower(c, 0, -143, 13, "#ff7eb0", 0.3);
    flower(c, 38, -124, 9, "#ffb13b", 0.3);
  } else if (type === "t" && theme === "sea") {
    for (let i = 0; i < 4; i++) {
      const x = -30 + i * 20;
      const h = 90 + hash(seed + i) * 80;
      for (const [w, col] of [[17, INK], [11, i % 2 ? "#4fc79a" : "#37ad86"]] as const) {
        c.beginPath();
        c.moveTo(x, 2);
        for (let k = 1; k <= 8; k++) c.lineTo(x + Math.sin(t * 1.6 + k * 0.8 + i) * k * 2.2, 2 - (h * k) / 8);
        c.lineWidth = w;
        c.strokeStyle = col;
        c.stroke();
      }
    }
  } else if (type === "t") {
    if (theme === "beach") {
      c.beginPath();
      c.moveTo(-9, 2);
      c.quadraticCurveTo(-8, -90, 14, -150);
      c.lineTo(26, -146);
      c.quadraticCurveTo(10, -90, 11, 2);
      c.closePath();
      paint(c, "#d9a066");
      for (let i = 0; i < 6; i++) {
        c.save();
        c.translate(20, -150);
        c.rotate(-2.9 + i * 0.52 + sway);
        c.beginPath();
        c.moveTo(0, 0);
        c.quadraticCurveTo(42, -24, 84, 14);
        c.quadraticCurveTo(40, 4, 0, 8);
        c.closePath();
        paint(c, i % 2 ? "#43bf73" : "#5fd68a", 2.6);
        c.restore();
      }
      for (const [k, j] of [[12, -140], [27, -138]]) {
        ellipse(c, k, j, 8, 8);
        paint(c, "#a8714a", 2.4);
      }
    } else if (theme === "clouds") {
      // A star on a candy stick
      rounded(c, -5, -110, 10, 112, 5);
      paint(c, "#fff");
      c.save();
      rounded(c, -3.5, -108, 7, 108, 4);
      c.clip();
      for (let i = 0; i < 9; i++) {
        c.fillStyle = RAINBOW[i % 6];
        c.fillRect(-5, -108 + i * 13, 10, 6);
      }
      c.restore();
      star(c, 0, -122, 34, sway * 3);
      paint(c, "#ffe46b");
    } else {
      c.rotate(sway * 0.5);
      const h = 88 + r * 40;
      c.beginPath();
      c.moveTo(-13, 3);
      c.quadraticCurveTo(-7, -30, -8, -h);
      c.lineTo(8, -h);
      c.quadraticCurveTo(7, -30, 14, 3);
      c.closePath();
      paint(c, "#a8714a");
      const leaf = theme === "forest" ? ["#ff9fc6", "#ffb9d6"] : theme === "party" ? ["#4e8fae", "#68aec6"] : ["#58b95f", "#78d06f"];
      c.beginPath();
      c.arc(-34, -h - 8, 30, 0.4 * Math.PI, 1.4 * Math.PI);
      c.arc(-6, -h - 40, 36, 1.05 * Math.PI, 1.85 * Math.PI);
      c.arc(34, -h - 14, 32, 1.45 * Math.PI, 0.5 * Math.PI);
      c.closePath();
      paint(c, leaf[0], 3.2);
      ellipse(c, -12, -h - 34, 22, 15, -0.4);
      c.fillStyle = leaf[1];
      c.fill();
      for (let i = 0; i < 4; i++) {
        const ax = -36 + i * 23;
        const ay = -h - 6 - hash(seed + i) * 32;
        if (theme === "party") {
          ellipse(c, ax, ay, 6, 6);
          c.fillStyle = RAINBOW[(i + Math.floor(t * 2)) % 6];
          c.fill();
        } else {
          heart(c, ax, ay, 7);
          paint(c, theme === "forest" ? "#ff4f86" : "#ff5d5d", 2);
        }
      }
    }
  } else if (type === "B") {
    c.beginPath();
    c.arc(-22, -13, 17, 0.75 * Math.PI, 1.6 * Math.PI);
    c.arc(2, -25, 21, 1.1 * Math.PI, 1.9 * Math.PI);
    c.arc(25, -13, 16, 1.4 * Math.PI, 0.3 * Math.PI);
    c.closePath();
    paint(c, theme === "clouds" || theme === "ice" ? "#fff" : theme === "sea" ? "#ff8a8a" : theme === "desert" ? "#a9cf7a" : theme === "beach" ? "#8fd68a" : theme === "party" ? "#43799a" : "#69c567");
    for (let i = 0; i < 4; i++) flower(c, -22 + i * 15, -12 - (i % 2) * 14, 5.5, ["#fff", "#ff9fc6"][i % 2], i);
  } else if (type === "F") {
    for (const k of [-22, 0, 22]) {
      c.beginPath();
      c.moveTo(k - 8, 2);
      c.lineTo(k - 8, -34);
      c.lineTo(k, -43);
      c.lineTo(k + 8, -34);
      c.lineTo(k + 8, 2);
      c.closePath();
      paint(c, "#fff", 2.6);
    }
    rounded(c, -33, -26, 66, 8, 3);
    paint(c, "#ffe7f0", 2.4);
  } else if (type === "K" || type === "X") {
    rounded(c, -5, -50, 10, 52, 4);
    paint(c, "#c98f5c");
    if (type === "K") {
      c.save();
      c.translate(0, -62 + Math.sin(t * 4) * 1.5);
      c.beginPath();
      c.moveTo(-34, -17);
      c.lineTo(14, -17);
      c.lineTo(38, 0);
      c.lineTo(14, 17);
      c.lineTo(-34, 17);
      c.closePath();
      paint(c, "#ffd93b");
      heart(c, -8, 0, 9);
      paint(c, "#ff4f86", 0);
      c.restore();
    } else {
      ellipse(c, 0, -70, 27, 27);
      paint(c, "#4db5ff");
      // A pig footprint: time to walk
      c.fillStyle = "#fff";
      for (const k of [-6, 6]) {
        ellipse(c, k, -76, 4.6, 9);
        c.fill();
      }
      ellipse(c, 0, -60, 9, 6);
      c.fill();
    }
  }
  c.restore();
}
