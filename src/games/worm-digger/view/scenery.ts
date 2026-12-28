import { ROOM_W, type Theme } from "../rules/room";
import { disc, sheet, speck, stamp, type Ctx } from "./pixels";

const VIEW_H = 360;
interface Scene {
  sky: string[];
  far: [string, string];
  mid: [string, string];
  bush: [string, string];
  sun: [string, string, string];
  sunAt: [number, number];
  cloud: [string, string] | null;
}
const DAY: Scene = {
  sky: ["#5cc3f0", "#74d0f3", "#90dcf4", "#afe7f2", "#cff0ea", "#eaf5da"], far: ["#a3dcb4", "#bce8c2"], mid: ["#7bcb93", "#97d9a4"],
  bush: ["#43a35f", "#5cb86a"], sun: ["#fdf0a6", "#ffdc5e", "#ffe98a"], sunAt: [92, 54], cloud: ["#ffffff", "#d5eef4"],
};
const SCENES: Record<Theme, Scene> = {
  garden: DAY,
  meadow: { ...DAY, sky: ["#6fc7ff", "#8bd4ff", "#a9e0fb", "#c8ecf3", "#e2f5e6", "#f6fbd8"], far: ["#9fe0cf", "#b9ecdc"], mid: ["#69cfae", "#88dec0"], bush: ["#2fa686", "#49bd97"], sunAt: [540, 48] },
  timber: { ...DAY, sky: ["#f7a86b", "#fab878", "#fcc98a", "#fdd9a0", "#fee6b8", "#fff1d0"], far: ["#e2a06c", "#efb581"], mid: ["#b96f4b", "#cd845a"], bush: ["#8a4a3a", "#a35d40"], sun: ["#fff0c0", "#ffe08a", "#fff0b8"], sunAt: [480, 70], cloud: ["#fff3dd", "#f6cfa2"] },
  caves: { ...DAY, sky: ["#17122e"], cloud: null },
  ridge: { ...DAY, sky: ["#4a5fb0", "#6d73c0", "#9a86c6", "#cf98ba", "#f3ac9f", "#ffcb94"], far: ["#8b77ae", "#a48dc0"], mid: ["#7a5a92", "#9170a6"], bush: ["#a5506a", "#c06677"], sun: ["#ffd6a0", "#ffb36b", "#ffcf8e"], sunAt: [320, 120], cloud: ["#ffdcc8", "#d9a3b5"] },
  party: { ...DAY, sky: ["#141338", "#1b1a49", "#25245c", "#32306e", "#443f80", "#5a4f8e"], far: ["#322d63", "#3d3772"], mid: ["#28284f", "#33345f"], bush: ["#1d3a4d", "#28505c"], sun: ["#46437c", "#fff4cf", "#fffbe8"], sunAt: [92, 58], cloud: null },
  frost: { ...DAY, sky: ["#8fb8ea", "#a4c8f0", "#bbd8f5", "#d2e6f8", "#e6f1fa", "#f8f6f4"], far: ["#b9cdea", "#f4f9ff"], mid: ["#94b3da", "#e6f1ff"], bush: ["#5f8fae", "#ffffff"], sun: ["#fff6dc", "#ffeeb0", "#fff8d8"], sunAt: [470, 62], cloud: ["#ffffff", "#c9dcf0"] },
  bay: { ...DAY, sky: ["#38b6e8", "#56c6ee", "#7ad6f2", "#a0e5f4", "#c8f1f2", "#eefae8"], far: ["#4fb7d6", "#8be0ee"], mid: ["#36a3c9", "#6fd0e4"], bush: ["#3fa884", "#63c69a"], sunAt: [120, 50] },
  hive: { ...DAY, sky: ["#f5c85a", "#f8d36c", "#fadd82", "#fce79c", "#fdefb8", "#fff7d6"], far: ["#e0b04c", "#efc566"], mid: ["#c48f3a", "#d8a549"], bush: ["#7f8f35", "#a3b44a"], sun: ["#fff6c8", "#fff0a0", "#fffbe0"], sunAt: [320, 60], cloud: ["#fffbe6", "#f3dc9a"] },
  moon: { ...DAY, sky: ["#0d0b24", "#13102e", "#1a1638", "#221c44", "#2b2350", "#352a5c"], far: ["#4a4570", "#6b6594"], mid: ["#5f5a86", "#827ca9"], bush: ["#6e6994", "#8f8ab3"], sun: ["#1f4f86", "#3f94dc", "#58b3ea"], sunAt: [500, 64], cloud: null },
  burrow: { ...DAY, sky: ["#5a3030"], cloud: null },
};

