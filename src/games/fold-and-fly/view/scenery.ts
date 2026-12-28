import { dice } from "../rules/course";
import { circ, cut, line, poly, rect, sheet, sign, type Ctx, type Point } from "./paper";

const SCALE = 30;
const UNDER = 7;
interface Layer {
  canvas: HTMLCanvasElement;
  /** Metres across before it repeats. */
  wide: number;
  tall: number;
  /** 0 never moves, and 1 moves with the ground. */
  near: number;
}
export interface Scene {
  sky: HTMLCanvasElement;
  layers: Layer[];
  ground: [string, string];
  /** Shown at the edge between the ground and the tape measure. */
  dark: boolean;
}

function layer(near: number, wide: number, tall: number, paint: (c: Ctx, roll: () => number) => void): Layer {
  const c = sheet(wide * SCALE, (tall + UNDER) * SCALE);
  // Three copies, so nothing is cut off where it repeats.
  for (const shift of [-wide, 0, wide]) {
    c.setTransform(SCALE, 0, 0, -SCALE, shift * SCALE, tall * SCALE);
    paint(c, dice(Math.round(near * 1000) + 7));
  }
  return { canvas: c.canvas, wide, tall, near };
}
function sky(colours: string[], extra?: (c: Ctx, roll: () => number) => void) {
  const c = sheet(1280, 720);
  const g = c.createLinearGradient(0, 0, 0, 720);
  colours.forEach((k, i) => g.addColorStop(i / Math.max(1, colours.length - 1), k));
  c.fillStyle = g;
  c.fillRect(0, 0, 1280, 720);
  extra?.(c, dice(3));
  return c.canvas;
}
const hills = (c: Ctx, colour: string, wide: number, base: number, size: number, waves: number, depth = 0.3) =>
  cut(c, colour, (k) => {
    k.moveTo(-1, -UNDER);
    for (let x = -1; x <= wide + 1; x += 0.5) k.lineTo(x, base + Math.sin((x / wide) * Math.PI * 2 * waves) * size + Math.sin((x / wide) * Math.PI * 2 * waves * 2.0 + 1) * size * 0.4);
    k.lineTo(wide + 1, -UNDER);
    k.closePath();
  }, depth);
const cloud = (c: Ctx, x: number, y: number, s: number, colour: string) =>
  cut(c, colour, (k) => {
    for (const [dx, dy, r] of [[-1.2, 0, 0.8], [0, 0.4, 1.2], [1.3, 0.1, 0.9]]) {
      k.moveTo(x + dx * s + r * s, y + dy * s);
      k.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2);
    }
    k.rect(x - 1.7 * s, y - 0.75 * s, 3.5 * s, 0.7 * s);
  }, 0.2);
/** Houses or towers with lit windows. */
const block = (c: Ctx, roll: () => number, x: number, w: number, h: number, colour: string, lit: string, dark: string) => {
  cut(c, colour, rect(x, -UNDER, w, h + UNDER), 0.3);
  for (let wx = x + 0.6; wx < x + w - 0.9; wx += 1.3) for (let wy = h - 1.3; wy > 0.3; wy -= 1.5) cut(c, roll() < 0.45 ? lit : dark, rect(wx, wy, 0.65, 0.85), 0);
};

