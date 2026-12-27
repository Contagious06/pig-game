import type { ThemeId } from "./level";
import { INK, RAINBOW, ellipse, heart, paint, rounded, star, type Ctx } from "./sprites";
import type { FriendType, VehicleType } from "./world";

const TAU = Math.PI * 2;

/** A smiling face: eyes `gap` either side of (x, y), closed in a grin when happy. */
function face(c: Ctx, x: number, y: number, gap: number, happy: boolean, t: number, size = 1) {
  for (const k of [-1, 1]) {
    c.beginPath();
    if (happy || t % 4.1 < 0.13) c.arc(x + k * gap, y + 1, 3.8 * size, Math.PI * 1.05, Math.PI * 1.95);
    if (happy || t % 4.1 < 0.13) {
      c.lineWidth = 2.6;
      c.strokeStyle = "#3a1c33";
      c.stroke();
    } else {
      ellipse(c, x + k * gap, y, 3 * size, 4 * size);
      c.fillStyle = "#3a1c33";
      c.fill();
      ellipse(c, x + k * gap - 1, y - 1.5, 1.1 * size, 1.3 * size);
      c.fillStyle = "#fff";
      c.fill();
    }
    ellipse(c, x + k * (gap + 5 * size), y + 7 * size, 3.8 * size, 2.6 * size);
    c.fillStyle = "rgba(255,95,130,0.42)";
    c.fill();
  }
}
function line(c: Ctx, width: number, col: string, path: () => void) {
  c.beginPath();
  path();
  c.lineWidth = width + 5;
  c.strokeStyle = INK;
  c.stroke();
  c.lineWidth = width;
  c.strokeStyle = col;
  c.stroke();
}
function smile(c: Ctx, x: number, y: number, r: number) {
  c.beginPath();
  c.arc(x, y, r, 0.2, Math.PI - 0.2);
  c.lineWidth = 2.4;
  c.strokeStyle = INK;
  c.stroke();
}

function penguin(c: Ctx, t: number, happy: boolean) {
  for (const k of [-8, 8]) {
    ellipse(c, k, -3, 9, 4.5);
    paint(c, "#ffb13b", 2.4);
  }
  const flap = happy ? 1.5 + Math.sin(t * 18) * 0.5 : 0.25 + Math.sin(t * 2) * 0.08;
  for (const k of [-1, 1]) {
    c.save();
    c.translate(k * 19, -36);
    c.rotate(-k * flap);
    ellipse(c, 0, 11, 6, 14);
    paint(c, "#3d4f7d", 2.6);
    c.restore();
  }
  ellipse(c, 0, -31, 23, 29);
  paint(c, "#4a5f94");
  ellipse(c, 0, -23, 16, 19);
  c.fillStyle = "#fff";
  c.fill();
  for (const k of [-7, 7]) {
    ellipse(c, k, -42, 9, 9.5);
    c.fill();
  }
  face(c, 0, -43, 7, happy, t);
  c.beginPath();
  c.moveTo(-5, -38);
  c.lineTo(5, -38);
  c.lineTo(0, -31);
  c.closePath();
  paint(c, "#ffb13b", 2);
  line(c, 5, "#ff5f9e", () => {
    c.moveTo(-15, -26);
    c.quadraticCurveTo(0, -19, 15, -26);
  });
}