/** Everything far away: sky, sun or moon, hills and what grows on them. */
export function paintScene(theme: Theme): HTMLCanvasElement {
  const c = sheet(ROOM_W, VIEW_H);
  const s = SCENES[theme];
  s.sky.forEach((colour, i) => {
    c.fillStyle = colour;
    c.fillRect(0, i * 32, ROOM_W, 400);
    // A checked edge blends each band into the next.
    for (let x = i % 2; i && x < ROOM_W; x += 2) c.fillRect(x, i * 32 - 1, 1, 1);
    for (let x = 0; i && x < ROOM_W; x += 4) c.fillRect(x, i * 32 - 3, 1, 1);
  });
  if (theme === "party" || theme === "moon") for (let i = 0; i < 110; i++) {
    c.fillStyle = i % 5 ? "#8f8cc4" : "#fff4cf";
    c.fillRect(Math.floor(speck(i, 1) * ROOM_W), Math.floor(speck(i, 2) * 130), 1, 1);
  }
  if (theme === "burrow" || theme === "caves") return c.canvas;
  const [sx, sy] = s.sunAt;
  disc(c, sx, sy, 25, s.sun[0]);
  disc(c, sx, sy, 20, s.sun[1]);
  disc(c, sx - 4, sy - 4, 13, s.sun[2]);
  // From the moon, home hangs in the sky.
  if (theme === "moon") for (const [dx, dy, r] of [[-8, -5, 7], [-2, -1, 5], [9, 7, 6], [6, -12, 4]]) disc(c, sx + dx, sy + dy, r, "#6fcf7a");

  const hill = (base: number, size: number, wide: number, shift: number, [colour, light]: [string, string]) => {
    for (let x = 0; x < ROOM_W; x++) {
      let y = base - Math.sin((x + shift) / wide) * size - Math.sin((x + shift) / (wide * 0.37)) * size * 0.3;
      // The ridge has sharp peaks instead of round hills.
      if (theme === "ridge") y = base - 34 + Math.abs(((x + shift) % (wide * 2)) - wide) * 0.9 - speck(x >> 2, base) * 3;
      c.fillStyle = colour;
      c.fillRect(x, Math.round(y), 1, VIEW_H);
      c.fillStyle = light;
      c.fillRect(x, Math.round(y), 1, theme === "ridge" ? 7 : 2);
    }
  };
  hill(128, 17, 74, 40, s.far);
  hill(148, 13, 49, 170, s.mid);

  if (theme === "garden") {
    for (let x = 6; x < ROOM_W; x += 14) {
      c.fillStyle = "#f3ead7";
      c.fillRect(x, 128, 8, 40);
      c.fillRect(x + 1, 126, 6, 2);
      c.fillRect(x + 3, 124, 2, 2);
      c.fillStyle = "#d8c9b4";
      c.fillRect(x + 7, 128, 1, 40);
    }
    c.fillStyle = "#e4d7c1";
    c.fillRect(0, 136, ROOM_W, 4);
  }
  if (theme === "meadow") for (let i = 0; i < 9; i++) {
    // Giant mushrooms on the horizon.
    const x = 30 + i * 74 + speck(i, 4) * 30;
    const top = 92 + speck(i, 5) * 34;
    const r = 15 + speck(i, 6) * 9;
    c.fillStyle = "#f3e6d2";
    c.fillRect(Math.round(x) - 4, Math.round(top), 8, 90);
    for (let j = 0; j < r * 0.8; j++) {
      const half = Math.round(Math.sqrt(r * r - (r * 0.8 - j) ** 2));
      c.fillStyle = j > r * 0.65 ? "#c25a78" : "#e98098";
      c.fillRect(Math.round(x) - half, Math.round(top - r * 0.7 + j), half * 2, 1);
    }
    disc(c, x - r * 0.4, top - r * 0.2, 2, "#ffd9dd");
    disc(c, x + r * 0.35, top - r * 0.35, 3, "#ffd9dd");
  }
  if (theme === "bay") for (let i = 0; i < 4; i++) {
    // Little boats far out.
    const x = 60 + i * 160 + Math.round(speck(i, 8) * 60);
    for (let j = 0; j < 18; j++) {
      c.fillStyle = "#fffaf0";
      c.fillRect(x, 104 + j, Math.round(j * 0.7), 1);
    }
    c.fillStyle = "#e8743b";
    c.fillRect(x - 6, 123, 20, 4);
  }
  if (theme === "hive") for (let j = 0; j < 7; j++) for (let i = 0; i < 24; i++) {
    // Honeycomb hills.
    if (speck(i, j, 12) < 0.45) continue;
    const x = i * 28 + (j % 2) * 14;
    const y = 122 + j * 9;
    disc(c, x, y, 6, "#b37d2c");
    disc(c, x, y, 4, speck(i, j, 13) > 0.5 ? "#ffd05c" : "#a06c24");
  }
  if (theme === "moon") for (let i = 0; i < 22; i++) {
    const x = speck(i, 21) * ROOM_W;
    const y = 126 + speck(i, 22) * 34;
    c.fillStyle = "#514b78";
    c.fillRect(Math.round(x) - 7, Math.round(y), 14, 3);
    c.fillStyle = "#938db8";
    c.fillRect(Math.round(x) - 6, Math.round(y) + 3, 12, 1);
  }
  if (theme === "timber" || theme === "frost") for (let i = 0; i < 26; i++) {
    const x = i * 26 + speck(i, 3) * 14;
    const h = 46 + speck(i, 7) * 40;
    for (let j = 0; j < h; j++) {
      // Snow sits on the top of each branch.
      c.fillStyle = theme === "frost" ? (j % 16 < 5 ? "#f4f9ff" : i % 3 ? "#6d95b8" : "#5b82a8") : i % 3 ? "#8f5140" : "#7b4539";
      const half = Math.round(((j % 16) / 16) * 7 + (j / h) * 8);
      c.fillRect(Math.round(x) - half, Math.round(166 - h + j), half * 2 + 1, 1);
    }
  }
  const [bush, light] = s.bush;
  for (let x = 0; x < ROOM_W; x += 9) disc(c, x, 164 - speck(x, 1) * 12, 11 + speck(x, 2) * 5, bush);
  for (let x = 4; x < ROOM_W; x += 9) disc(c, x, 160 - speck(x, 3) * 10, 4, light);
  if (theme === "garden" || theme === "meadow") for (let x = 0; x < ROOM_W; x += 23) disc(c, x + speck(x, 5) * 16, 156 + speck(x, 6) * 8, 2, ["#ff8fb3", "#fff3c9", "#ffc65c"][x % 3]);
  c.fillStyle = bush;
  c.fillRect(0, 164, ROOM_W, 200);
  return c.canvas;
}