const MAKE: Record<string, () => Scene> = {
  hallway: () => ({
    sky: sky(["#f6d9b0", "#f9e4c3"], (c) => { for (let x = 0; x < 1280; x += 64) { c.fillStyle = "rgba(232,164,110,.22)"; c.fillRect(x, 0, 30, 720); } }),
    ground: ["#c98d55", "#a86f3f"], dark: false,
    layers: [layer(0.55, 64, 14, (c, roll) => {
      cut(c, "#7fb3a6", rect(-1, -UNDER, 66, 3 + UNDER), 0.2);
      for (let x = 0; x < 64; x += 2) cut(c, "#73a598", rect(x + 0.2, 0.5, 1.6, 2), 0);
      cut(c, "#f4efe2", rect(-1, 2.9, 66, 0.3), 0.1);
      const pictures = ["#ef8f6b", "#6fa8dc", "#f2c14e", "#93c47d", "#c58bd1"];
      for (let i = 0; i < 4; i++) {
        const x = i * 16;
        // A door, then pictures, then a window.
        cut(c, "#f4efe2", rect(x + 1, 0, 4.2, 7.8, 0.1), 0.25);
        cut(c, ["#c8664f", "#547fa8", "#d59a3a", "#6b9a68"][i], rect(x + 1.35, 0, 3.5, 7.4), 0);
        for (const y of [0.6, 4]) cut(c, "rgba(0,0,0,.12)", rect(x + 1.9, y, 2.4, 2.8, 0.1), 0);
        cut(c, "#ffd76a", circ(x + 4.4, 3.6, 0.17), 0.05);
        for (let k = 0; k < 2; k++) {
          const px = x + 6.6 + k * 2.5;
          const py = 5 + roll() * 2.4;
          cut(c, "#8a5a3a", rect(px, py, 1.9, 1.6 + k * 0.6), 0.16);
          cut(c, pictures[(i * 2 + k) % 5], rect(px + 0.2, py + 0.2, 1.5, 1.2 + k * 0.6), 0);
          cut(c, "#fffaf0", circ(px + 0.95, py + 0.8, 0.35), 0);
        }
        cut(c, "#f4efe2", rect(x + 12, 5, 3.4, 5, 0.1), 0.2);
        cut(c, "#a8dcf0", rect(x + 12.3, 5.3, 2.8, 4.4), 0);
        cloud(c, x + 13.6, 8, 0.45, "#fff");
        cut(c, "#8ecb7c", rect(x + 12.3, 5.3, 2.8, 0.9), 0);
        line(c, "#f4efe2", 0.16, [x + 13.7, 5.3], [x + 13.7, 9.7]);
        line(c, "#f4efe2", 0.16, [x + 12.3, 7.5], [x + 15.1, 7.5]);
      }
    })],
  }),
  backyard: () => ({
    sky: sky(["#6cc5ee", "#a5e0f2", "#e4f5dd"], (c) => { cut(c, "#ffd84d", circ(1050, 130, 62), 8); cut(c, "#ffe98f", circ(1050, 130, 46), 0); }),
    ground: ["#7cc25a", "#5da345"], dark: false,
    layers: [
      layer(0.12, 60, 14, (c) => { cloud(c, 8, 11, 1.3, "#fffdf6"); cloud(c, 27, 9.4, 0.9, "#fffdf6"); cloud(c, 45, 11.6, 1.5, "#fffdf6"); hills(c, "#a9dba0", 60, 5, 1.2, 2); }),
      layer(0.3, 60, 12, (c, roll) => {
        hills(c, "#86c981", 60, 3.4, 0.7, 3);
        for (let i = 0; i < 5; i++) {
          const x = 2 + i * 12;
          cut(c, ["#f6e0b5", "#f3b9a3", "#c7dff0", "#f8eec9", "#e3cdea"][i], rect(x, -UNDER, 5, 5.6 + UNDER), 0.3);
          cut(c, ["#c9543f", "#7a5a86", "#4f7ea8", "#b86b3c", "#5a8a63"][i], poly([x - 0.6, 5.4], [x + 2.5, 8.2], [x + 5.6, 5.4]), 0.25);
          cut(c, "#8fd3ec", rect(x + 0.8, 3.4, 1.2, 1.2), 0.08);
          cut(c, "#8fd3ec", rect(x + 3, 3.4, 1.2, 1.2), 0.08);
          cut(c, "#4f9d57", circ(x + 7.5, 3 + roll(), 2), 0.25);
          cut(c, "#62b166", circ(x + 9, 2.6, 1.6), 0.25);
        }
      }),
      layer(0.62, 48, 6, (c) => {
        for (let x = 0; x < 48; x += 1.2) cut(c, "#fbf4e4", poly([x, -UNDER], [x, 2.5], [x + 0.45, 3], [x + 0.9, 2.5], [x + 0.9, -UNDER]), 0.12);
        cut(c, "#efe5cf", rect(-1, 1.7, 50, 0.3), 0.08);
        for (let x = 2; x < 48; x += 8) { cut(c, "#4a9a50", circ(x, 0.7, 1.4), 0.2); for (let k = 0; k < 3; k++) cut(c, ["#ff7e8a", "#ffd257", "#c58bd1"][k], circ(x - 0.7 + k * 0.7, 1 + (k % 2) * 0.5, 0.2), 0.05); }
      }),
    ],
  }),
  rooftops: () => ({
    sky: sky(["#6f86c9", "#c79ac4", "#f7ac94", "#ffd39a"], (c) => cut(c, "#fff0bb", circ(900, 470, 80), 0)),
    ground: ["#59567c", "#454267"], dark: true,
    layers: [
      layer(0.1, 60, 15, (c, roll) => { cloud(c, 12, 12.5, 1.2, "#ffd9cf"); cloud(c, 41, 11.6, 1.6, "#f9c9cf"); for (let x = 0, i = 0; x < 58; i++) { const w = 3 + roll() * 3; block(c, roll, x, Math.min(w, 60 - x), 3.5 + roll() * 5, i % 2 ? "#b58fb4" : "#a884ae", "#ffe3a3", "#9a78a2"); x += w; } }),
      layer(0.32, 60, 13, (c, roll) => { for (let x = 0, i = 0; x < 57; i++) { const w = 4 + roll() * 3; const h = 2.5 + roll() * 5; block(c, roll, x, w, h, ["#8a6a9c", "#7a6296", "#94709a"][i % 3], "#ffd77a", "#6d5488"); if (i % 3 === 0) { cut(c, "#6d5488", rect(x + 1, h, 1.4, 1.5), 0.15); cut(c, "#6d5488", poly([x + 0.8, h + 1.5], [x + 1.7, h + 2.2], [x + 2.6, h + 1.5]), 0.1); } x += w + 1; } }),
      layer(0.6, 60, 9, (c, roll) => { for (let x = 1; x < 58; x += 10) { block(c, roll, x, 5.5, 1.6 + roll() * 1.8, "#665a8c", "#ffcf66", "#56497c"); line(c, "#40365f", 0.1, [x + 7, -2], [x + 7, 3.6]); cut(c, "#ffe08a", circ(x + 7, 3.7, 0.35), 0.1); } }),
    ],
  }),
  harbour: () => ({
    sky: sky(["#7f97a8", "#a9bcc4", "#d5dcd6"]),
    ground: ["#3f8296", "#2f6a80"], dark: true,
    layers: [
      layer(0.1, 60, 15, (c) => { for (let i = 0; i < 6; i++) cloud(c, 5 + i * 10, 11.5 + (i % 2) * 1.4, 1.7, i % 2 ? "#8fa3b0" : "#9db0bb"); hills(c, "#8fabb0", 60, 2.6, 0.9, 3); }),
      layer(0.3, 60, 13, (c, roll) => {
        cut(c, "#6d8f99", rect(-1, -UNDER, 62, 1.3 + UNDER), 0.2);
        cut(c, "#f4efe2", poly([6, 0], [6.7, 8], [8.3, 8], [9, 0]), 0.3);
        for (const y of [1.6, 4.4]) cut(c, "#d9574a", poly([6 + y * 0.088, y], [6.13 + y * 0.088, y + 1.4], [8.87 - y * 0.088, y + 1.4], [9 - y * 0.088, y]), 0);
        cut(c, "#4d6470", rect(6.6, 8, 1.8, 1.2), 0.1);
        cut(c, "#ffe48a", circ(7.5, 8.6, 0.42), 0);
        cut(c, "#d9574a", poly([6.4, 9.2], [7.5, 10.2], [8.6, 9.2]), 0.1);
        for (const x of [20, 42]) { line(c, "#54707d", 0.5, [x, 0], [x, 8.5], [x + 8, 8.5]); line(c, "#54707d", 0.16, [x, 10], [x + 8, 8.5]); line(c, "#54707d", 0.12, [x + 7, 8.5], [x + 7, 5]); cut(c, "#e0a24a", rect(x + 6, 3.8, 2, 1.3), 0.12); }
        for (let i = 0; i < 6; i++) cut(c, ["#c9694f", "#e0b04f", "#5f93a8"][i % 3], rect(12 + i * 8, 1, 4, 1.5 + roll()), 0.15);
      }),
      layer(0.65, 48, 3, (c) => { for (let k = 0; k < 2; k++) cut(c, ["#5b9bac", "#4c8da0"][k], (p) => { p.moveTo(-2, -UNDER); for (let x = -2; x <= 50; x += 0.4) p.lineTo(x, 0.9 - k * 0.5 + Math.abs(Math.sin(((x + k) * Math.PI) / 2)) * 0.45); p.lineTo(50, -UNDER); p.closePath(); }, 0.15); }),
    ],
  }),
  market: () => ({
    sky: sky(["#1d1a45", "#3a2a66", "#6d3f7c"], (c, roll) => { for (let i = 0; i < 90; i++) cut(c, "#fff3cf", circ(roll() * 1280, roll() * 460, 1 + roll() * 1.6), 0); cut(c, "#fff0c2", circ(980, 130, 54), 0); cut(c, "#312559", circ(1004, 116, 46), 0); }),
    ground: ["#5c4a7a", "#483a66"], dark: true,
    layers: [
      layer(0.2, 60, 13, (c, roll) => {
        for (let x = 0, i = 0; x < 56; i++) { const w = 5 + roll() * 3; const h = 3 + roll() * 3; block(c, roll, x, w, h, i % 2 ? "#4b3a75" : "#55407d", "#ffc35c", "#3d2f63"); cut(c, "#3d2f63", (p) => { p.moveTo(x - 0.7, h + 0.5); p.quadraticCurveTo(x + w / 2, h + 0.2, x + w / 2, h + 1.9); p.quadraticCurveTo(x + w / 2, h + 0.2, x + w + 0.7, h + 0.5); p.lineTo(x + w, h - 0.1); p.lineTo(x, h - 0.1); p.closePath(); }, 0.2); x += w + 0.6; }
      }),
      layer(0.5, 48, 12, (c) => {
        for (let i = 0; i < 6; i++) {
          const x = i * 8;
          cut(c, "#372a5c", rect(x + 0.6, -UNDER, 5, 2.4 + UNDER), 0.2);
          for (let k = 0; k < 5; k++) cut(c, k % 2 ? "#ffe9c9" : ["#d9534f", "#3f8fae", "#d98b34"][i % 3], poly([x + 0.3 + k * 1.12, 2.2], [x + 0.7 + k * 0.98, 3.5], [x + 1.68 + k * 0.98, 3.5], [x + 1.42 + k * 1.12, 2.2]), 0);
          cut(c, "#ffc35c", rect(x + 1, 0.9, 4.2, 1), 0);
        }
        const rope: Point[] = Array.from({ length: 97 }, (_, i) => [i / 2, 8.6 - Math.sin(((i % 16) / 16) * Math.PI) * 1.3]);
        line(c, "#2a1f4a", 0.07, ...rope);
        for (let i = 4; i < 96; i += 4) { const [x, y] = rope[i]; cut(c, "rgba(255,200,90,.25)", circ(x, y - 0.35, 0.75), 0); cut(c, ["#ff7a5c", "#ffd257", "#7fd0c0"][(i / 4) % 3], circ(x, y - 0.35, 0.34, 0.4), 0.06); }
      }),
    ],
  }),
  moon: () => ({
    sky: sky(["#141230", "#221d49", "#3b3065"], (c, roll) => { for (let i = 0; i < 160; i++) cut(c, i % 9 ? "#fff" : "#ffd98a", circ(roll() * 1280, roll() * 640, 0.8 + roll() * 1.8), 0); cut(c, "#58a7dc", circ(960, 170, 84), 10); for (const [x, y, r] of [[930, 140, 30], [985, 195, 26], [950, 205, 18], [1000, 130, 16]]) cut(c, "#7fca7c", circ(x, y, r, r * 0.7), 0); cut(c, "#f3a95f", circ(250, 120, 32), 6); line(c, "#ffe0a8", 7, [196, 134], [304, 106]); }),
    ground: ["#b9b2c9", "#978fac"], dark: false,
    layers: [
      layer(0.12, 60, 9, (c) => hills(c, "#5c5480", 60, 3, 1.3, 3)),
      layer(0.4, 60, 8, (c, roll) => { hills(c, "#847ca3", 60, 1.4, 0.5, 4); for (let i = 0; i < 8; i++) cut(c, "#6f678f", circ(3 + i * 7.4, 0.6 + roll() * 0.5, 1 + roll(), 0.3), 0); cut(c, "#f4efe2", rect(30, 1.4, 0.12, 3), 0); cut(c, "#ef5a4c", poly([30.1, 4.4], [32, 3.9], [30.1, 3.3]), 0.1); }),
    ],
  }),
};
const made = new Map<string, Scene>();
export function sceneFor(place: string) {
  let s = made.get(place);
  if (!s) made.set(place, (s = MAKE[place]()));
  return s;
}