function seal(c: Ctx, t: number, happy: boolean) {
  const wag = Math.sin(t * (happy ? 12 : 2)) * 5;
  c.beginPath();
  c.moveTo(-38, -10);
  c.quadraticCurveTo(-60, -24 + wag, -62, -8 + wag);
  c.quadraticCurveTo(-60, 0, -38, -3);
  c.closePath();
  paint(c, "#8fa3bf");
  c.beginPath();
  c.moveTo(-46, -2);
  c.bezierCurveTo(-46, -26, -8, -22, 0, -48);
  c.bezierCurveTo(6, -74, 44, -72, 42, -46);
  c.bezierCurveTo(42, -20, 34, -2, 14, -2);
  c.closePath();
  paint(c, "#a9bbd4");
  ellipse(c, 14, -18, 13, 14);
  c.fillStyle = "#d9e4f1";
  c.fill();
  c.save();
  c.translate(2, -14);
  c.rotate(happy ? Math.sin(t * 16) * 0.4 - 0.5 : 0.2);
  ellipse(c, -4, 8, 6, 14);
  paint(c, "#8fa3bf", 2.6);
  c.restore();
  face(c, 23, -52, 8, happy, t, 1.1);
  ellipse(c, 24, -42, 9, 6);
  paint(c, "#e6eef8", 2);
  ellipse(c, 24, -45, 3.4, 2.6);
  c.fillStyle = INK;
  c.fill();
  // Balancing a ball
  const up = Math.abs(Math.sin(t * (happy ? 6 : 2.4))) * (happy ? 34 : 9);
  c.save();
  c.translate(24, -83 - up);
  c.rotate(t * 2);
  ellipse(c, 0, 0, 14, 14);
  c.save();
  c.clip();
  RAINBOW.forEach((col, i) => {
    c.beginPath();
    c.moveTo(0, 0);
    c.arc(0, 0, 15, (i * TAU) / 6, ((i + 1) * TAU) / 6 + 0.02);
    c.fillStyle = col;
    c.fill();
  });
  c.restore();
  ellipse(c, 0, 0, 14, 14);
  c.lineWidth = 2.8;
  c.strokeStyle = INK;
  c.stroke();
  c.restore();
}

export function drawDog(c: Ctx, t: number, happy: boolean, run = 0, coat = "#f0c287", ear = "#b9774a") {
  const wag = Math.sin(t * (happy || run ? 22 : 8)) * 0.4;
  c.save();
  c.translate(-24, -30);
  c.rotate(-0.7 + wag);
  c.beginPath();
  c.roundRect(-22, -5, 24, 10, 5);
  paint(c, coat, 2.8);
  c.restore();
  [-17, -7, 10, 19].forEach((x, i) => {
    c.save();
    c.translate(x, -17);
    c.rotate(run ? Math.sin(run + (i % 2) * Math.PI) * 0.7 : 0);
    c.beginPath();
    c.roundRect(-5, -2, 10, 19, 5);
    paint(c, i % 2 ? coat : "#fff6e8", 2.6);
    c.restore();
  });
  ellipse(c, 0, -25, 27, 15);
  paint(c, coat);
  ellipse(c, -8, -29, 10, 7);
  c.fillStyle = ear;
  c.fill();
  const nod = happy ? Math.sin(t * 12) * 2 : 0;
  c.save();
  c.translate(21, -45 + nod);
  ellipse(c, 0, 0, 19, 17);
  paint(c, coat);
  for (const k of [-1, 1]) {
    c.save();
    c.translate(k * 16, -9);
    c.rotate(-k * (0.25 + wag * 0.3));
    ellipse(c, 0, 9, 6.5, 14);
    paint(c, ear, 2.6);
    c.restore();
  }
  face(c, 2, -3, 7, happy, t);
  ellipse(c, 3, 7, 9, 6.5);
  c.fillStyle = "#fff6e8";
  c.fill();
  ellipse(c, 3, 3.5, 4.2, 3);
  c.fillStyle = INK;
  c.fill();
  if (happy || run) {
    c.beginPath();
    c.roundRect(0, 10, 7, 10 + Math.sin(t * 14) * 2, 3.5);
    paint(c, "#ff7e9d", 2);
  } else smile(c, 3, 7, 4);
  c.restore();
  line(c, 4, "#ff4f6d", () => {
    c.moveTo(10, -31);
    c.quadraticCurveTo(20, -24, 30, -30);
  });
  heart(c, 21, -23, 4.5);
  paint(c, "#ffd93b", 1.8);
}

