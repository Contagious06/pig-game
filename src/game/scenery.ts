import { LEVEL_H, TILE, cell, isSlope, type ThemeId } from "./level";
import { INK, RAINBOW, ellipse, hash, heart, rainbowArc, rounded, star, type Ctx } from "./sprites";

interface Style {
  sky: [string, string, string];
  far: string;
  mid: string;
  near: string;
  top: string;
  topLight: string;
  body: string;
  bodyDark: string;
  dot: string;
  edge: string;
  platform: [string, string];
  night?: boolean;
}

export const STYLES: Record<ThemeId, Style> = {
  farm: { sky: ["#6fcbff", "#b9ebff", "#fff3d6"], far: "#b7e3c5", mid: "#9ad99a", near: "#86cf7e", top: "#5fc659", topLight: "#8be276", body: "#c98a57", bodyDark: "#b37545", dot: "#dda572", edge: "#7a4a2c", platform: ["#e3a869", "#b97a42"] },
  hills: { sky: ["#58bdf7", "#a8e4ff", "#ffe9c9"], far: "#a9cdf0", mid: "#93d7a8", near: "#a8dc78", top: "#8ccf3f", topLight: "#b5ea63", body: "#d99a55", bodyDark: "#c17f3f", dot: "#ecb878", edge: "#82502a", platform: ["#f0b765", "#c58337"] },
  clouds: { sky: ["#8fb8ff", "#cfd6ff", "#ffd9ee"], far: "#e2dcff", mid: "#f0e6ff", near: "#fbeeff", top: "#ffffff", topLight: "#ffffff", body: "#ffffff", bodyDark: "#dfe6ff", dot: "#eef2ff", edge: "#8d9bd6", platform: ["#ffd9ec", "#f0a8cf"] },
  beach: { sky: ["#3fbdf2", "#9be8f5", "#fff0c9"], far: "#5fc9e8", mid: "#83dcea", near: "#f6dfa4", top: "#ffe39a", topLight: "#fff1c4", body: "#f2c679", bodyDark: "#dfab59", dot: "#fbdc9d", edge: "#a87436", platform: ["#e8b070", "#b9803f"] },
  forest: { sky: ["#b59bf5", "#f5bfe6", "#ffe3cf"], far: "#d9b3ea", mid: "#c79fdc", near: "#a5cf9f", top: "#62c587", topLight: "#93e3a5", body: "#a9718a", bodyDark: "#925c76", dot: "#c08aa2", edge: "#643a56", platform: ["#f59fc0", "#cc6c97"] },
  ice: { sky: ["#7cc9f7", "#c4ecff", "#fbe6f6"], far: "#c9e6fa", mid: "#dff2ff", near: "#eef9ff", top: "#ffffff", topLight: "#ffffff", body: "#a9dcf5", bodyDark: "#8bcaeb", dot: "#d3f1ff", edge: "#5587ad", platform: ["#d7f3ff", "#8fcbe8"] },
  woods: { sky: ["#86d3f2", "#d4f3df", "#fff2c4"], far: "#a7d8bb", mid: "#7fc494", near: "#66b276", top: "#5dbb4d", topLight: "#93db6b", body: "#a06d48", bodyDark: "#875836", dot: "#bd8a62", edge: "#583722", platform: ["#c98f5c", "#96643c"] },
  desert: { sky: ["#52b7ee", "#ffe0a8", "#ffc78f"], far: "#f2c48d", mid: "#eeb06e", near: "#f3c079", top: "#ffd98a", topLight: "#ffebb5", body: "#eda75b", bodyDark: "#d88f43", dot: "#f9c281", edge: "#93582a", platform: ["#e39a5c", "#b86f38"] },
  sea: { sky: ["#48c7ee", "#2791d8", "#2a5fb8"], far: "#3585cd", mid: "#3a79bf", near: "#4a72b5", top: "#ffe2a1", topLight: "#fff0c6", body: "#e3b877", bodyDark: "#cc9d59", dot: "#f3d29a", edge: "#5f5a86", platform: ["#ff9fae", "#d96d86"] },
  party: { sky: ["#252a6b", "#5a4aa8", "#c779c9"], far: "#4a4596", mid: "#5b4fa6", near: "#4b6da5", top: "#59c0ae", topLight: "#8be8d0", body: "#6a58a8", bodyDark: "#574691", dot: "#8671c4", edge: "#30265e", platform: ["#ffc65c", "#d98f2c"], night: true },
};

const TAU = Math.PI * 2;

