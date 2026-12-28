import type { Worm } from "../rules/world";
import { disc, stamp, type Ctx } from "./pixels";
import { HATS, OWN_HATS, TOOLS, WORMS } from "./sprites";

export function drawWorm(c: Ctx, w: Worm, t: number, lift: number, cheer: boolean) {
  const { line, skin, band, shine } = WORMS[w.slot % 4];
  const busy = w.digging > 0;
  const loose = !w.grounded && !busy && !w.grip && w.mode !== "ride";
  const stretch = loose ? Math.max(-1, Math.min(1, w.vy / 260)) : 0;
  const wave = (i: number) => {
    if (busy) return Math.sin(t * 26 - i * 1.4) * 1.3;
    return w.grounded && Math.abs(w.vx) > 20 ? Math.max(0, Math.sin(t * 15 + i * 1.1)) * -2.2 : 0;
  };
  const parts = w.body.map((s, i) => {
    const across = w.digY !== 0 && busy;
    return { x: s.x + (across ? wave(i) : 0), y: s.y + (across ? 0 : wave(i)) + lift * (1 - i / 6), r: [5, 5, 5, 4, 3][i] };
  });
  const still = w.grounded && Math.abs(w.vx) < 5;
  const bob = cheer && w.grounded ? -Math.abs(Math.sin(t * 9 + w.slot)) * 5 : still ? Math.sin(t * 3 + w.slot) * 0.5 : 0;
  const hx = w.x + (busy ? w.digX * Math.sin(t * 34) : 0);
  const hy = w.y - 1 + lift + bob + (busy ? w.digY * Math.sin(t * 34) : 0) - stretch - (w.coil ? 5 : 0);

  if (w.rope) {
    const n = Math.round(w.rope.long / 2);
    for (let i = 0; i <= n; i++) {
      c.fillStyle = i % 3 ? "#e3b36b" : "#b57f3f";
      c.fillRect(Math.round(w.rope.x + ((w.x - w.rope.x) * i) / n), Math.round(w.rope.y + ((w.y - w.rope.y) * i) / n), 2, 2);
    }
  }
  if (w.tool === "rocket") {
    const s = parts[1];
    const back = -w.facing;
    if (w.flying || w.dash > 0) {
      for (let i = 0; i < 3; i++) disc(c, s.x + back * 5 - w.dashX * (w.dash ? 6 + i * 4 : 0), s.y + (w.dash ? 0 : 4 + i * 3), 3.4 - i + Math.sin(t * 50 + i), ["#fff3b0", "#ffb03b", "#ff5a5a"][i]);
    }
    stamp(c, TOOLS.rocket.rows.slice(0, 8), TOOLS.rocket.ink, s.x + back * 4 - 4, s.y - 9, w.facing < 0);
  }

  for (const p of parts) disc(c, p.x, p.y, p.r + 1, line);
  disc(c, hx, hy, 7.6, line);
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i];
    disc(c, p.x, p.y, p.r, i % 2 ? skin : band);
    c.fillStyle = shine;
    c.fillRect(Math.round(p.x) - 1, Math.round(p.y) - p.r + 1, 2, 1);
  }
  disc(c, hx, hy, 6.6, skin);
  c.fillStyle = shine;
  c.fillRect(Math.round(hx) - 4, Math.round(hy) - 1, 1, 3);

  // Eyes look where the worm is going.
  const f = w.facing;
  const lookX = busy ? w.digX : w.grip ? 0 : f;
  const lookY = busy ? w.digY : w.grip && w.before.y ? w.before.y : stretch > 0.4 ? 1 : stretch < -0.3 ? -1 : 0;
  const ex = Math.round(hx + (busy && w.digY ? 0 : f * 2));
  const ey = Math.round(hy);
  const happy = cheer || (t + w.slot * 1.3) % 3.7 < 0.12;
  for (const side of [-1, 1]) {
    const x = ex + side * 3 - 1;
    if (happy) {
      c.fillStyle = line;
      c.fillRect(x - 1, ey, 1, 1);
      c.fillRect(x, ey - 1, 1, 1);
      c.fillRect(x + 1, ey, 1, 1);
      continue;
    }
    const px = x + (lookX > 0 ? 1 : lookX < 0 ? -1 : 0);
    c.fillStyle = "#fff";
    c.fillRect(x - 1, ey - 2, 4, 5);
    c.fillStyle = "#2c1836";
    c.fillRect(px, ey - 1 + lookY, 2, 3);
    c.fillStyle = "#fff";
    c.fillRect(px, ey - 1 + lookY, 1, 1);
  }
  c.fillStyle = line;
  c.fillRect(ex - 1, ey + 4, 3, loose || cheer ? 2 : 1);
  c.fillStyle = "#ff5a7f88";
  c.fillRect(ex - 5, ey + 3, 2, 1);
  c.fillRect(ex + 5, ey + 3, 2, 1);

  const hat = HATS[w.hat] ?? HATS[OWN_HATS[w.slot % 4]];
  const hatY = hy - 5 - hat.rows.length - Math.max(0, stretch) * 3;
  stamp(c, hat.rows, hat.ink, hx - 5, hatY, f < 0);
  if (w.lamp) {
    disc(c, hx + f * 5, hy - 6, 2.4, "#3a1b33");
    disc(c, hx + f * 5, hy - 6, 1.5, "#fffbe0");
  }
  if (w.snorkel) {
    // A mask over the eyes, and a pipe behind.
    c.fillStyle = "#ff7a3d";
    c.fillRect(ex - 5, ey - 3, 11, 1);
    c.fillRect(ex - 5, ey + 3, 11, 1);
    c.fillRect(Math.round(hx) - f * 7, Math.round(hy) - 12, 2, 13);
    c.fillStyle = "rgba(159,232,255,.35)";
    c.fillRect(ex - 5, ey - 2, 11, 5);
  }
  if (w.tool === "axe") {
    const hit = w.swing > 0.1;
    const { rows, ink } = TOOLS.axe;
    stamp(c, rows, ink, hx + f * (hit ? 11 : 6) - 5, hy - (hit ? 3 : 9), f > 0);
  }
  if (w.tool === "rope" && !w.rope) stamp(c, TOOLS.rope.rows.slice(0, 7), TOOLS.rope.ink, parts[2].x - 5, parts[2].y - 6);
}