function squirrel(c: Ctx, t: number, happy: boolean) {
  const sw = Math.sin(t * (happy ? 14 : 2.4)) * 3;
  c.beginPath();
  c.moveTo(-8, -4);
  c.bezierCurveTo(-44, 2, -46 + sw, -40, -30 + sw, -62);
  c.bezierCurveTo(-22 + sw, -78, 0 + sw, -66, -8 + sw, -54);
  c.bezierCurveTo(-20, -44, -16, -26, -4, -16);
  c.closePath();
  paint(c, "#e58a45");
  c.beginPath();
  c.moveTo(-14, -9);
  c.bezierCurveTo(-34, -8, -34 + sw, -38, -23 + sw, -56);
  c.lineWidth = 7;
  c.strokeStyle = "#ffc58c";
  c.stroke();
  for (const k of [-5, 8]) {
    ellipse(c, k, -3, 8, 4.5);
    paint(c, "#e58a45", 2.4);
  }
  ellipse(c, 0, -19, 14, 17);
  paint(c, "#e58a45");
  ellipse(c, 3, -17, 8, 12);
  c.fillStyle = "#fff0dc";
  c.fill();
  for (const k of [-1, 1]) {
    c.beginPath();
    c.moveTo(4 + k * 5, -50);
    c.lineTo(4 + k * 13, -64);
    c.lineTo(4 + k * 14, -46);
    c.closePath();
    paint(c, "#e58a45", 2.6);
  }
  ellipse(c, 4, -42, 16, 14);
  paint(c, "#ee9a55");
  face(c, 6, -44, 6, happy, t, 0.9);
  ellipse(c, 7, -38, 2.4, 1.9);
  c.fillStyle = INK;
  c.fill();
  c.fillStyle = "#fff";
  c.fillRect(5, -35, 4.5, 4.5);
  // An acorn, held up high when happy
  const y = happy ? -66 - Math.abs(Math.sin(t * 7)) * 15 : -21;
  ellipse(c, 14, y, 6, 7.5);
  paint(c, "#d99a52", 2.2);
  c.beginPath();
  c.arc(14, y - 3, 7.5, Math.PI, 0);
  c.closePath();
  paint(c, "#8a5a35", 2.2);
}

function meerkat(c: Ctx, t: number, happy: boolean) {
  const turn = Math.sin(t * 0.9) * 4;
  line(c, 5, "#d9a25f", () => {
    c.moveTo(-9, -6);
    c.quadraticCurveTo(-28, -4, -30, -18);
  });
  for (const k of [-6, 6]) {
    ellipse(c, k, -3, 7, 4);
    paint(c, "#d9a25f", 2.4);
  }
  rounded(c, -12, -46, 24, 44, 12);
  paint(c, "#e8b878");
  ellipse(c, 0, -21, 7, 15);
  c.fillStyle = "#fff0d2";
  c.fill();
  for (const k of [-1, 1]) {
    c.save();
    c.translate(k * 11, -34);
    c.rotate(happy ? -k * (2.5 + Math.sin(t * 16) * 0.35) : -k * 0.2);
    c.beginPath();
    c.roundRect(-3.5, 0, 7, 17, 3.5);
    paint(c, "#e8b878", 2.4);
    c.restore();
  }
  c.save();
  c.translate(turn, -54);
  for (const k of [-14, 14]) {
    ellipse(c, k, -4, 5, 5);
    paint(c, "#8a5a35", 2.2);
  }
  ellipse(c, 0, 0, 15, 14);
  paint(c, "#e8b878");
  for (const k of [-6.5, 6.5]) {
    ellipse(c, k, -1, 5.5, 6);
    c.fillStyle = "#b57b45";
    c.fill();
  }
  c.fillStyle = "#fff";
  face(c, 0, -1, 6.5, happy, t, 0.9);
  ellipse(c, 0, 6, 2.8, 2.2);
  c.fillStyle = INK;
  c.fill();
  c.restore();
}

const FISH: [string, string][] = [["#ff9f45", "#ffd93b"], ["#ff7eb0", "#ffc2d9"], ["#5fd068", "#c8f27a"], ["#a77bff", "#ffd1f1"]];
function fish(c: Ctx, t: number, happy: boolean, seed: number) {
  const [a, b] = FISH[Math.abs(Math.floor(seed)) % FISH.length];
  const wag = Math.sin(t * (happy ? 18 : 7)) * 0.35;
  if (happy) c.rotate(Math.sin(t * 6) * 0.4);
  c.save();
  c.translate(-20, 0);
  c.rotate(wag);
  c.beginPath();
  c.moveTo(4, 0);
  c.quadraticCurveTo(-10, -20, -24, -17);
  c.quadraticCurveTo(-16, 0, -24, 17);
  c.quadraticCurveTo(-10, 20, 4, 0);
  paint(c, b);
  c.restore();
  c.beginPath();
  c.moveTo(-8, -17);
  c.quadraticCurveTo(2, -34, 14, -15);
  paint(c, b, 2.8);
  ellipse(c, 0, 0, 27, 20);
  paint(c, a);
  c.save();
  ellipse(c, 0, 0, 25.5, 18.5);
  c.clip();
  c.fillStyle = b;
  c.fillRect(-14, -20, 8, 40);
  c.fillRect(0, -20, 6, 40);
  c.restore();
  ellipse(c, 13, -4, 6.5, 7.5);
  paint(c, "#fff", 2);
  ellipse(c, 15, -3.5, 3.4, 4.4);
  c.fillStyle = "#3a1c33";
  c.fill();
  smile(c, 17, 6, 5);
}

