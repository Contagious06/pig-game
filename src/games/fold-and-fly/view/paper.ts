import { dice } from "../rules/course";
import { DYES, type Kit } from "../rules/craft";

export type Ctx = CanvasRenderingContext2D;
export type Point = [number, number];
export const INK = "#33283f";
/** The four players. */
export const COLOURS = DYES.slice(0, 4);
export const HAND_FONT = '"Patrick Hand", cursive';

export function sheet(w: number, h: number) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  return canvas.getContext("2d")!;
}
export const rect = (x: number, y: number, w: number, h: number, r = 0) => (c: Ctx) => (r ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h));
export const circ = (x: number, y: number, r: number, ry = r) => (c: Ctx) => c.ellipse(x, y, r, ry, 0, 0, Math.PI * 2);
export const poly = (...points: Point[]) => (c: Ctx) => {
  points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
};
/** A cut-out piece of paper: its shadow, then the piece. Units are whatever the canvas is set to. */
export function cut(c: Ctx, fill: string | CanvasPattern, path: (c: Ctx) => void, depth = 0.12) {
  if (depth) {
    c.save();
    c.translate(depth * 0.7, -depth);
    c.fillStyle = "rgba(45,25,65,.24)";
    c.beginPath();
    path(c);
    c.fill();
    c.restore();
  }
  c.fillStyle = fill;
  c.beginPath();
  path(c);
  c.fill();
}
export function line(c: Ctx, colour: string, width: number, ...points: Point[]) {
  c.strokeStyle = colour;
  c.lineWidth = width;
  c.lineCap = c.lineJoin = "round";
  c.beginPath();
  points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.stroke();
}
/** Words with a paper-coloured edge, so they read over anything. */
export function words(c: Ctx, text: string, x: number, y: number, size: number, colour = INK, align: CanvasTextAlign = "center", edge = "#fffaf0") {
  c.font = `${Math.round(size)}px ${HAND_FONT}`;
  c.textAlign = align;
  c.textBaseline = "middle";
  c.lineJoin = "round";
  if (edge) {
    c.strokeStyle = edge;
    c.lineWidth = size * 0.24;
    c.strokeText(text, x, y);
  }
  c.fillStyle = colour;
  c.fillText(text, x, y);
}
/** Turns metres, with y going up, into words the right way round. */
export function sign(c: Ctx, text: string, x: number, y: number, size: number, colour = INK, edge = "") {
  c.save();
  c.translate(x, y);
  c.scale(size / 40, -size / 40);
  words(c, text, 0, 0, 40, colour, "center", edge);
  c.restore();
}

let grain: HTMLCanvasElement | null = null;
/** Paper fibres, laid over everything. */
export function fibres() {
  if (grain) return grain;
  const c = sheet(256, 256);
  const roll = dice(4);
  const image = c.createImageData(256, 256);
  for (let i = 0; i < image.data.length; i += 4) {
    const v = roll() < 0.5 ? 0 : 255;
    image.data[i] = image.data[i + 1] = image.data[i + 2] = v;
    image.data[i + 3] = roll() * 13;
  }
  c.putImageData(image, 0, 0);
  for (let i = 0; i < 130; i++) {
    const x = roll() * 256;
    const y = roll() * 256;
    const a = roll() * 6;
    line(c, i % 2 ? "rgba(255,255,255,.09)" : "rgba(60,40,80,.05)", 1, [x, y], [x + Math.cos(a) * 11, y + Math.sin(a) * 11]);
  }
  return (grain = c.canvas);
}