export function drawSky(c: Ctx, theme: Theme, t: number) {
  const { cloud } = SCENES[theme];
  for (let i = 0; cloud && i < 4; i++) {
    const x = ((i * 190 + 40 + t * (3 + i)) % (ROOM_W + 100)) - 50;
    const y = 30 + ((i * 37) % 52);
    for (const [colour, dy] of [[cloud[1], 3], [cloud[0], 0]] as const) {
      disc(c, x - 15, y + 4 + dy, 7, colour);
      disc(c, x, y + dy, 11, colour);
      disc(c, x + 14, y + 3 + dy, 8, colour);
    }
  }
  if (theme === "frost") for (let i = 0; i < 46; i++) {
    c.fillStyle = "#ffffff";
    c.fillRect(Math.round((i * 71 + Math.sin(t * 0.7 + i) * 16 + t * 5) % ROOM_W), Math.round((i * 47 + t * (12 + (i % 5) * 4)) % 185), i % 4 ? 1 : 2, i % 4 ? 1 : 2);
  }
  if (theme === "moon") for (let i = 0; i < 16; i++) {
    if (Math.sin(t * 2 + i * 1.9) < 0.3) continue;
    c.fillStyle = "#fffbe8";
    c.fillRect(Math.round(speck(i, 31) * ROOM_W), Math.round(speck(i, 32) * 110), 2, 2);
  }
  if (theme === "timber") for (let i = 0; i < 14; i++) {
    // Leaves drift down in autumn.
    const y = (i * 53 + t * (14 + (i % 4) * 4)) % 175;
    c.fillStyle = i % 2 ? "#ffcf5c" : "#e8743b";
    c.fillRect(Math.round((i * 97 + Math.sin(t + i) * 14) % ROOM_W), Math.round(y), 2, 2);
  }
}
/** A string of party lights, for the last level and the burrow. */
export function drawLights(c: Ctx, t: number, y: number, x0: number, x1: number, lit = 1) {
  const n = Math.floor((x1 - x0) / 15);
  for (let i = 0; i <= n; i++) {
    const x = Math.round(x0 + i * 15);
    const sag = Math.round(Math.abs(Math.sin((i / 6) * Math.PI)) * 9);
    c.fillStyle = "#3a2238";
    c.fillRect(x - 7, y + sag - 1, 15, 1);
    const on = i / n <= lit && lit > 0;
    const colour = ["#ff6f7d", "#ffd34d", "#6fd6ff", "#8fe35a"][i % 4];
    if (on) disc(c, x, y + sag + 3, 5 + Math.sin(t * 2 + i) * 0.8, `${colour}3d`);
    disc(c, x, y + sag + 2, 1.5, on ? colour : "#6b5560");
  }
}