function mermaid(c: Ctx, t: number, happy: boolean) {
  const sway = Math.sin(t * 2.4) * 5;
  // Long rainbow-streaked hair behind
  c.beginPath();
  c.moveTo(-17, -78);
  c.bezierCurveTo(-46, -74, -26 + sway, -44, -40 + sway, -22);
  c.bezierCurveTo(-20, -26, -10, -36, -2, -48);
  c.closePath();
  paint(c, "#ff6fae");
  // Tail
  c.save();
  c.translate(sway * 0.7, 0);
  c.beginPath();
  c.moveTo(6, -6);
  c.quadraticCurveTo(-10, 8, -22, 2);
  c.quadraticCurveTo(-16, -12, 2, -14);
  c.moveTo(6, -6);
  c.quadraticCurveTo(18, 12, 32, 4);
  c.quadraticCurveTo(24, -12, 8, -14);
  paint(c, "#8fe8dc", 2.8);
  c.restore();
  c.beginPath();
  c.moveTo(-14, -42);
  c.quadraticCurveTo(-20, -16, 2 + sway * 0.7, -6);
  c.quadraticCurveTo(22, -18, 14, -42);
  c.closePath();
  paint(c, "#41c7b4");
  c.lineWidth = 2;
  c.strokeStyle = "#a8f3e6";
  for (const [x, y] of [[-6, -34], [5, -34], [-1, -26], [8, -24], [2, -17]]) {
    c.beginPath();
    c.arc(x, y, 4.5, 0.2, Math.PI - 0.2);
    c.stroke();
  }
  // Top and arms
  rounded(c, -13, -57, 26, 18, 8);
  paint(c, "#a77bff", 2.8);
  star(c, 0, -47, 5, 0);
  c.fillStyle = "#ffd93b";
  c.fill();
  for (const k of [-1, 1]) {
    c.save();
    c.translate(k * 12, -53);
    c.rotate(k > 0 ? -(happy ? 2.3 + Math.sin(t * 14) * 0.4 : 1.9 + Math.sin(t * 3) * 0.35) : happy ? 2.2 : 0.35);
    c.beginPath();
    c.roundRect(-3.5, -2, 7, 19, 4);
    paint(c, "#e5a77e", 2.4);
    c.restore();
  }
  ellipse(c, 0, -75, 19, 18);
  paint(c, "#eeb48b");
  c.beginPath();
  c.arc(0, -78, 20, Math.PI * 0.96, Math.PI * 2.04);
  c.quadraticCurveTo(8, -86, 0, -90);
  c.quadraticCurveTo(-8, -82, -20, -75);
  c.closePath();
  paint(c, "#ff6fae", 2.8);
  c.beginPath();
  c.moveTo(-11, -95);
  c.lineTo(-7, -108);
  c.lineTo(0, -98);
  c.lineTo(7, -108);
  c.lineTo(11, -95);
  c.closePath();
  paint(c, "#ffd93b", 2.4);
  face(c, 0, -73, 7, happy, t);
  smile(c, 0, -68, 5);
}