/** Sky and distant scenery. Drawn in screen space, `w` by `h`. */
export function drawBackground(c: Ctx, theme: ThemeId, camX: number, camY: number, w: number, h: number, t: number, rainbow: number, calm = false) {
  const s = STYLES[theme];
  const g = c.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, s.sky[0]);
  g.addColorStop(0.6, s.sky[1]);
  g.addColorStop(1, s.sky[2]);
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  const lift = -camY * 0.12;

  if (s.night)
    for (let i = 0; i < 70; i++) {
      const x = ((hash(i) * w * 1.3 - camX * 0.02) % (w + 40) + w + 40) % (w + 40);
      const y = hash(i + 100) * h * 0.62;
      c.globalAlpha = calm ? 0.7 : 0.45 + 0.5 * Math.abs(Math.sin(t * (0.6 + hash(i)) + i));
      star(c, x, y, 2 + hash(i + 50) * 4.5, i, 4, 0.4);
      c.fillStyle = i % 5 ? "#fff" : "#ffe98a";
      c.fill();
    }
  c.globalAlpha = 1;

  if (theme === "ice") aurora(c, w, h, t);
  const sea = theme === "sea";
  if (sea) shafts(c, w, h, t, camX);
  // Sun or moon, always smiling
  const sx = w * 0.84;
  const sy = h * 0.19 + lift * 0.3;
  if (!s.night && !sea) {
    c.save();
    c.translate(sx, sy);
    c.rotate(t * 0.12);
    for (let i = 0; i < 12; i++) {
      c.rotate(TAU / 12);
      c.beginPath();
      c.moveTo(-9, -58);
      c.lineTo(0, -80 - Math.sin(t * 2 + i) * 4);
      c.lineTo(9, -58);
      c.closePath();
      c.fillStyle = "#ffe27a";
      c.fill();
    }
    c.restore();
  }
  if (!sea) {
  ellipse(c, sx, sy, 50, 50);
  c.fillStyle = s.night ? "#fff3c4" : "#ffd93b";
  c.fill();
  c.strokeStyle = "rgba(120,70,40,0.75)";
  c.lineWidth = 4;
  c.lineCap = "round";
  for (const k of [-1, 1]) {
    c.beginPath();
    c.arc(sx + k * 16, sy - 5, 6, Math.PI * 1.1, Math.PI * 1.9);
    c.stroke();
    ellipse(c, sx + k * 27, sy + 9, 8, 5);
    c.fillStyle = "rgba(255,120,120,0.45)";
    c.fill();
  }
  c.beginPath();
  c.arc(sx, sy + 6, 12, 0.2, Math.PI - 0.2);
  c.stroke();
  }

  // The rainbow gets its colours back as puddles are splashed
  c.save();
  c.globalAlpha = s.night ? 0.8 : 0.72;
  const r = Math.min(w * 0.4, h * 0.72);
  rainbowArc(c, w * 0.42 - camX * 0.012, h * 0.84 + lift * 0.4, r, r * 0.05, rainbow);
  c.restore();

  for (let i = 0; i < 6 && !sea; i++) {
    const span = w + 420;
    const x = ((i * 337 + t * (7 + i * 2) - camX * (0.05 + (i % 3) * 0.03)) % span + span) % span - 210;
    cloud(c, x, h * (0.09 + hash(i + 3) * 0.3) + lift * 0.4, 0.6 + hash(i) * 0.7, s.night ? "rgba(190,180,240,0.42)" : "rgba(255,255,255,0.88)", i % 3 === 0);
  }

  const layer = (speed: number, base: number, amp: number, len: number, col: string, deco: (x: number, y: number, n: number) => void, every: number) => {
    const off = camX * speed;
    const yAt = (x: number) => h * base + lift * (speed * 3 + 0.4) + Math.sin((x + off) / len) * amp + Math.sin((x + off) / (len * 0.43) + 2) * amp * 0.35;
    for (let n = Math.floor((off - 160) / every); n * every < off + w + 160; n++) {
      const x = n * every + hash(n) * every * 0.5 - off;
      deco(x, yAt(x), n);
    }
    c.beginPath();
    c.moveTo(0, h);
    for (let x = 0; x <= w + 24; x += 24) c.lineTo(x, yAt(x));
    c.lineTo(w, h);
    c.closePath();
    c.fillStyle = col;
    c.fill();
  };
  const none = () => {};
  if (theme === "clouds") {
    for (const [sp, base, col, size] of [[0.1, 0.72, s.far, 1.7], [0.22, 0.86, s.mid, 2.1], [0.38, 1, s.near, 2.6]] as const) {
      const every = 190 * size * 0.6;
      const off = camX * sp;
      for (let n = Math.floor((off - 400) / every); n * every < off + w + 400; n++) cloud(c, n * every - off, h * base + hash(n) * 40 + lift, size, col, false);
    }
    return;
  }
  if (theme === "beach") {
    layer(0.06, 0.66, 3, 300, s.far, (x, y, n) => {
      if (n % 2) return;
      c.save();
      c.translate(x, y + 3 + Math.sin(t + n) * 2);
      c.beginPath();
      c.moveTo(-24, 0);
      c.lineTo(24, 0);
      c.lineTo(17, 13);
      c.lineTo(-17, 13);
      c.fillStyle = "#ff8a6b";
      c.fill();
      c.beginPath();
      c.moveTo(0, -46);
      c.lineTo(0, -4);
      c.lineTo(26, -4);
      c.closePath();
      c.fillStyle = "#fff";
      c.fill();
      c.restore();
    }, 420);
    layer(0.16, 0.76, 5, 120 + Math.sin(t * 0.5) * 2, s.mid, none, 400);
    layer(0.36, 0.88, 12, 330, s.near, (x, y, n) => (n % 2 ? castle(c, x, y + 12) : umbrella(c, x, y + 12, RAINBOW[((n % 6) + 6) % 6])), 330);
    return;
  }
  if (theme === "ice") {
    layer(0.07, 0.64, 14, 300, s.far, (x, y, n) => iceberg(c, x, y + 12, 0.8 + hash(n) * 0.8), 270);
    layer(0.18, 0.79, 20, 240, s.mid, (x, y, n) => (n % 3 ? snowPine(c, x, y + 8, 0.7 + hash(n) * 0.5) : igloo(c, x, y + 10)), 200);
    layer(0.36, 0.92, 20, 300, s.near, (x, y, n) => n % 2 && snowPine(c, x, y + 10, 1.2 + hash(n) * 0.4), 260);
    c.fillStyle = "#fff";
    for (let i = 0; i < 60; i++) {
      const x = ((hash(i) * 1900 - camX * (0.3 + hash(i + 5) * 0.4) + Math.sin(t + i) * 26) % (w + 20) + w + 20) % (w + 20) - 10;
      const y = (hash(i + 80) * h + t * (30 + hash(i) * 46)) % (h + 20) - 10;
      ellipse(c, x, y, 2 + hash(i + 9) * 3.4, 2 + hash(i + 9) * 3.4);
      c.fill();
    }
    return;
  }
  if (theme === "desert") {
    layer(0.07, 0.68, 14, 330, s.far, (x, y, n) => pyramid(c, x, y + 16, 0.8 + hash(n) * 0.8), 360);
    layer(0.18, 0.8, 28, 260, s.mid, (x, y, n) => (n % 3 ? cactus(c, x, y + 8, 0.7 + hash(n) * 0.4) : oasis(c, x, y + 14)), 270);
    layer(0.36, 0.93, 24, 340, s.near, (x, y, n) => n % 2 && cactus(c, x, y + 10, 1.2 + hash(n) * 0.4), 330);
    return;
  }
  if (sea) {
    for (let i = 0; i < 5; i++) {
      const x = ((hash(i + 2) * 2200 + t * (16 + i * 7) * (i % 2 ? 1 : -1) - camX * 0.14) % (w + 400) + w + 400) % (w + 400) - 200;
      school(c, x, h * (0.18 + hash(i + 40) * 0.4), i % 2 ? 1 : -1, RAINBOW[i], t + i);
    }
    layer(0.08, 0.72, 26, 280, s.far, (x, y, n) => n % 2 ? seaCastle(c, x, y + 14) : coral(c, x, y + 10, "#4b95d4", 1.3), 380);
    layer(0.2, 0.83, 22, 230, s.mid, (x, y, n) => coral(c, x, y + 10, ["#7b8fd6", "#5b9fcf", "#9a86cf"][((n % 3) + 3) % 3], 1.1 + hash(n) * 0.6), 190);
    layer(0.38, 0.95, 18, 300, s.near, (x, y, n) => coral(c, x, y + 12, ["#e58fb4", "#f0a27c", "#b58be0"][((n % 3) + 3) % 3], 1.4 + hash(n) * 0.5), 280);
    c.lineWidth = 2;
    c.strokeStyle = "rgba(255,255,255,0.55)";
    for (let i = 0; i < 26; i++) {
      const x = ((hash(i) * 1800 - camX * 0.45 + Math.sin(t * 2 + i) * 9) % (w + 40) + w + 40) % (w + 40) - 20;
      const y = h + 20 - ((hash(i + 60) * h + t * (34 + hash(i) * 44)) % (h + 40));
      ellipse(c, x, y, 3 + hash(i + 7) * 7, 3 + hash(i + 7) * 7);
      c.stroke();
    }
    return;
  }
  layer(0.08, 0.66, 40, 260, s.far, theme === "woods" ? (x, y, n) => (((n % 3) + 3) % 3 === 0 ? waterfall(c, x, y + 26, t) : roundTree(c, x, y + 12, "#98cfae", 0.9)) : none, theme === "woods" ? 210 : 400);
  layer(0.18, 0.78, 32, 210, s.mid, (x, y, n) => {
    if (theme === "farm" && n % 3 === 0) barn(c, x, y + 10);
    else if (theme === "woods") roundTree(c, x, y + 12, ["#6fb886", "#83c790"][n & 1], 1.2 + hash(n) * 0.5);
    else if (theme === "hills" && n % 3 === 0) windmill(c, x, y + 8, t);
    else bush(c, x, y + 10, theme === "forest" ? ["#e9a3cf", "#d58ec4"][n & 1] : s.night ? "#6d5cb8" : "#7fc98b", 0.9 + hash(n) * 0.5);
  }, 210);
  layer(0.36, 0.91, 24, 300, s.near, (x, y, n) => {
    if (theme === "forest") bigFlower(c, x, y + 14, RAINBOW[((n * 5) % 6 + 6) % 6], t + n);
    else if (theme === "party") lantern(c, x, y + 10, RAINBOW[((n % 6) + 6) % 6], t + n);
    else if (theme === "farm" && n % 2) hay(c, x, y + 8);
    else bush(c, x, y + 12, theme === "hills" ? "#8ecb5c" : "#6fbd6b", 1.2 + hash(n) * 0.5);
  }, 260);
  if (theme === "party" || theme === "forest")
    for (let i = 0; i < 16; i++) {
      const x = ((hash(i) * 1900 - camX * 0.5 + Math.sin(t * 0.7 + i) * 50) % (w + 60) + w + 60) % (w + 60) - 30;
      const y = h * (0.35 + hash(i + 7) * 0.5) + Math.sin(t * 0.9 + i * 2) * 26;
      c.globalAlpha = 0.35 + 0.5 * Math.abs(Math.sin(t * 1.3 + i));
      ellipse(c, x, y, 9, 9);
      c.fillStyle = "rgba(255,244,150,0.35)";
      c.fill();
      ellipse(c, x, y, 3.4, 3.4);
      c.fillStyle = "#fff7b8";
      c.fill();
    }
  c.globalAlpha = 1;
}