const TULIP = ["r.r.r", "rrrrr", "rrrrr", ".rrr.", "..g..", "..g.g", "g.gg.", ".gg..", "..g.."];
const DAISY = [".w.w.", "wwyww", ".yyy.", "wwyww", ".w.w.", "..g..", "g.g..", ".gg.g", "..gg.", "..g.."];
const TUFT = ["g...g..", ".g.g..g", ".g.g.g.", "..ggg.."];
const SHROOM = [".rrr.", "rwrrw", "rrrrr", "..s..", "..s.."];
/** Plants stand on the grass until somebody digs it away. */
export function drawPlant(c: Ctx, theme: Theme, kind: number, x: number, ground: number, sway: number) {
  const petals = [["#ff6f91", "#ffd75e"], ["#ff9d4d", "#fff"], ["#b78bff", "#ffd75e"]][kind % 3];
  const leaf = { timber: "#bd5f2d", ridge: "#cf8a43", party: "#277d74", meadow: "#239a80", frost: "#7fb2d9", bay: "#5fae5a", hive: "#6f8f2f", moon: "#a5a0c6" }[theme as string] ?? "#3f9b45";
  const flowers = theme === "garden" || theme === "meadow" || theme === "bay" || theme === "hive";
  const rows = kind % 5 < 2 || (!flowers && kind % 5 < 4) ? TUFT : theme === "timber" || (theme === "meadow" && kind % 2) ? SHROOM : kind % 2 ? TULIP : DAISY;
  const ink = { r: petals[0], w: "#ffffff", y: "#ffc93c", g: leaf, s: "#f3e6d2" };
  const half = Math.ceil(rows.length / 2);
  stamp(c, rows.slice(0, half), ink, x - 3 + Math.round(sway), ground - rows.length);
  stamp(c, rows.slice(half), ink, x - 3, ground - rows.length + half);
}