function turtle(c: Ctx, t: number, happy: boolean) {
  const paddle = Math.sin(t * (happy ? 12 : 3)) * 0.35;
  for (const x of [-20, 16]) {
    c.save();
    c.translate(x, -10);
    c.rotate(0.5 + paddle);
    ellipse(c, 0, 6, 6.5, 12);
    paint(c, "#8fd98a", 2.6);
    c.restore();
  }
  ellipse(c, 34, -23 + paddle * 5, 13, 12);
  paint(c, "#8fd98a");
  face(c, 37, -26 + paddle * 5, 5, happy, t, 0.8);
  smile(c, 38, -21 + paddle * 5, 4);
  c.beginPath();
  c.moveTo(-32, -10);
  c.bezierCurveTo(-32, -50, 28, -50, 28, -10);
  c.quadraticCurveTo(-2, -2, -32, -10);
  c.closePath();
  paint(c, "#3fae7a");
  for (const [x, y, r] of [[-15, -21, 7], [0, -30, 8], [14, -20, 7]]) {
    star(c, x, y, r, 0, 6, 0.86);
    c.fillStyle = "#ffd36b";
    c.fill();
  }
}

function jelly(c: Ctx, t: number, happy: boolean) {
  const puff = Math.sin(t * 2.6) * 0.09;
  for (let i = 0; i < 5; i++) {
    line(c, 4, i % 2 ? "#ffd1f1" : "#c9a5ff", () => {
      const x = -18 + i * 9;
      c.moveTo(x, 0);
      c.bezierCurveTo(x + Math.sin(t * 3 + i) * 9, 12, x - Math.sin(t * 3 + i) * 9, 24, x + Math.sin(t * 2.6 + i) * 6, 36);
    });
  }
  c.save();
  c.scale(1 + puff, 1 - puff);
  c.beginPath();
  c.moveTo(-28, 4);
  c.bezierCurveTo(-34, -42, 34, -42, 28, 4);
  for (let i = 0; i < 4; i++) c.quadraticCurveTo(21 - i * 14, 13, 14 - i * 14, 4);
  c.closePath();
  paint(c, happy ? "#ffb0e0" : "#d9a8ff");
  ellipse(c, -11, -19, 8, 5, -0.5);
  c.fillStyle = "rgba(255,255,255,0.65)";
  c.fill();
  face(c, 0, -8, 8, happy, t);
  smile(c, 0, -5, 4.5);
  c.restore();
}

/** An animal to greet. It turns happy for good once a pig has said hello. */
export function drawFriend(c: Ctx, type: FriendType, x: number, y: number, t: number, met: boolean, clock: number) {
  const floats = "ijl".includes(type);
  const hop = !met ? 0 : floats ? 0 : Math.abs(Math.sin(t * 7)) * 11 * Math.max(0.25, 1 - t / 5);
  c.save();
  c.translate(x, y - hop);
  if (floats) c.translate(Math.sin(clock * 0.9 + x) * 13, Math.sin(clock * 1.7 + x) * 8 - (type === "j" ? 6 : 32));
  c.lineJoin = c.lineCap = "round";
  const n = clock + x * 0.013;
  if (type === "p") penguin(c, n, met);
  else if (type === "e") seal(c, n, met);
  else if (type === "g") drawDog(c, n, met);
  else if (type === "q") squirrel(c, n, met);
  else if (type === "z") meerkat(c, n, met);
  else if (type === "i") fish(c, n, met, x / 64);
  else if (type === "j") mermaid(c, n, met);
  else if (type === "k") turtle(c, n, met);
  else jelly(c, n, met);
  c.restore();
}

/** Lost babies and their mummies. Returns false where the usual ducks belong. */
export function drawFamily(c: Ctx, theme: ThemeId, x: number, y: number, t: number, mum: boolean, facing: 1 | -1, happy: boolean): boolean {
  const draw = { ice: penguin, woods: drawDog, desert: meerkat, sea: turtle }[theme as "ice"];
  if (!draw) return false;
  const s = mum ? 1.35 : 0.62;
  c.save();
  c.translate(x, y - Math.abs(Math.sin(t * (happy ? 8 : 5))) * (happy ? 8 : 2));
  c.scale(s * facing, s);
  c.lineJoin = c.lineCap = "round";
  draw(c, t, happy);
  c.restore();
  return true;
}