function aurora(c: Ctx, w: number, h: number, t: number) {
  ["#a6f5d5", "#b9d4ff", "#f3bff0"].forEach((col, i) => {
    c.beginPath();
    for (let x = 0; x <= w + 40; x += 40) c.lineTo(x, h * (0.1 + i * 0.075) + Math.sin(x / 210 + t * 0.35 + i) * 26);
    c.lineWidth = 44;
    c.strokeStyle = col;
    c.globalAlpha = 0.34;
    c.stroke();
  });
  c.globalAlpha = 1;
}
function shafts(c: Ctx, w: number, h: number, t: number, camX: number) {
  for (let i = 0; i < 6; i++) {
    const x = ((i * 290 - camX * 0.05) % (w + 300) + w + 300) % (w + 300) - 100;
    c.globalAlpha = 0.1 + Math.sin(t * 0.7 + i * 2) * 0.04;
    c.beginPath();
    c.moveTo(x, -10);
    c.lineTo(x + 90, -10);
    c.lineTo(x - 70, h);
    c.lineTo(x - 250, h);
    c.closePath();
    c.fillStyle = "#fff";
    c.fill();
  }
  c.globalAlpha = 0.6;
  c.beginPath();
  for (let x = 0; x <= w + 20; x += 20) c.lineTo(x, 8 + Math.sin(x / 46 + t * 1.6) * 5);
  c.lineWidth = 6;
  c.strokeStyle = "#e4faff";
  c.stroke();
  c.globalAlpha = 1;
}
function iceberg(c: Ctx, x: number, y: number, s: number) {
  c.beginPath();
  c.moveTo(x - 70 * s, y);
  c.lineTo(x - 42 * s, y - 62 * s);
  c.lineTo(x - 14 * s, y - 50 * s);
  c.lineTo(x + 14 * s, y - 104 * s);
  c.lineTo(x + 72 * s, y);
  c.closePath();
  c.fillStyle = "#e9f7ff";
  c.fill();
  c.beginPath();
  c.moveTo(x + 14 * s, y - 104 * s);
  c.lineTo(x + 72 * s, y);
  c.lineTo(x + 20 * s, y);
  c.closePath();
  c.fillStyle = "#b5dcf3";
  c.fill();
}
function igloo(c: Ctx, x: number, y: number) {
  c.beginPath();
  c.arc(x, y, 54, Math.PI, TAU);
  c.fillStyle = "#fff";
  c.fill();
  c.lineWidth = 3;
  c.strokeStyle = "#b9dcf0";
  for (const r of [18, 36]) {
    c.beginPath();
    c.moveTo(x - Math.sqrt(54 * 54 - r * r), y - r);
    c.lineTo(x + Math.sqrt(54 * 54 - r * r), y - r);
    c.stroke();
  }
  c.beginPath();
  c.arc(x + 14, y, 20, Math.PI, TAU);
  c.fillStyle = "#6fa7cb";
  c.fill();
}
function snowPine(c: Ctx, x: number, y: number, s: number) {
  for (let i = 0; i < 3; i++) {
    const r = (36 - i * 9) * s;
    const b = y - i * 24 * s;
    c.beginPath();
    c.moveTo(x - r, b);
    c.lineTo(x, b - 44 * s);
    c.lineTo(x + r, b);
    c.fillStyle = "#8fc7c4";
    c.fill();
    c.beginPath();
    c.moveTo(x - r * 0.45, b - 24 * s);
    c.lineTo(x, b - 44 * s);
    c.lineTo(x + r * 0.45, b - 24 * s);
    c.fillStyle = "#fff";
    c.fill();
  }
}
function pyramid(c: Ctx, x: number, y: number, s: number) {
  c.beginPath();
  c.moveTo(x - 110 * s, y);
  c.lineTo(x, y - 130 * s);
  c.lineTo(x + 110 * s, y);
  c.fillStyle = "#ffd596";
  c.fill();
  c.beginPath();
  c.moveTo(x, y - 130 * s);
  c.lineTo(x + 110 * s, y);
  c.lineTo(x + 26 * s, y);
  c.fillStyle = "#e0a563";
  c.fill();
  heart(c, x - 22 * s, y - 38 * s, 10 * s);
  c.fillStyle = "#e0a563";
  c.fill();
}
function cactus(c: Ctx, x: number, y: number, s: number) {
  c.strokeStyle = "#8fbf74";
  c.lineWidth = 17 * s;
  c.lineCap = c.lineJoin = "round";
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(x, y - 74 * s);
  c.stroke();
  c.lineWidth = 11 * s;
  c.beginPath();
  c.moveTo(x, y - 30 * s);
  c.lineTo(x - 23 * s, y - 30 * s);
  c.lineTo(x - 23 * s, y - 54 * s);
  c.moveTo(x, y - 40 * s);
  c.lineTo(x + 23 * s, y - 40 * s);
  c.lineTo(x + 23 * s, y - 66 * s);
  c.stroke();
}
function oasis(c: Ctx, x: number, y: number) {
  ellipse(c, x, y - 5, 72, 11);
  c.fillStyle = "#74d3ea";
  c.fill();
  for (const [dx, h] of [[-46, 74], [40, 92]]) {
    c.lineWidth = 8;
    c.lineCap = "round";
    c.strokeStyle = "#b67b45";
    c.beginPath();
    c.moveTo(x + dx, y - 6);
    c.quadraticCurveTo(x + dx + 2, y - h / 2, x + dx + 12, y - h);
    c.stroke();
    c.lineWidth = 9;
    c.strokeStyle = "#6dbb72";
    for (let i = 0; i < 5; i++) {
      const a = Math.PI + (i * Math.PI) / 4;
      c.beginPath();
      c.moveTo(x + dx + 12, y - h);
      c.quadraticCurveTo(x + dx + 12 + Math.cos(a) * 26, y - h + Math.sin(a) * 26 - 7, x + dx + 12 + Math.cos(a) * 44, y - h + Math.sin(a) * 22 + 13);
      c.stroke();
    }
  }
}
function roundTree(c: Ctx, x: number, y: number, col: string, s: number) {
  c.fillStyle = "#a88462";
  c.fillRect(x - 6 * s, y - 60 * s, 12 * s, 62 * s);
  c.fillStyle = col;
  c.beginPath();
  for (const [dx, dy, r] of [[-22, -66, 27], [22, -68, 26], [0, -94, 32]]) {
    c.moveTo(x + dx * s + r * s, y + dy * s);
    c.arc(x + dx * s, y + dy * s, r * s, 0, TAU);
  }
  c.fill();
}
function waterfall(c: Ctx, x: number, y: number, t: number) {
  c.fillStyle = "#9db5b8";
  rounded(c, x - 72, y - 150, 144, 160, 34);
  c.fill();
  c.fillStyle = "#8ddcf5";
  c.fillRect(x - 34, y - 150, 68, 152);
  c.fillStyle = "rgba(255,255,255,0.8)";
  for (let i = 0; i < 9; i++) {
    const k = (t * 0.7 + hash(i)) % 1;
    c.fillRect(x - 30 + i * 7, y - 148 + k * 118, 3.4, 26);
  }
  for (let i = 0; i < 5; i++) {
    ellipse(c, x - 38 + i * 19, y - 4 + Math.sin(t * 5 + i) * 3, 15, 10);
    c.fill();
  }
}
function school(c: Ctx, x: number, y: number, dir: 1 | -1, col: string, t: number) {
  c.fillStyle = col;
  c.globalAlpha = 0.62;
  for (let i = 0; i < 7; i++) {
    const fx = x + (hash(i) - 0.5) * 170;
    const fy = y + (hash(i + 9) - 0.5) * 84 + Math.sin(t * 2 + i) * 5;
    ellipse(c, fx, fy, 13, 8);
    c.fill();
    c.beginPath();
    c.moveTo(fx - dir * 9, fy);
    c.lineTo(fx - dir * 22, fy - 8);
    c.lineTo(fx - dir * 22, fy + 8);
    c.fill();
  }
  c.globalAlpha = 1;
}
function coral(c: Ctx, x: number, y: number, col: string, s: number) {
  c.strokeStyle = col;
  c.lineCap = c.lineJoin = "round";
  c.lineWidth = 12 * s;
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(x, y - 62 * s);
  c.moveTo(x, y - 18 * s);
  c.quadraticCurveTo(x - 28 * s, y - 22 * s, x - 27 * s, y - 50 * s);
  c.moveTo(x, y - 28 * s);
  c.quadraticCurveTo(x + 28 * s, y - 32 * s, x + 25 * s, y - 64 * s);
  c.stroke();
}
function seaCastle(c: Ctx, x: number, y: number) {
  c.fillStyle = "#7fc3ea";
  for (const [dx, w, h] of [[-52, 26, 84], [-26, 52, 62], [26, 26, 100]]) {
    c.fillRect(x + dx, y - h, w, h + 4);
    if (w < 40) {
      c.beginPath();
      c.moveTo(x + dx - 6, y - h);
      c.lineTo(x + dx + w / 2, y - h - 38);
      c.lineTo(x + dx + w + 6, y - h);
      c.fill();
    }
  }
  c.fillStyle = "#ffe9a8";
  for (const [dx, dy] of [[-39, -56], [39, -72], [0, -40]]) {
    heart(c, x + dx, y + dy, 7);
    c.fill();
  }
}

