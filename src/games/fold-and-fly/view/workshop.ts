import { DYE_NAMES, DYES, EXTRAS, PAPERS, partOf, PATTERNS, statsOf, TIPS, TRAILS, WINGS } from "../rules/craft";
import type { Row, Workshop } from "../rules/hands";
import { PLANES } from "../rules/planes";
import { cut, INK, rect, words, type Ctx } from "./paper";
import { drawPlane } from "./plane";

const LABELS: Record<Row, string> = { plane: "Plane", paper: "Paper", wings: "Wings", tips: "Wing tips", extra: "Extra", colour: "Colour", pattern: "Pattern", trail: "Trail" };
const title = (s: string) => s[0].toUpperCase() + s.slice(1);

/** Where a plane is picked and put together, in a space w by h. */
export function drawWorkshop(c: Ctx, s: Workshop, w: number, h: number, colour: string, t: number, keys: { press: string }, waiting: boolean) {
  const small = h < 420;
  const { kit, craft } = s;
  const plane = PLANES[s.plane];
  const value: Record<Row, string> = {
    plane: plane.name, paper: partOf(PAPERS, kit.paper).name, wings: partOf(WINGS, kit.wings).name, tips: partOf(TIPS, kit.tips).name,
    extra: partOf(EXTRAS, kit.extra).name, colour: DYE_NAMES[kit.colour], pattern: title(kit.pattern), trail: TRAILS.find((r) => r.id === kit.trail)!.name,
  };
  // The choices, down the left.
  const x = w * 0.055;
  const wide = w * 0.33;
  const top = h * (small ? 0.17 : 0.2);
  const tall = (h * (small ? 0.8 : 0.66)) / s.rows.length;
  const size = Math.min(tall * (small ? 0.76 : 0.62), 30, wide * 0.085);
  s.rows.forEach((row, i) => {
    const y = top + i * tall;
    const on = i === s.row && !waiting;
    const push = on ? Math.max(0, 0.16 - (s.t - s.slid.at)) * 60 * s.slid.dir : 0;
    if (!small) cut(c, "rgba(45,25,65,.2)", rect(x + 3, y + 4, wide, tall * 0.84, 5), 0);
    cut(c, on ? colour : "#fffaf0", rect(x, y, wide, tall * (small ? 0.92 : 0.84), 5), 0);
    const at = y + tall * (small ? 0.46 : 0.42);
    words(c, LABELS[row], x + wide * 0.04, at, size * 0.82, on ? "#fffaf0" : "#7a6a86", "left", "");
    words(c, value[row], x + wide * 0.66 + push, at, size, on ? "#fffaf0" : INK, "center", "");
    if (on) {
      words(c, "◀", x + wide * 0.37, at, size * 0.8, "#fffaf0", "center", "");
      words(c, "▶", x + wide * 0.95, at, size * 0.8, "#fffaf0", "center", "");
    }
    if (row === "colour") cut(c, DYES[kit.colour], rect(x + wide * 0.42, at - size * 0.38, size * 0.76, size * 0.76, 4), 0);
  });

  // The plane itself, turning slowly.
  const mid = w * (small ? 0.52 : 0.55);
  const big = Math.min(w * 0.115, h * (small ? 0.4 : 0.24));
  const swing = Math.max(0, 0.2 - (s.t - s.slid.at)) * 3 * s.slid.dir;
  drawPlane(c, craft, mid + swing * 40, h * (small ? 0.55 : 0.46), big, { angle: 0.12 + Math.sin(t * 1.7) * 0.05, roll: 0.28 + Math.sin(t * 1.1) * 0.12, spin: -0.4 + Math.sin(t * 0.8) * 0.55 + swing });

  // How it flies, on the right.
  const rx = w * (small ? 0.66 : 0.72);
  const rw = w * (small ? 0.14 : 0.225);
  const stats = statsOf(craft);
  const plain = statsOf({ ...craft, paper: "plain", wings: "normal", tips: "flat", extra: "none" });
  const line = (small ? h * 0.78 : h * 0.4) / stats.length;
  const text = small ? Math.min(20, line * 0.86) : Math.min(24, line * 0.62);
  stats.forEach(([name, v], i) => {
    const y = top + (i + 0.5) * line;
    const [bx, bw, bh] = [rx + rw * 0.38, rw * 0.62, Math.max(6, line * 0.36)];
    words(c, name, rx, y, text, INK, "left", "");
    cut(c, "rgba(51,40,63,.16)", rect(bx, y - bh / 2, bw, bh, bh / 2), 0);
    cut(c, colour, rect(bx, y - bh / 2, bw * v, bh, bh / 2), 0);
    // Shows what the paper and other parts changed.
    const was = plain[i][1];
    if (Math.abs(v - was) > 0.015) words(c, v > was ? "▲" : "▼", bx + bw + text * 0.55, y, text * 0.62, v > was ? "#2f8f4c" : "#c9483b", "center", "");
  });

  // What the row being looked at does.
  const row = s.rows[s.row];
  const part = { paper: partOf(PAPERS, kit.paper), wings: partOf(WINGS, kit.wings), tips: partOf(TIPS, kit.tips), extra: partOf(EXTRAS, kit.extra) }[row as "paper"];
  const note = part ? part.note : plane.special;
  if (small) {
    const nx = w * 0.905;
    const fit = (s: string, most: number) => Math.min(most, (w * 0.155) / (s.length * 0.41));
    words(c, waiting ? "Ready!" : value[row], nx, h * 0.34, 26, colour);
    words(c, note, nx, h * 0.54, fit(note, 19), INK);
    words(c, waiting ? "Waiting for the others" : s.left < 11 ? `${Math.ceil(s.left)} seconds left` : `${keys.press}: go`, nx, h * 0.74, 20, "#5f5169");
  } else {
    const fit = (s: string, most: number, room: number) => Math.min(most, room / (s.length * 0.42));
    words(c, "Get your plane ready", w / 2, h * 0.095, Math.min(50, h * 0.066), INK);
    words(c, plane.name, mid, h * 0.24, Math.min(46, h * 0.06), colour);
    words(c, plane.special, mid, h * 0.685, fit(plane.special, 26, w * 0.3), INK);
    words(c, ["Easy to fly", "Takes some practice", "Tricky to fly"][plane.hard - 1], mid, h * 0.735, 20, "#5f5169");
    if (part) words(c, `${value[row]}: ${note.charAt(0).toLowerCase()}${note.slice(1)}`, rx + rw / 2, h * 0.685, fit(value[row] + note, 24, rw * 1.05), INK);
    words(c, waiting ? "Waiting for the others…" : `${keys.press} to go and throw it`, mid, h * 0.835, Math.min(34, h * 0.045), colour);
  }
}