/** Grumpy friends for the newer worlds. `face` draws the shared grumpy or happy face. */
export function drawGrumpyBody(c: Ctx, theme: ThemeId, t: number, cheered: boolean, mood: (x: number, y: number, gap: number) => void): boolean {
  if (theme === "ice") {
    for (const k of [-1, 1]) {
      ellipse(c, k * 14, -5, 11, 7);
      paint(c, "#fff");
      ellipse(c, k * 17, -64, 8, 8);
      paint(c, "#fff");
      c.save();
      c.translate(k * 25, -32);
      c.rotate(cheered ? -k * (2.2 + Math.sin(t * 14) * 0.4) : -k * 0.15);
      ellipse(c, 0, 9, 8, 15);
      paint(c, "#f0f6ff", 2.8);
      c.restore();
    }
    ellipse(c, 0, -24, 28, 24);
    paint(c, "#fff");
    ellipse(c, 0, -49, 25, 20);
    paint(c, "#fff");
    mood(0, -53, 10);
    ellipse(c, 0, -46, 5, 3.6);
    c.fillStyle = INK;
    c.fill();
    line(c, 6, "#4db5ff", () => {
      c.moveTo(-17, -32);
      c.quadraticCurveTo(0, -24, 17, -32);
    });
    return true;
  }
  if (theme === "desert") {
    for (const k of [-1, 1])
      line(c, 14, "#5cbf6a", () => {
        c.moveTo(k * 16, -30);
        c.lineTo(k * 34, -30);
        c.lineTo(k * 34, cheered ? -58 + Math.sin(t * 14) * 5 : k > 0 ? -52 : -14);
      });
    rounded(c, -21, -74, 42, 75, 20);
    paint(c, "#6cd07a");
    c.lineWidth = 2.4;
    c.strokeStyle = "#46a356";
    for (const [x, y] of [[-13, -20], [12, -16], [-4, -10], [14, -62], [-13, -64]]) {
      c.beginPath();
      c.moveTo(x - 3, y - 3);
      c.lineTo(x, y);
      c.lineTo(x + 3, y - 3);
      c.stroke();
    }
    mood(0, -48, 9);
    for (let i = 0; i < 5; i++) {
      ellipse(c, Math.cos((i * TAU) / 5) * 7, -77 + Math.sin((i * TAU) / 5) * 7, 6, 6);
      c.fillStyle = cheered ? "#ff7eb0" : "#e79ab9";
      c.fill();
    }
    ellipse(c, 0, -77, 4.5, 4.5);
    c.fillStyle = "#ffd93b";
    c.fill();
    return true;
  }
  if (theme === "sea") {
    for (let i = 0; i < 6; i++) {
      const x = -25 + i * 10;
      line(c, 8, "#b06be0", () => {
        c.moveTo(x * 0.7, -20);
        c.quadraticCurveTo(x * 1.2, -8, x * 1.45 + Math.sin(t * (cheered ? 10 : 3) + i) * 5, -3 - (cheered ? Math.abs(Math.sin(t * 9 + i)) * 12 : 0));
      });
    }
    c.beginPath();
    c.moveTo(-26, -18);
    c.bezierCurveTo(-40, -76, 40, -76, 26, -18);
    c.quadraticCurveTo(0, -10, -26, -18);
    c.closePath();
    paint(c, "#c583f0");
    mood(0, -42, 10);
    return true;
  }
  return false;
}