function cloud(c: Ctx, x: number, y: number, s: number, col: string, face: boolean) {
  c.fillStyle = col;
  c.beginPath();
  for (const [dx, dy, r] of [[-52, 6, 30], [-18, -14, 42], [28, -6, 36], [60, 9, 25]]) {
    c.moveTo(x + dx * s + r * s, y + dy * s);
    c.arc(x + dx * s, y + dy * s, r * s, 0, TAU);
  }
  c.roundRect(x - 78 * s, y + 4 * s, 160 * s, 31 * s, 15 * s);
  c.fill("nonzero");
  if (!face) return;
  c.strokeStyle = "rgba(110,120,170,0.6)";
  c.lineWidth = 3 * s;
  c.lineCap = "round";
  for (const k of [-14, 14]) {
    c.beginPath();
    c.arc(x + k * s, y + 2 * s, 5 * s, Math.PI * 1.1, Math.PI * 1.9);
    c.stroke();
  }
  c.beginPath();
  c.arc(x, y + 7 * s, 6 * s, 0.2, Math.PI - 0.2);
  c.stroke();
}
function bush(c: Ctx, x: number, y: number, col: string, s: number) {
  c.fillStyle = col;
  c.beginPath();
  for (const [dx, dy, r] of [[-24, -14, 24], [4, -30, 30], [30, -12, 22]]) {
    c.moveTo(x + dx * s + r * s, y + dy * s);
    c.arc(x + dx * s, y + dy * s, r * s, 0, TAU);
  }
  c.fill();
}
function barn(c: Ctx, x: number, y: number) {
  c.save();
  c.translate(x, y);
  c.fillStyle = "#e8756b";
  c.fillRect(-46, -62, 92, 64);
  c.beginPath();
  c.moveTo(-56, -58);
  c.lineTo(-34, -92);
  c.lineTo(0, -106);
  c.lineTo(34, -92);
  c.lineTo(56, -58);
  c.closePath();
  c.fillStyle = "#c95a55";
  c.fill();
  c.fillStyle = "#fff4ea";
  c.fillRect(-19, -40, 38, 42);
  c.strokeStyle = "#e8756b";
  c.lineWidth = 4;
  c.strokeRect(-15, -36, 30, 36);
  c.beginPath();
  c.moveTo(-15, -36);
  c.lineTo(15, 0);
  c.moveTo(15, -36);
  c.lineTo(-15, 0);
  c.stroke();
  heart(c, 0, -72, 9);
  c.fillStyle = "#fff4ea";
  c.fill();
  c.restore();
}
function windmill(c: Ctx, x: number, y: number, t: number) {
  c.save();
  c.translate(x, y);
  c.beginPath();
  c.moveTo(-18, 2);
  c.lineTo(-11, -98);
  c.lineTo(11, -98);
  c.lineTo(18, 2);
  c.fillStyle = "#fff6ea";
  c.fill();
  c.beginPath();
  c.arc(0, -98, 14, Math.PI, TAU);
  c.fillStyle = "#ff8fb0";
  c.fill();
  c.translate(0, -98);
  c.rotate(t * 0.7);
  for (let i = 0; i < 4; i++) {
    c.rotate(Math.PI / 2);
    c.fillStyle = RAINBOW[i + 1];
    rounded(c, -8, -62, 16, 52, 7);
    c.fill();
  }
  ellipse(c, 0, 0, 6, 6);
  c.fillStyle = "#fff";
  c.fill();
  c.restore();
}
function hay(c: Ctx, x: number, y: number) {
  ellipse(c, x, y - 24, 30, 28);
  c.fillStyle = "#f2cc68";
  c.fill();
  c.lineWidth = 3;
  c.strokeStyle = "#dcae45";
  for (const r of [8, 16, 23]) {
    ellipse(c, x, y - 24, r, r * 0.93);
    c.stroke();
  }
}
function castle(c: Ctx, x: number, y: number) {
  c.fillStyle = "#eec97f";
  for (const [dx, w, h] of [[-46, 28, 56], [-20, 40, 42], [18, 28, 66]]) {
    c.fillRect(x + dx, y - h, w, h + 6);
    for (let i = 0; i < 3; i++) c.fillRect(x + dx + (i * w) / 2.6, y - h - 9, w / 4.4, 10);
  }
  c.strokeStyle = "#b98a48";
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(x + 32, y - 74);
  c.lineTo(x + 32, y - 104);
  c.stroke();
  c.beginPath();
  c.moveTo(x + 32, y - 104);
  c.lineTo(x + 56, y - 95);
  c.lineTo(x + 32, y - 86);
  c.fillStyle = "#ff5f9e";
  c.fill();
}
function umbrella(c: Ctx, x: number, y: number, col: string) {
  c.save();
  c.translate(x, y);
  c.rotate(-0.12);
  c.fillStyle = "#fff";
  c.fillRect(-3, -92, 6, 94);
  for (let i = 0; i < 6; i++) {
    c.beginPath();
    c.moveTo(0, -112);
    c.quadraticCurveTo(-58 + i * 20, -104, -60 + i * 20, -68);
    c.lineTo(-40 + i * 20, -68);
    c.quadraticCurveTo(-38 + i * 20, -104, 0, -112);
    c.fillStyle = i % 2 ? "#fff" : col;
    c.fill();
  }
  c.restore();
}
function bigFlower(c: Ctx, x: number, y: number, col: string, t: number) {
  c.save();
  c.translate(x, y);
  c.rotate(Math.sin(t * 0.8) * 0.05);
  c.fillStyle = "#74b985";
  c.fillRect(-5, -124, 10, 128);
  ellipse(c, 20, -48, 22, 9, -0.5);
  c.fill();
  c.globalAlpha = 0.88;
  for (let i = 0; i < 7; i++) {
    const a = (i * TAU) / 7;
    ellipse(c, Math.cos(a) * 28, -134 + Math.sin(a) * 28, 20, 20);
    c.fillStyle = col;
    c.fill();
  }
  ellipse(c, 0, -134, 17, 17);
  c.fillStyle = "#fff0a0";
  c.fill();
  c.restore();
}
function lantern(c: Ctx, x: number, y: number, col: string, t: number) {
  c.save();
  c.translate(x, y);
  c.fillStyle = "#3b3478";
  c.fillRect(-4, -128, 8, 132);
  c.translate(0, -128);
  c.rotate(Math.sin(t) * 0.1);
  const g = c.createRadialGradient(0, 26, 4, 0, 26, 74);
  g.addColorStop(0, "rgba(255,240,170,0.6)");
  g.addColorStop(1, "rgba(255,240,170,0)");
  c.fillStyle = g;
  c.fillRect(-74, -48, 148, 148);
  ellipse(c, 0, 24, 22, 26);
  c.fillStyle = col;
  c.fill();
  ellipse(c, 0, 24, 10, 25);
  c.fillStyle = "rgba(255,255,255,0.4)";
  c.fill();
  c.restore();
}