const skins = new Map<string, HTMLCanvasElement>();
const [W, H] = [256, 362];
/** The sheet a plane is made from, in its paper, colour and pattern. */
export function skin({ paper, colour: dye, pattern }: Pick<Kit, "paper" | "colour" | "pattern">) {
  const key = `${paper}/${dye}/${pattern}`;
  const made = skins.get(key);
  if (made) return made;
  const c = sheet(W, H);
  const colour = DYES[dye];
  const roll = dice(9);
  const all = (n: number, draw: (i: number) => void) => { for (let i = 0; i < n; i++) draw(i); };
  const fill = (k: string | CanvasGradient) => { c.fillStyle = k; c.fillRect(0, 0, W, H); };
  const shine = (...stops: string[]) => { const g = c.createLinearGradient(0, 0, W, H); stops.forEach((k, i) => g.addColorStop(i / (stops.length - 1), k)); return g; };
  fill("#fffdf6");
  if (paper === "graph") {
    all(23, (i) => { line(c, "#a9d3ee", 1.5, [i * 16 + 8, 0], [i * 16 + 8, H]); line(c, "#a9d3ee", 1.5, [0, i * 16 + 8], [W, i * 16 + 8]); });
  } else if (paper === "news") {
    fill("#efeadd");
    c.fillStyle = "#4a4653";
    c.fillRect(14, 12, 228, 24);
    all(3, (k) => all(34, (i) => c.fillRect(14 + k * 80, 48 + i * 9, 40 + roll() * 28, 3)));
    c.fillStyle = "#8d8896";
    c.fillRect(94, 130, 68, 60);
  } else if (paper === "card") {
    fill("#c99a63");
    all(26, (i) => line(c, "rgba(110,70,30,.22)", 3, [i * 10 + 3, 0], [i * 10 + 3, H]));
    all(70, () => cut(c, "rgba(90,55,25,.3)", circ(roll() * W, roll() * H, 3, 1), 0));
  } else if (paper === "comic") {
    all(8, (i) => { c.fillStyle = ["#ffd93b", "#5cc8f2", "#ff7a6b", "#8ddc7a", "#ffb1d8", "#fff", "#8ddc7a", "#ffd93b"][i]; c.fillRect((i % 2) * 128 + 5, Math.floor(i / 2) * 90 + 4, 118, 82); });
    all(110, () => cut(c, "rgba(40,30,70,.2)", circ(roll() * W, roll() * H, 3), 0));
    words(c, "POW!", 66, 44, 34, "#e23b3b");
    words(c, "ZAP", 190, 226, 32, "#2f58c9");
  } else if (paper === "map") {
    fill("#bfe3ea");
    all(13, () => cut(c, roll() < 0.5 ? "#f5e7b8" : "#cfe5a4", circ(roll() * W, roll() * H, 26 + roll() * 34, 20 + roll() * 26), 0));
    c.setLineDash([9, 8]);
    line(c, "#d9483b", 4, [20, 320], [90, 220], [150, 250], [226, 60]);
    c.setLineDash([]);
  } else if (paper === "wax") {
    fill(shine("#e9f6f1", "#fbfffd", "#d5ece6", "#f7fffc", "#dcf0ea"));
    all(16, () => cut(c, "rgba(120,190,215,.55)", circ(roll() * W, roll() * H, 5, 6), 0));
  } else if (paper === "tissue") {
    fill("#fbe4ef");
    all(50, () => line(c, "rgba(235,150,190,.35)", 1.5, [roll() * W, roll() * H], [roll() * W, roll() * H]));
  } else if (paper === "gift") {
    fill("#f8c9da");
    all(42, (i) => cut(c, i % 2 ? "#e0457b" : "#fff", circ((i % 6) * 46 + 18, Math.floor(i / 6) * 54 + 18 + (i % 2) * 14, 10), 0));
  } else if (paper === "foil") {
    fill(shine("#f4f7fb", "#aeb9c7", "#ffffff", "#c2ccd8", "#e9eef4", "#9eabbb", "#f7fafd"));
    all(14, () => { const [x, y] = [roll() * W, roll() * H]; cut(c, "rgba(255,255,255,.35)", poly([x, y], [x + 40, y + 12], [x + 14, y + 46]), 0); });
  } else if (paper === "space") {
    fill("#2c2a5c");
    all(120, (i) => cut(c, i % 7 ? "#fff" : "#ffd93b", circ(roll() * W, roll() * H, i % 7 ? 1.6 : 4), 0));
  } else if (paper === "gold") fill(shine("#ffe89a", "#f3bd3c", "#fff3c4", "#e3a326", "#ffe38a", "#f3bd3c"));

  c.fillStyle = colour;
  const grid = (draw: (x: number, y: number) => void) => all(35, (i) => draw((i % 5) * 52 + 24, Math.floor(i / 5) * 52 + 24));
  if (pattern === "stripes") all(5, (i) => c.fillRect(0, 20 + i * 74, W, 28));
  else if (pattern === "dots") grid((x, y) => cut(c, colour, circ(x, y, 13), 0));
  else if (pattern === "zigzag") all(6, (k) => line(c, colour, 15, ...Array.from({ length: 9 }, (_, i): Point => [i * 32, 26 + k * 62 + (i % 2) * 26])));
  else if (pattern === "checks") all(46, (i) => c.fillRect((i % 4) * 64 + (Math.floor(i / 4) % 2) * 32, Math.floor(i / 4) * 32, 32, 32));
  else if (pattern === "stars") grid((x, y) => cut(c, colour, poly(...Array.from({ length: 10 }, (_, i): Point => [x + Math.sin((i * Math.PI) / 5) * (i % 2 ? 8 : 19), y - Math.cos((i * Math.PI) / 5) * (i % 2 ? 8 : 19)])), 0));
  else if (pattern === "hearts") grid((x, y) => cut(c, colour, (p) => { p.moveTo(x, y + 17); p.bezierCurveTo(x - 30, y - 4, x - 12, y - 24, x, y - 7); p.bezierCurveTo(x + 12, y - 24, x + 30, y - 4, x, y + 17); }, 0));
  else if (pattern === "lightning") all(12, (i) => { const [x, y] = [(i % 3) * 86 + 22, Math.floor(i / 3) * 90 + 10]; cut(c, colour, poly([x + 26, y], [x, y + 42], [x + 18, y + 42], [x + 8, y + 76], [x + 44, y + 28], [x + 24, y + 28], [x + 40, y]), 0); });
  c.fillStyle = colour;
  for (const y of [0, H - 8]) c.fillRect(0, y, W, 8);
  if (skins.size > 60) skins.delete(skins.keys().next().value!);
  skins.set(key, c.canvas);
  return c.canvas;
}