/** Fills a space with a picture, trimming it rather than stretching it. */
export function cover(c: Ctx, picture: HTMLCanvasElement, w: number, h: number) {
  const k = Math.max(w / picture.width, h / picture.height);
  const [sw, sh] = [w / k, h / k];
  c.drawImage(picture, (picture.width - sw) / 2, (picture.height - sh) * 0.35, sw, sh, 0, 0, w, h);
}

/** Draws the far away parts. x and y are the metres at the bottom left of the view. */
export function drawScene(c: Ctx, scene: Scene, x: number, y: number, scale: number, w: number, h: number) {
  cover(c, scene.sky, w, h);
  for (const l of scene.layers) {
    const wide = l.wide * scale;
    const tall = (l.tall + UNDER) * scale;
    const top = h + y * l.near * scale - l.tall * scale;
    const start = -((((x * l.near) % l.wide) + l.wide) % l.wide) * scale;
    for (let sx = start; sx < w; sx += wide) c.drawImage(l.canvas, sx, top, wide + 1, tall);
  }
}
/** The ground, edged with a tape measure that shows how far it is. Drawn in metres. */
export function drawGround(c: Ctx, scene: Scene, from: number, to: number) {
  cut(c, scene.ground[1], rect(from, -9, to - from, 9), 0);
  cut(c, scene.ground[0], rect(from, -0.42, to - from, 0.42), 0);
  cut(c, "#ffd84d", rect(from, -1.02, to - from, 0.6), 0.1);
  for (let x = Math.floor(from / 2) * 2; x < to; x += 2) {
    const ten = x % 10 === 0;
    line(c, "#5a4413", 0.05, [x, -0.42], [x, ten ? -0.78 : -0.6]);
    if (ten && x >= 0) sign(c, `${x}`, x + 0.6, -0.76, 0.44, x % 50 ? "#5a4413" : "#c8321f");
  }
}