/** Ground, hills and platforms for the visible columns. Drawn in world space. */
export function drawGround(c: Ctx, rows: string[], theme: ThemeId, c0: number, c1: number, t: number, helpers?: Set<number>) {
  const s = STYLES[theme];
  const W = rows[0].length;
  c0 = Math.max(0, c0);
  c1 = Math.min(W - 1, c1);
  // Off either end of the level the ground carries on.
  const at = (col: number, row: number) => cell(rows, Math.max(0, Math.min(W - 1, col)), row);
  const solid = (col: number, row: number) => row >= LEVEL_H ? at(col, LEVEL_H - 1) === "#" : at(col, row) === "#";
  c.lineJoin = c.lineCap = "round";

  if (theme === "clouds") {
    for (const pass of [0, 1]) {
      for (let col = c0 - 1; col <= c1 + 1; col++)
        for (let row = 0; row < LEVEL_H; row++) {
          if (col < 0 || col >= W || !solid(col, row)) continue;
          const x = col * TILE;
          const y = row * TILE;
          const o = pass ? 0 : 3.5;
          c.fillStyle = pass ? s.body : s.edge;
          c.beginPath();
          c.rect(x - 1.5, y - o * 0.8, TILE + 3, TILE + 2 + o * 0.8);
          if (!solid(col - 1, row)) c.arc(x + 4, y + 34, 31 + o, 0, TAU);
          if (!solid(col + 1, row)) {
            c.moveTo(x + 91 + o, y + 34);
            c.arc(x + 60, y + 34, 31 + o, 0, TAU);
          }
          if (!solid(col, row + 1)) {
            const r = 27 + hash(col * 3.1 + row) * 12;
            c.moveTo(x + 32 + r + o, y + 58);
            c.arc(x + 32, y + 58, r + o, 0, TAU);
          }
          c.fill();
          if (pass && !solid(col, row + 1)) {
            ellipse(c, x + 32, y + 64, 23, 13);
            c.fillStyle = s.bodyDark;
            c.fill();
          }
        }
    }
    for (let col = c0; col <= c1; col++)
      for (let row = 0; row < LEVEL_H; row++)
        if (solid(col, row) && !solid(col, row - 1)) {
          ["#ffa3b1", "#ffc994", "#ffe98f", "#a5e6a9", "#9ad7ff", "#ceb6ff"].forEach((k, i) => {
            c.fillStyle = k;
            c.fillRect(col * TILE, row * TILE + 5 + i * 2.6, TILE, 2.6);
          });
        }
  } else {
    c.beginPath();
    for (let col = c0; col <= c1; col++)
      for (let row = 0; row < LEVEL_H; row++) {
        const ch = at(col, row);
        const x = col * TILE;
        const y = row * TILE;
        if (ch === "#") c.rect(x - 0.5, y - 0.5, TILE + 1, row === LEVEL_H - 1 ? TILE + 400 : TILE + 1);
        else if (isSlope(ch)) {
          const [l, r] = slopeEnds(ch);
          c.moveTo(x - 0.5, y + TILE + 0.5);
          c.lineTo(x - 0.5, y + l);
          c.lineTo(x + TILE + 0.5, y + r);
          c.lineTo(x + TILE + 0.5, y + TILE + 0.5);
          c.closePath();
        }
      }
    c.fillStyle = s.body;
    c.fill();
    for (let col = c0; col <= c1; col++)
      for (let row = 0; row < LEVEL_H; row++) {
        if (!solid(col, row)) continue;
        const x = col * TILE;
        const y = row * TILE;
        const n = col * 7.3 + row * 3.7;
        if (hash(n) > 0.45) {
          ellipse(c, x + hash(n + 1) * 48 + 8, y + hash(n + 2) * 34 + 24, 4 + hash(n + 3) * 6, 3 + hash(n + 4) * 4);
          c.fillStyle = hash(n + 5) > 0.5 ? s.dot : s.bodyDark;
          c.fill();
        }
        c.strokeStyle = s.edge;
        c.lineWidth = 4;
        for (const [k, ex] of [[-1, x], [1, x + TILE]] as const) {
          if (solid(col + k, row) || isSlope(at(col + k, row))) continue;
          c.fillStyle = "rgba(60,20,50,0.12)";
          c.fillRect(k < 0 ? ex : ex - 11, y, 11, TILE);
          c.beginPath();
          c.moveTo(ex, y);
          c.lineTo(ex, y + TILE + (row === LEVEL_H - 1 ? 400 : 0));
          c.stroke();
        }
        if (row < LEVEL_H - 1 && !solid(col, row + 1)) {
          c.beginPath();
          c.moveTo(x, y + TILE);
          c.lineTo(x + TILE, y + TILE);
          c.stroke();
        }
      }
    // Soft, scalloped top
    for (let col = c0; col <= c1; col++)
      for (let row = 0; row < LEVEL_H; row++) {
        const ch = at(col, row);
        const x = col * TILE;
        const y = row * TILE;
        const slope = isSlope(ch);
        if (!slope && !(ch === "#" && !solid(col, row - 1) && !isSlope(at(col, row - 1)))) continue;
        const [l, r] = slope ? slopeEnds(ch) : [0, 0];
        c.beginPath();
        c.moveTo(x - 0.5, y + l);
        c.lineTo(x + TILE + 0.5, y + r);
        for (let i = 0; i < 4; i++) {
          const a = 1 - i / 4;
          const b = 1 - (i + 1) / 4;
          const m = (a + b) / 2;
          c.lineTo(x + a * TILE + (i ? 0 : 0.5), y + l + (r - l) * a + 13);
          c.quadraticCurveTo(x + m * TILE, y + l + (r - l) * m + 23 + hash(col * 4 + i) * 9, x + b * TILE - (i === 3 ? 0.5 : 0), y + l + (r - l) * b + 13);
        }
        c.closePath();
        c.fillStyle = s.top;
        c.fill();
        c.beginPath();
        c.moveTo(x - 0.5, y + l + 5);
        c.lineTo(x + TILE + 0.5, y + r + 5);
        c.lineWidth = 6;
        c.strokeStyle = s.topLight;
        c.lineCap = "butt";
        c.stroke();
        c.beginPath();
        c.moveTo(x - 0.5, y + l);
        c.lineTo(x + TILE + 0.5, y + r);
        c.lineWidth = 3;
        c.strokeStyle = s.edge;
        c.stroke();
        c.lineCap = "round";
        if (!["beach", "ice", "desert", "sea"].includes(theme) && !slope && hash(col * 9.1) > 0.55) {
          const gx = x + 12 + hash(col) * 36;
          c.beginPath();
          for (const k of [-5, 0, 5]) {
            c.moveTo(gx + k * 0.5, y);
            c.quadraticCurveTo(gx + k * 0.6, y - 7, gx + k * 1.6 + Math.sin(t * 2 + col) * 1.5, y - 12);
          }
          c.lineWidth = 3;
          c.strokeStyle = s.top;
          c.stroke();
        }
      }
  }

  for (let col = c0; col <= c1; col++)
    for (let row = 0; row < LEVEL_H; row++) {
      const ch = at(col, row);
      const x = col * TILE;
      const y = row * TILE;
      if (ch === "=") {
        if (helpers?.has(col)) {
          const b = Math.sin(t * 3 + col) * 2;
          for (const [dx, r] of [[12, 15], [33, 19], [54, 15]]) {
            ellipse(c, x + dx, y + 15 + b * 0.4, r, r * 0.86);
            c.fillStyle = "#fff";
            c.fill();
          }
          c.fillStyle = "#ffe3f3";
          c.fillRect(x, y, TILE + 0.5, 6);
          continue;
        }
        const l = at(col - 1, row) !== "=" || col === 0;
        const r = at(col + 1, row) !== "=" || col === W - 1;
        c.beginPath();
        c.roundRect(x + (l ? 1 : -1), y, TILE + (l ? -1 : 1) + (r ? -1 : 1), 24, [l ? 11 : 0, r ? 11 : 0, r ? 11 : 0, l ? 11 : 0]);
        c.fillStyle = s.platform[0];
        c.fill();
        c.save();
        c.clip();
        c.fillStyle = s.platform[1];
        c.fillRect(x - 1, y + 16, TILE + 2, 10);
        c.fillStyle = "rgba(255,255,255,0.42)";
        c.fillRect(x - 1, y + 3, TILE + 2, 4);
        c.restore();
        c.strokeStyle = INK;
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(l ? x + 11 : x - 1, y);
        c.lineTo(r ? x + 53 : x + 65, y);
        if (r) c.arc(x + 52, y + 12, 12, -Math.PI / 2, Math.PI / 2);
        else c.moveTo(x + 65, y + 24);
        c.lineTo(l ? x + 12 : x - 1, y + 24);
        if (l) c.arc(x + 12, y + 12, 12, Math.PI / 2, Math.PI * 1.5);
        c.stroke();
        heart(c, x + 32, y + 12, 6);
        c.fillStyle = "rgba(255,255,255,0.85)";
        c.fill();
      } else if (ch === "~") {
        const b = Math.sin(t * 3 + col * 1.3) * 2.5;
        c.beginPath();
        for (const [dx, dy, r] of [[8, 19, 18], [32, 17, 22], [56, 19, 18]]) {
          c.moveTo(x + dx + r, y + dy + b);
          c.arc(x + dx, y + dy + b, r, 0, TAU);
        }
        c.lineWidth = 5;
        c.strokeStyle = "#8d9bd6";
        c.stroke();
        c.fillStyle = "#fff";
        c.fill();
        c.strokeStyle = "#ff8fc0";
        c.lineWidth = 4;
        c.beginPath();
        for (const k of [16, 32, 48]) {
          c.moveTo(x + k - 6, y + 16 + b);
          c.lineTo(x + k, y + 9 + b);
          c.lineTo(x + k + 6, y + 16 + b);
        }
        c.stroke();
      }
    }
}

const slopeEnds = (ch: string): [number, number] => (ch === "a" ? [TILE, 32] : ch === "b" ? [32, 0] : ch === "c" ? [0, 32] : [32, TILE]);