/** A small friend who needs rescuing. */
export function drawBaby(c: Ctx, x: number, y: number, t: number, n: number, facing: number, happy: boolean) {
  const colours = [["#8a6414", "#ffe06b", "#fff6c4"], ["#5b2a72", "#d7a3ff", "#f0dcff"], ["#17615c", "#7eeadb", "#d3fff7"]][n % 3];
  const hop = happy ? Math.abs(Math.sin(t * 8 + n)) * 4 : 0;
  const body = [[-9, 2.6, 2], [-5, 3, 1], [0, 4.4, -1]].map(([dx, r, dy], i) => [x + dx * facing, y + dy - hop + (i < 2 ? Math.sin(t * 6 + i) * 0.6 : 0), r]);
  for (const [bx, by, r] of body) disc(c, bx, by, r + 1, colours[0]);
  for (const [bx, by, r] of body) disc(c, bx, by, r, colours[1]);
  const hx = Math.round(x);
  const hy = Math.round(y - 1 - hop);
  c.fillStyle = colours[2];
  c.fillRect(hx - 2 * facing, hy - 3, 2, 1);
  c.fillStyle = "#2c1836";
  c.fillRect(hx + facing * 2, hy - 1, 1, 2);
  c.fillRect(hx - facing, hy - 1, 1, 2);
  c.fillRect(hx, hy + 2, facing > 0 ? 2 : 1, 1);
}