/** The newer rides. Drawn facing right with the feet at (0, 0). */
export function drawRide(c: Ctx, type: VehicleType, t: number, wheel: number, vx: number, airborne: boolean, seat: (x: number, y: number, gap: number) => void): boolean {
  const run = !airborne && Math.abs(vx) > 40 ? wheel * 0.8 : 0;
  if (type === "S") {
    const flick = Math.sin(t * (2 + Math.abs(vx) / 60)) * 0.3;
    c.save();
    c.translate(-52, -30);
    c.rotate(flick);
    c.beginPath();
    c.moveTo(10, -9);
    c.quadraticCurveTo(-14, -12, -30, -28);
    c.quadraticCurveTo(-42, -10, -24, 0);
    c.quadraticCurveTo(-40, 12, -26, 26);
    c.quadraticCurveTo(-12, 12, 10, 7);
    c.closePath();
    paint(c, "#4da5e6", 3.2);
    c.restore();
    c.beginPath();
    c.moveTo(-18, -50);
    c.quadraticCurveTo(-36, -78, -40, -76);
    c.quadraticCurveTo(-38, -54, -38, -44);
    c.closePath();
    paint(c, "#4da5e6", 3);
    seat(-2, -46, 28);
    c.beginPath();
    c.moveTo(-60, -30);
    c.bezierCurveTo(-36, -62, 26, -64, 50, -42);
    c.quadraticCurveTo(56, -36, 76, -33);
    c.quadraticCurveTo(82, -27, 74, -23);
    c.quadraticCurveTo(58, -20, 48, -16);
    c.bezierCurveTo(24, -2, -30, -4, -60, -30);
    c.closePath();
    paint(c, "#5cb8f5", 3.4);
    c.save();
    c.clip();
    ellipse(c, 14, -6, 56, 16, -0.12);
    c.fillStyle = "#e3f5ff";
    c.fill();
    c.restore();
    c.save();
    c.translate(12, -16);
    c.rotate(0.5 + flick);
    ellipse(c, -4, 9, 8, 17);
    paint(c, "#4da5e6", 2.8);
    c.restore();
    ellipse(c, 44, -36, 3.8, 5);
    c.fillStyle = "#3a1c33";
    c.fill();
    ellipse(c, 43, -38, 1.4, 1.6);
    c.fillStyle = "#fff";
    c.fill();
    ellipse(c, 37, -27, 5, 3.4);
    c.fillStyle = "rgba(255,95,150,0.45)";
    c.fill();
    smile(c, 57, -29, 7);
    return true;
  }
  if (type === "V") {
    // Two penguins pushing from behind
    for (const k of [0, 1]) {
      c.save();
      c.translate(-78 - k * 20, run ? -Math.abs(Math.sin(run + k)) * 6 : 0);
      c.scale(0.72, 0.72);
      c.rotate(run ? 0.22 : 0);
      penguin(c, t + k, Math.abs(vx) > 60);
      c.restore();
    }
    seat(4, -20, 30);
    c.beginPath();
    c.moveTo(-56, -30);
    c.lineTo(34, -26);
    c.quadraticCurveTo(66, -28, 58, -52);
    c.quadraticCurveTo(76, -40, 66, -20);
    c.quadraticCurveTo(58, -10, 40, -10);
    c.lineTo(-54, -10);
    c.closePath();
    paint(c, "#ff5f7e", 3.4);
    for (let i = 0; i < 6; i++) {
      c.fillStyle = RAINBOW[i];
      c.fillRect(-48 + i * 14, -22, 14, 6);
    }
    line(c, 4, "#cfe4ff", () => {
      c.moveTo(-60, -2);
      c.lineTo(48, -2);
      c.quadraticCurveTo(66, -3, 68, -16);
      c.moveTo(-34, -10);
      c.lineTo(-34, -2);
      c.moveTo(26, -10);
      c.lineTo(26, -2);
    });
    return true;
  }
  if (type === "Y") {
    c.save();
    if (run) c.translate(0, -Math.abs(Math.sin(run)) * 5);
    c.scale(1.72, 1.72);
    drawDog(c, t, false, run || (airborne ? 1.2 : 0), "#fff1dc", "#e0a063");
    c.restore();
    seat(-10, -58, 28);
    return true;
  }
  if (type === "Z") {
    const bob = run ? Math.sin(run) * 3 : 0;
    c.translate(0, bob * 0.5);
    line(c, 5, "#c98f4e", () => {
      c.moveTo(-42, -58);
      c.quadraticCurveTo(-58, -50, -54 + Math.sin(t * 5) * 5, -34);
    });
    [-30, -18, 18, 30].forEach((x, i) => {
      c.save();
      c.translate(x, -36);
      c.rotate(run ? Math.sin(run + (i % 2) * Math.PI + (i > 1 ? 0.8 : 0)) * 0.45 : airborne ? (i > 1 ? -0.5 : 0.5) : 0);
      rounded(c, -5.5, -4, 11, 40, 5);
      paint(c, i % 2 ? "#e6b36c" : "#d39d55", 2.8);
      ellipse(c, 2, 34, 9, 5);
      paint(c, "#a8713a", 2.4);
      c.restore();
    });
    line(c, 19, "#e6b36c", () => {
      c.moveTo(34, -52);
      c.quadraticCurveTo(62, -48, 58, -88);
    });
    c.beginPath();
    c.moveTo(-44, -48);
    c.bezierCurveTo(-46, -72, -36, -92, -24, -92);
    c.bezierCurveTo(-14, -92, -12, -72, -2, -72);
    c.bezierCurveTo(8, -72, 10, -88, 20, -86);
    c.bezierCurveTo(34, -84, 44, -66, 42, -48);
    c.bezierCurveTo(30, -28, -32, -28, -44, -48);
    c.closePath();
    paint(c, "#e6b36c", 3.2);
    c.beginPath();
    c.moveTo(-16, -76);
    c.quadraticCurveTo(-2, -66, 13, -77);
    c.lineTo(17, -40);
    c.quadraticCurveTo(0, -32, -20, -40);
    c.closePath();
    paint(c, "#ff5f9e", 2.8);
    [0, 2, 4].forEach((k, i) => {
      c.fillStyle = RAINBOW[k + 1];
      c.fillRect(-15, -61 + i * 7, 29, 4);
    });
    seat(-2, -70, 25);
    c.save();
    c.translate(63, -96 + bob);
    ellipse(c, -9, -12, 4, 8, -0.5);
    paint(c, "#d39d55", 2.4);
    ellipse(c, 2, 0, 20, 13.5, 0.15);
    paint(c, "#e6b36c", 3);
    ellipse(c, 14, 4, 9.5, 8.5);
    paint(c, "#f5d29a", 2.4);
    c.beginPath();
    c.arc(2, -4, 4.6, Math.PI * 1.05, Math.PI * 1.95);
    c.lineWidth = 2.8;
    c.strokeStyle = INK;
    c.stroke();
    smile(c, 14, 5, 5);
    c.restore();
    return true;
  }
  return false;
}

