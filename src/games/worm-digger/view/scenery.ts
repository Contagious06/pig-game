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
  den: { ...DAY, sky: ["#1f4152"], cloud: null },
  deep: { ...DAY, sky: ["#2e1b3c"], cloud: null },
  mine: { ...DAY, sky: ["#f2b27a", "#f6c08a", "#f9ce9c", "#fcdcb0", "#fee8c6", "#fff3dc"], far: ["#c9a07a", "#dab592"], mid: ["#a37c5e", "#b99272"], bush: ["#7a7a3a", "#98984c"], sunAt: [500, 50], cloud: ["#fff6ea", "#f2d8bc"] },
  dune: { ...DAY, sky: ["#4cb4ea", "#6ac2ec", "#8ccfec", "#b0dcea", "#d4e8e2", "#f6efd2"], far: ["#f0cf8c", "#fbe2a8"], mid: ["#e0b36a", "#f0c982"], bush: ["#c8944e", "#dcae66"], sunAt: [110, 46], cloud: null },
  spring: { ...DAY, sky: ["#7fd0e8", "#96daea", "#aee4ea", "#c8ede8", "#e0f5e4", "#f4fbe0"], far: ["#8fcfae", "#abe0c0"], mid: ["#5fb488", "#7dc99c"], bush: ["#3a8f5c", "#58ab6c"], sunAt: [520, 46] },
  boom: { ...DAY, sky: ["#e2605a", "#ea7862", "#f1926e", "#f7ac7e", "#fcc594", "#ffdcb0"], far: ["#a84a52", "#bf5f5c"], mid: ["#853a48", "#9c4a50"], bush: ["#6b3a3a", "#844a42"], sun: ["#ffe6b3", "#ffc46a", "#ffe09a"], sunAt: [320, 60], cloud: ["#ffdcc4", "#f2a68a"] },
  moss: { ...DAY, sky: ["#8fd4b4", "#a2dcb8", "#b6e4be", "#caecc6", "#def3d2", "#f0f9e0"], far: ["#6fb78f", "#86c8a0"], mid: ["#4b9a72", "#62ad82"], bush: ["#2f7a4c", "#489458"], sunAt: [90, 50] },
  mole: { ...DAY, sky: ["#6cc0f2", "#86ccf4", "#a2d8f4", "#c0e3f2", "#dceeea", "#f2f7dc"], far: ["#a8d890", "#bfe5a2"], mid: ["#86c26c", "#9fd182"], bush: ["#5a9a42", "#76b254"], sunAt: [540, 48] },
  sunbeam: { ...DAY, sky: ["#ffc95c", "#ffd474", "#ffde8c", "#ffe8a6", "#fff1c2", "#fff9de"], far: ["#e0b45c", "#eec878"], mid: ["#c0944a", "#d4aa5e"], bush: ["#948a3a", "#b0a64c"], sun: ["#fffbe0", "#fff3a8", "#ffffff"], sunAt: [320, 44], cloud: ["#fffdf0", "#ffe9b4"] },
  feather: { ...DAY, sky: ["#b4a8f0", "#c0b8f4", "#cdc8f7", "#dad8f9", "#e8e8fb", "#f6f6fd"], far: ["#a9b0e4", "#c2c8f0"], mid: ["#8c96d2", "#a8b0e0"], bush: ["#7a8cc4", "#98a8d8"], sun: ["#ffffff", "#ffeec0", "#fff8e0"], sunAt: [100, 52], cloud: ["#ffffff", "#d8d8f6"] },
  treasure: { ...DAY, sky: ["#3cb8d8", "#5ac4de", "#7cd0e2", "#a0dde4", "#c6eae2", "#ecf7da"], far: ["#6cc4a8", "#88d4b8"], mid: ["#46a688", "#60b898"], bush: ["#2f8a5c", "#4aa468"], sunAt: [520, 50] },
  bigdig: { ...DAY, sky: ["#5a7ce0", "#7894e8", "#98aeee", "#bac8f2", "#dce2f2", "#f8f2e6"], far: ["#9ab0d8", "#b2c4e4"], mid: ["#7c94c0", "#96aace"], bush: ["#4a8a5c", "#64a46c"], sunAt: [90, 50] },
  toys: { ...DAY, sky: ["#ffd98f", "#ffe0a0", "#ffe7b4", "#ffedc6", "#fff3d8", "#fff9ea"], far: ["#f5b88f", "#ffd0ac"], mid: ["#e8957a", "#f7b199"], bush: ["#4f9fc4", "#7cc4e0"], sunAt: [540, 50], cloud: ["#ffffff", "#ffe3c2"] },
  cookie: { ...DAY, sky: ["#ffb3cf", "#ffc2d8", "#ffd1e0", "#ffdfe8", "#ffebee", "#fff6f2"], far: ["#f2a0bd", "#ffc2d6"], mid: ["#c98a6a", "#e3ab86"], bush: ["#8a5638", "#a86f48"], sun: ["#fff6dc", "#ffe08a", "#fff0b8"], sunAt: [100, 54], cloud: ["#ffffff", "#ffd6e4"] },
  honey: { ...DAY, sky: ["#8fd6e8", "#a6dfe6", "#bfe8e0", "#d8f0d4", "#eef6c8", "#fdf8c4"], far: ["#d8c95c", "#ece07c"], mid: ["#b5a83e", "#cfc255"], bush: ["#6f8f2f", "#93b344"], sunAt: [500, 52], cloud: ["#ffffff", "#e0f0dc"] },
  kite: { ...DAY, sky: ["#4da6f5", "#68b5f7", "#86c5f8", "#a6d6f9", "#c6e6f8", "#e4f5f0"], far: ["#9fdba0", "#b9e8b4"], mid: ["#74c47e", "#93d892"], bush: ["#469c56", "#62b868"], sunAt: [560, 46] },
  neon: { ...DAY, sky: ["#1a1040", "#26154f", "#371b60", "#4f2370", "#6d2d7c", "#8c3a86"], far: ["#2b1c56", "#3c2870"], mid: ["#231748", "#34225f"], bush: ["#1b3a5c", "#27557a"], sun: ["#6d2d7c", "#ff8fd0", "#ffc1e4"], sunAt: [320, 62], cloud: null },
  geyser: { ...DAY, sky: ["#9ccfd6", "#aed8da", "#c2e1dd", "#d6eae0", "#e9f2e2", "#f8f6e2"], far: ["#b9a79a", "#cdbcae"], mid: ["#9a8578", "#b09a8b"], bush: ["#8a8a4a", "#a8a75f"], sunAt: [110, 56], cloud: ["#ffffff", "#dbe8e6"] },
  harvest: { ...DAY, sky: ["#e0784f", "#ea8f5b", "#f3a76a", "#f9be7d", "#fdd395", "#ffe6b3"], far: ["#b5653f", "#c97a4c"], mid: ["#8f4e38", "#a86044"], bush: ["#6b5a2a", "#8a7638"], sun: ["#ffe6b3", "#ffb35c", "#ffcf8e"], sunAt: [470, 78], cloud: ["#ffe3c2", "#e8a27c"] },
  circus: { ...DAY, sky: ["#58b8f0", "#74c5f2", "#92d3f3", "#b2e1f3", "#d2eef0", "#eefaea"], far: ["#a5d8e8", "#c2e8f0"], mid: ["#86cf96", "#a4dfab"], bush: ["#4aa560", "#68bf72"], sunAt: [90, 50] },
  mirror: { ...DAY, sky: ["#a9b8f0", "#b8c8f4", "#c8d8f7", "#d8e6fa", "#e8f2fb", "#f6fbfa"], far: ["#9fb0e0", "#c4d0f2"], mid: ["#8199d0", "#a8bce6"], bush: ["#6fb5c4", "#9ad6dc"], sun: ["#ffffff", "#fff2c8", "#fffbe8"], sunAt: [320, 54], cloud: ["#ffffff", "#cfdaf4"] },
  castle: { ...DAY, sky: ["#8f7be8", "#a78ced", "#c19ff0", "#dbb4f0", "#f2cbec", "#ffe2e6"], far: ["#a08bd8", "#bda8ea"], mid: ["#8570c0", "#a38fd6"], bush: ["#c2609c", "#e083b8"], sun: ["#fff6dc", "#ffe08a", "#fff0b8"], sunAt: [90, 50], cloud: ["#ffffff", "#e8cdf4"] },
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
  if (theme === "party" || theme === "moon" || theme === "neon") for (let i = 0; i < 110; i++) {
    c.fillStyle = i % 5 ? "#8f8cc4" : "#fff4cf";
    c.fillRect(Math.floor(speck(i, 1) * ROOM_W), Math.floor(speck(i, 2) * 130), 1, 1);
  }
  if (theme === "burrow" || theme === "den" || theme === "deep" || theme === "caves") return c.canvas;
  const [sx, sy] = s.sunAt;
  disc(c, sx, sy, 25, s.sun[0]);
  disc(c, sx, sy, 20, s.sun[1]);
  disc(c, sx - 4, sy - 4, 13, s.sun[2]);
  // From the moon, home hangs in the sky.
  if (theme === "moon") for (const [dx, dy, r] of [[-8, -5, 7], [-2, -1, 5], [9, 7, 6], [6, -12, 4]]) disc(c, sx + dx, sy + dy, r, "#6fcf7a");

  if (theme === "castle") for (let i = 0; i < 6; i++) {
    // A rainbow behind the hills.
    c.fillStyle = ["#ff8f9c", "#ffb878", "#ffe58a", "#a8ec9a", "#8fd8ff", "#c3a4f5"][i];
    for (let x = -150 + i * 4; x <= 150 - i * 4; x++) c.fillRect(330 + x, Math.round(172 - Math.sqrt((150 - i * 4) ** 2 - x * x)), 1, 4);
  }

  const hill = (base: number, size: number, wide: number, shift: number, [colour, light]: [string, string]) => {
    for (let x = 0; x < ROOM_W; x++) {
      let y = base - Math.sin((x + shift) / wide) * size - Math.sin((x + shift) / (wide * 0.37)) * size * 0.3;
      // The ridge has sharp peaks instead of round hills.
      if (theme === "ridge" || theme === "geyser") y = base - 34 + Math.abs(((x + shift) % (wide * 2)) - wide) * 0.9 - speck(x >> 2, base) * 3;
      c.fillStyle = colour;
      c.fillRect(x, Math.round(y), 1, VIEW_H);
      c.fillStyle = light;
      c.fillRect(x, Math.round(y), 1, theme === "ridge" || theme === "geyser" ? 7 : 2);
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
  if (theme === "hive" || theme === "honey") for (let j = 0; j < 7; j++) for (let i = 0; i < 24; i++) {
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
  landmarks(c, theme);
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

/** What stands on the hills in the second burrow's levels. */
function landmarks(c: Ctx, theme: Theme) {
  const box = (x: number, y: number, w: number, h: number, colour: string) => {
    c.fillStyle = colour;
    c.fillRect(Math.round(x), Math.round(y), w, h);
  };
  const spots = (n: number, salt: number) => Array.from({ length: n }, (_, i) => ({ i, x: (i + 0.2 + speck(i, salt) * 0.6) * (ROOM_W / n), r: speck(i, salt + 1) }));
  if (theme === "toys") for (const { i, x, r } of spots(11, 40)) {
    // Towers of building blocks.
    for (let j = 0; j < 2 + Math.floor(r * 3); j++) {
      const colour = ["#ff7f6b", "#5cb8e0", "#ffc93c", "#7ccf7a"][(i + j) % 4];
      box(x + (j % 2) * 3, 142 - j * 18, 18, 18, "#00000022");
      box(x + (j % 2) * 3, 142 - j * 18, 17, 17, colour);
      disc(c, x + 8 + (j % 2) * 3, 150 - j * 18, 4, "#ffffff88");
    }
  }
  if (theme === "cookie") for (const { i, x, r } of spots(12, 44)) {
    // Lollipops.
    const y = 92 + r * 34;
    box(x - 1, y, 3, 80, "#fff6f2");
    disc(c, x, y, 12, ["#ff7fa8", "#8fd8ff", "#ffc93c"][i % 3]);
    disc(c, x, y, 8, "#ffffff");
    disc(c, x, y, 4.5, ["#ff7fa8", "#8fd8ff", "#ffc93c"][i % 3]);
  }
  if (theme === "neon") for (const { i, x, r } of spots(18, 48)) {
    const top = 74 + r * 56;
    const w = 20 + (i % 3) * 6;
    box(x - 8, top, w, 110, i % 2 ? "#2d1b58" : "#3a2470");
    for (let wy = top + 5; wy < 160; wy += 8) for (let wx = 3; wx < w - 4; wx += 6) if (speck(wx + i * 31, wy, 9) > 0.45) box(x - 8 + wx, wy, 3, 4, ["#ffe27a", "#ff8fd0", "#6fe6ff"][(i + wx) % 3]);
  }
  if (theme === "harvest") {
    for (const { x, r } of spots(40, 52)) {
      box(x, 128 - r * 12, 2, 50, "#c9a53a");
      box(x - 3, 138 - r * 12, 8, 2, "#93762a");
      box(x - 1, 122 - r * 12, 4, 8, "#ffd75e");
    }
    for (const { x, r } of spots(9, 56)) {
      disc(c, x, 152 + r * 4, 8, "#c9601f");
      disc(c, x, 152 + r * 4, 5, "#f08a2c");
      box(x - 1, 142 + r * 4, 3, 4, "#3f9b45");
    }
  }
  if (theme === "circus") for (const { i, x, r } of spots(5, 60)) {
    // Striped tents with a flag on top.
    const top = 84 + r * 22;
    for (let y = 0; y < 76; y++) {
      const half = y < 30 ? 2 + y * 1.25 : 34;
      for (let dx = -Math.floor(half); dx <= half; dx++) box(x + dx, top + y, 1, 1, Math.floor(((dx / half + 1) / 2) * 7.99) % 2 ? "#fff6df" : ["#ff6f7d", "#5b8fe0"][i % 2]);
    }
    box(x, top - 12, 1, 14, "#8a5632");
    box(x + 1, top - 12, 8, 5, "#ffd34d");
  }
  if (theme === "mirror") for (let y = 150; y < 166; y++) {
    // A still lake that holds the sky.
    box(0, y, ROOM_W, 1, y % 4 ? "#b9cdf2" : "#dbe8fb");
    for (let x = (y * 37) % 50; x < ROOM_W; x += 50) box(x, y, 12, 1, "#ffffff");
  }
  if (theme === "mine" || theme === "bigdig") for (const { i, x, r } of spots(5, 64)) {
    // Winding towers over the old mines, and diggers at the last one.
    const top = 84 + r * 20;
    if (theme === "bigdig" && i % 2) {
      box(x - 16, 138, 34, 9, "#3a3550");
      box(x - 12, 120, 20, 18, "#ffb93c");
      box(x - 8, 124, 9, 8, "#c8ecf7");
      for (let j = 0; j < 26; j++) box(x + 8 + j, 122 - Math.min(j, 26 - j) * 1.1, 4, 4, "#e8962c");
      box(x + 31, 122, 9, 10, "#8b8fae");
      continue;
    }
    for (let j = 0; j < 76; j++) for (const s of [-1, 1]) box(x + s * (4 + j * 0.2), top + j, 3, 1, "#6e4a34");
    for (let j = 10; j < 70; j += 16) box(x - 5 - j * 0.2, top + j, 12 + j * 0.4, 2, "#8a5f42");
    disc(c, x + 1, top, 9, "#4f3a3c");
    disc(c, x + 1, top, 7, i % 2 ? "#f2b27a" : "#fcdcb0");
    box(x - 6, top, 15, 1, "#4f3a3c");
    box(x + 1, top - 7, 1, 15, "#4f3a3c");
  }
  if (theme === "dune") for (const { x, r } of spots(4, 68)) {
    // Far-off pyramids.
    const tall = 34 + r * 26;
    for (let j = 0; j < tall; j++) {
      box(x - j, 146 - tall + j, j * 2, 1, j % 7 ? "#f2cd84" : "#dcae66");
      box(x, 146 - tall + j, j, 1, j % 7 ? "#d9a860" : "#c8944e");
    }
  }
  if (theme === "spring") for (const { x, r } of spots(4, 72)) {
    // Waterfalls down the hills.
    for (let y = 112 + r * 10; y < 166; y++) for (let dx = -5; dx <= 5; dx++) box(x + dx, y, 1, 1, (y + dx * 5) % 9 < 2 ? "#ffffff" : "#8fdcf4");
  }
  if (theme === "boom") for (const { x, r } of spots(4, 76)) {
    // Volcanoes with a warm glow.
    const tall = 46 + r * 24;
    for (let j = 0; j < tall; j++) box(x - 9 - j * 0.9, 156 - tall + j, 18 + j * 1.8, 1, j < 6 ? "#ffb35c" : speck(j, Math.round(x), 3) > 0.8 ? "#8c3c48" : "#753040");
    for (let j = 0; j < tall * 0.6; j++) box(x - 2 + Math.sin(j / 5) * 3, 156 - tall + j, 4, 1, "#ff8a4c");
  }
  if (theme === "moss" || theme === "treasure") for (const { i, x, r } of spots(9, 80)) {
    const top = 86 + r * 26;
    if (theme === "moss") {
      // Standing stones wrapped in green.
      box(x - 9, top + 14, 20, 90, "#8fa59a");
      box(x - 9, top + 14, 5, 90, "#aebfb4");
      for (let j = 0; j < 20; j++) box(x - 9 + j, top + 12, 1, 8 + speck(j, i, 4) * 26, "#5aa858");
    } else {
      // Palm trees.
      for (let j = 0; j < 76; j++) box(x + Math.sin(j / 24) * 5, top + j, 3, 1, j % 6 ? "#9a6a42" : "#7a5032");
      for (const s of [-1, 1]) for (let j = 0; j < 17; j++) for (const k of [0.12, 0.045]) box(x + s * j, top - 7 + Math.pow(j - 5, 2) * k, 3, 3, k > 0.1 ? "#2f9a5c" : "#5cc46c");
    }
  }
  if (theme === "mole") for (const { i, x, r } of spots(9, 84)) {
    // Molehills with flags.
    for (let j = 0; j < 20; j++) box(x - Math.sqrt(j) * 5, 134 + j, Math.sqrt(j) * 10, 1, j < 3 ? "#b98562" : "#96664a");
    if (r > 0.4) continue;
    box(x, 114, 1, 20, "#6e4a34");
    box(x + 1, 114, 9, 6, i % 2 ? "#ff6f7d" : "#ffd34d");
  }
  if (theme === "sunbeam") for (let i = 0; i < 13; i++) {
    // Rays fan out from the sun.
    const a = (i / 12) * Math.PI;
    for (let j = 34; j < 260; j += 2) box(320 + Math.cos(a) * j, 44 + Math.sin(a) * j, 2, 2, `rgba(255,255,255,${(0.42 - j / 700).toFixed(2)})`);
  }
  if (theme === "feather") for (const { x, r } of spots(7, 88)) {
    // Islands that float.
    const y = 66 + r * 56;
    for (let j = 0; j < 15; j++) box(x - 20 + j * 1.3, y + j, 40 - j * 2.6, 1, j < 3 ? "#a6d8b0" : j % 5 ? "#8c96d2" : "#7480bf");
  }
  if (theme === "castle") for (const [x, w, top] of [[250, 30, 92], [290, 70, 112], [370, 30, 84]]) {
    box(x, top, w, 90, "#f4e6ff");
    box(x + w - 5, top, 5, 90, "#d3bdea");
    for (let i = 0; i < w; i += 10) box(x + i, top - 5, 6, 5, "#f4e6ff");
    if (w === 30) for (let j = 0; j < 24; j++) box(x + 15 - j * 0.75, top - 29 + j, Math.round(j * 1.5) + 1, 1, "#ff8fc4");
    box(x + w / 2 - 4, top + 16, 8, 12, "#8570c0");
  }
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
  if (theme === "kite") for (let i = 0; i < 4; i++) {
    // Kites on long strings.
    const x = Math.round(90 + i * 150 + Math.sin(t * 0.7 + i * 2) * 22);
    const y = Math.round(48 + (i % 2) * 26 + Math.sin(t * 1.1 + i) * 9);
    for (let j = -9; j <= 9; j++) {
      c.fillStyle = (j < 0) === (i % 2 === 0) ? "#ff6f7d" : "#ffd34d";
      const half = j < 0 ? 9 + j : Math.round(9 - j);
      c.fillRect(x - half, y + j, half * 2 + 1, 1);
    }
    c.fillStyle = "#ffffff";
    for (let j = 0; j < 30; j++) c.fillRect(Math.round(x - j * 0.5 + Math.sin(t * 3 + j / 4) * 3), y + 10 + j, 1, 1);
  }
  if (theme === "geyser") for (let i = 0; i < 18; i++) {
    // Steam drifts up from far away.
    const up = (t * 12 + i * 31) % 90;
    disc(c, 110 + (i % 3) * 210 + Math.sin(t + i) * (4 + up * 0.15), 140 - up, 3 + up * 0.09, `rgba(255,255,255,${(0.5 - up / 200).toFixed(2)})`);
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
  const leaf = { timber: "#bd5f2d", ridge: "#cf8a43", party: "#277d74", meadow: "#239a80", frost: "#7fb2d9", bay: "#5fae5a", hive: "#6f8f2f", moon: "#a5a0c6", neon: "#3fd6d0", harvest: "#93762a", honey: "#7f9f30", geyser: "#b87d3c", mirror: "#62b3c0", mine: "#7a7a34", dune: "#cf9a45", boom: "#b9622f", feather: "#86a4d6", sunbeam: "#a8953a", castle: "#c25a9c", toys: "#e0862c", cookie: "#f291b4" }[theme as string] ?? "#3f9b45";
  const flowers = theme === "garden" || theme === "meadow" || ["bay", "hive", "honey", "kite", "circus", "castle", "toys", "spring", "moss", "mole", "treasure", "bigdig"].includes(theme);
  const rows = kind % 5 < 2 || (!flowers && kind % 5 < 4) ? TUFT : theme === "timber" || (theme === "meadow" && kind % 2) ? SHROOM : kind % 2 ? TULIP : DAISY;
  const ink = { r: petals[0], w: "#ffffff", y: "#ffc93c", g: leaf, s: "#f3e6d2" };
  const half = Math.ceil(rows.length / 2);
  stamp(c, rows.slice(0, half), ink, x - 3 + Math.round(sway), ground - rows.length);
  stamp(c, rows.slice(half), ink, x - 3, ground - rows.length + half);
}