/** A treehouse whose deck is three squares above the ground. */
export function drawTreehouse(c: Ctx, t: number) {
  const leaf = (x: number, y: number, r: number, col: string) => {
    ellipse(c, x, y, r, r * 0.86);
    paint(c, col, 3.2);
  };
  leaf(-104, -330, 62, "#4fae5c");
  leaf(104, -326, 64, "#4fae5c");
  leaf(0, -392, 86, "#5dbb63");
  c.beginPath();
  c.moveTo(-38, 4);
  c.quadraticCurveTo(-22, -60, -26, -196);
  c.lineTo(26, -196);
  c.quadraticCurveTo(22, -60, 42, 4);
  c.closePath();
  paint(c, "#a8714a", 3.4);
  for (const k of [-1, 1])
    line(c, 9, "#8f5d3a", () => {
      c.moveTo(k * 22, -110);
      c.lineTo(k * 96, -184);
    });
  // House
  c.fillStyle = "#f6cf8f";
  c.beginPath();
  c.rect(-82, -296, 164, 104);
  paint(c, "#f6cf8f", 3.4);
  c.strokeStyle = "#dcae68";
  c.lineWidth = 2.4;
  for (let i = 1; i < 5; i++) {
    c.beginPath();
    c.moveTo(-80, -296 + i * 21);
    c.lineTo(80, -296 + i * 21);
    c.stroke();
  }
  c.beginPath();
  c.moveTo(-104, -290);
  c.lineTo(0, -362);
  c.lineTo(104, -290);
  c.closePath();
  paint(c, "#ff7e8f", 3.4);
  heart(c, 0, -315, 13);
  paint(c, "#fff", 2.4);
  c.beginPath();
  c.moveTo(-60, -193);
  c.lineTo(-60, -236);
  c.arc(-40, -236, 20, Math.PI, 0);
  c.lineTo(-20, -193);
  c.closePath();
  paint(c, "#8f5d3a", 3);
  ellipse(c, -27, -214, 2.6, 2.6);
  c.fillStyle = "#ffd93b";
  c.fill();
  ellipse(c, 36, -240, 24, 24);
  paint(c, "#bdeaff", 3);
  c.beginPath();
  c.moveTo(36, -264);
  c.lineTo(36, -216);
  c.moveTo(12, -240);
  c.lineTo(60, -240);
  c.stroke();
  // Rope swing
  const a = Math.sin(t * 1.5) * 0.22;
  c.save();
  c.translate(84, -182);
  c.rotate(a);
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(0, 104);
  c.stroke();
  ellipse(c, 0, 118, 17, 17);
  c.lineWidth = 15;
  c.strokeStyle = INK;
  c.stroke();
  c.lineWidth = 9;
  c.strokeStyle = "#5c4a63";
  c.stroke();
  c.restore();
}
