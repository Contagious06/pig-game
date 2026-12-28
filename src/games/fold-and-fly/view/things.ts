import { TOP, type Item } from "../rules/course";
import { circ, cut, line, poly, rect, type Ctx, type Point } from "./paper";

type Box = Extract<Item, { kind: "box" }>;
const BOXES: Record<Box["skin"], (c: Ctx, b: Box) => void> = {
  lamp: (c, { x, y, w }) => {
    line(c, "#5b4a52", 0.1, [x + w / 2, y + 1.4], [x + w / 2, TOP + 6]);
    cut(c, "rgba(255,225,130,.28)", poly([x, y], [x + w, y], [x + w + 1.6, y - 4], [x - 1.6, y - 4]), 0);
    cut(c, "#e4574b", poly([x, y + 0.1], [x + w, y + 0.1], [x + w * 0.72, y + 1.5], [x + w * 0.28, y + 1.5]));
    cut(c, "#fff2b3", circ(x + w / 2, y + 0.1, w * 0.26, 0.2), 0);
  },
  frame: (c, { x, y, w, h }) => {
    cut(c, "#a8693f", rect(x, y, w, h));
    cut(c, "#c58350", rect(x + 0.15, y + 0.2, w - 0.3, h), 0);
    cut(c, "#8d5330", rect(x - 0.3, y - 0.1, w + 0.6, 0.45, 0.08), 0.08);
  },
  table: (c, { x, w, h }) => {
    for (const lx of [x + 0.5, x + w - 0.9]) cut(c, "#8a5a3a", rect(lx, 0, 0.4, h - 0.2));
    cut(c, "#f2ead8", poly([x + 0.4, h - 0.2], [x + w - 0.4, h - 0.2], [x + w - 0.8, h - 0.8], [x + w / 2, h - 0.55], [x + 0.8, h - 0.8]), 0.06);
    cut(c, "#b5764a", rect(x, h - 0.3, w, 0.3, 0.08));
  },
  shelf: (c, { x, w, h }) => {
    cut(c, "#8a5a3a", rect(x, 0, w, h, 0.06));
    const books = ["#ef5a4c", "#3d8be0", "#f2b01e", "#43a860", "#b06bc4"];
    for (let y = 0.2, k = 0; y < h - 0.9; y += 1.05) {
      cut(c, "#5f3b26", rect(x + 0.15, y, w - 0.3, 0.9), 0);
      for (let bx = x + 0.2; bx < x + w - 0.5; bx += 0.32, k++) cut(c, books[(k * 3) % 5], rect(bx, y, 0.27, 0.55 + ((k * 7) % 4) * 0.08), 0);
    }
  },
  barbecue: (c, { x, w, h }) => {
    line(c, "#4a4653", 0.12, [x + 0.4, 0], [x + w / 2, 0.7], [x + w - 0.4, 0]);
    cut(c, "#d9483b", (k) => { k.ellipse(x + w / 2, h - 0.2, w / 2, 0.7, 0, Math.PI, 0); k.closePath(); });
    cut(c, "#ffb13b", rect(x + 0.2, h - 0.25, w - 0.4, 0.14), 0);
    for (let i = 0; i < 3; i++) cut(c, "#a8502f", rect(x + 0.35 + i * 0.5, h - 0.12, 0.38, 0.16, 0.07), 0.04);
  },
  clothes: (c, { x, y, w, h }) => {
    for (const px of [x - 0.4, x + w + 0.4]) line(c, "#8a5a3a", 0.2, [px, 0], [px, y + h + 0.3]);
    line(c, "#fffaf0", 0.07, [x - 0.4, y + h], [x + w + 0.4, y + h]);
    const n = Math.floor(w / 1.7);
    for (let i = 0; i < n; i++) {
      const [a, s, b] = [x + 0.15 + (i * w) / n, w / n - 0.3, y + h];
      const colour = ["#ef5a4c", "#fffaf0", "#3d8be0", "#f2b01e"][i % 4];
      if (i % 2) cut(c, colour, rect(a, y, s, h));
      else cut(c, colour, poly([a + s * 0.25, b], [a, b - 0.5], [a + s * 0.1, b - 0.8], [a + s * 0.22, b - 0.6], [a + s * 0.22, y], [a + s * 0.78, y], [a + s * 0.78, b - 0.6], [a + s * 0.9, b - 0.8], [a + s, b - 0.5], [a + s * 0.75, b]));
    }
  },
  tree: (c, { x, w, h }) => {
    cut(c, "#8a5a3a", rect(x + w / 2 - 0.3, 0, 0.6, h * 0.6));
    const r = w / 2;
    for (const [dx, dy, s, k] of [[0, h - r, 1, "#3f8f4c"], [-0.5, h - r * 1.7, 0.8, "#4ea25a"], [0.5, h - r * 1.6, 0.8, "#4ea25a"], [0.1, h - r * 1.05, 0.7, "#63b66c"]] as const) cut(c, k, circ(x + r + dx * r * 0.6, dy, r * s));
    for (let i = 0; i < 4; i++) cut(c, "#ef5a4c", circ(x + 0.7 + i * 0.6, h - r * 1.2 + (i % 2) * 0.8, 0.15), 0.04);
  },
  building: (c, { id, x, w, h }) => {
    cut(c, ["#d98a68", "#c9788a", "#8fa2c9", "#d9b06a"][id % 4], rect(x, -0.4, w, h + 0.4), 0.2);
    for (let wx = x + 0.6; wx < x + w - 0.9; wx += 1.5) for (let wy = h - 1.4; wy > 0; wy -= 1.5) cut(c, (Math.floor(wx) * 7 + Math.floor(wy) + id) % 3 ? "#5d5480" : "#ffe08a", rect(wx, wy, 0.8, 0.9, 0.05), 0.05);
    cut(c, "#f4efe2", rect(x - 0.15, h - 0.3, w + 0.3, 0.3), 0.1);
  },
  chimney: (c, { x, w, h }) => {
    cut(c, "#b8543f", rect(x, 0, w, h));
    for (let y = 0.2, i = 0; y < h - 0.4; y += 0.4, i++) line(c, "#d47c62", 0.05, [x + 0.1 + (i % 2) * 0.3, y], [x + w - 0.3 + (i % 2) * 0.2, y]);
    cut(c, "#7f3829", rect(x - 0.15, h - 0.35, w + 0.3, 0.35), 0.08);
  },
  crates: (c, { x, w, h }) => {
    for (let y = 0, k = 0; y < h - 0.1; y += h / 2) for (let i = 0; i < 2; i++, k++) {
      const [cw, ch] = [w / 2, h / 2];
      const cx = x + i * cw;
      cut(c, ["#d9964f", "#c9814a", "#e0a862"][k % 3], rect(cx, y, cw, ch, 0.05), 0.1);
      line(c, "#9a5f30", 0.12, [cx + 0.2, y + 0.2], [cx + cw - 0.2, y + ch - 0.2]);
      line(c, "#9a5f30", 0.12, [cx + 0.2, y + ch - 0.2], [cx + cw - 0.2, y + 0.2]);
    }
  },
  boat: (c, { id, x, w, h }) => {
    cut(c, "#fffaf0", rect(x + 1.2, h - 0.7, w - 2.6, 0.7, 0.08));
    for (let i = 0; i < 4; i++) cut(c, "#6fb7d6", circ(x + 2 + i * 1.3, h - 0.36, 0.2), 0);
    cut(c, id % 2 ? "#d9483b" : "#2f6fb0", poly([x, h - 0.7], [x + w, h - 0.7], [x + w - 1, -0.4], [x + 0.8, -0.4]));
    line(c, "#fffaf0", 0.12, [x + 0.35, h - 1], [x + w - 0.3, h - 1]);
  },
  awning: (c, { x, y, w, h }) => {
    for (const px of [x + 0.3, x + w - 0.3]) line(c, "#54707d", 0.16, [px, 0], [px, y]);
    const n = 6;
    for (let i = 0; i < n; i++) cut(c, i % 2 ? "#fffaf0" : "#d9574a", poly([x + (i * w) / n, y], [x + ((i + 1) * w) / n, y], [x + ((i + 1) * w) / n, y + h], [x + (i * w) / n, y + h]), i ? 0 : 0.12);
  },
  stall: (c, { id, x, w, h }) => {
    for (const px of [x + 0.4, x + w - 0.6]) cut(c, "#6b4a3a", rect(px, 0, 0.2, h - 0.6));
    cut(c, "#8a5a3a", rect(x + 0.2, 0, w - 0.4, 0.85));
    for (let i = 0; i < 6; i++) cut(c, ["#ffb13b", "#ef5a4c", "#8fd06a"][i % 3], circ(x + 1 + i * 0.95, 0.98, 0.26), 0.05);
    const n = 7;
    for (let i = 0; i < n; i++) cut(c, i % 2 ? "#fff1d6" : ["#e4574b", "#35a08f", "#8f62c9"][id % 3], poly([x + (i * w) / n, h - 0.75], [x + ((i + 0.5) * w) / n, h - 0.95], [x + ((i + 1) * w) / n, h - 0.75], [x + ((i + 1) * w) / n, h], [x + (i * w) / n, h]), i ? 0 : 0.12);
  },
  sign: (c, { x, y, w }) => {
    line(c, "#2a1f4a", 0.1, [x + 0.3, y + 1.4], [x + 0.3, TOP + 6]);
    line(c, "#2a1f4a", 0.1, [x + w - 0.3, y + 1.4], [x + w - 0.3, TOP + 6]);
    cut(c, "#ffd257", rect(x, y, w, 1.5, 0.15));
    cut(c, "#d9483b", poly([x + 0.35, y + 0.95], [x + w - 0.8, y + 0.95], [x + w - 0.8, y + 1.25], [x + w - 0.25, y + 0.75], [x + w - 0.8, y + 0.25], [x + w - 0.8, y + 0.55], [x + 0.35, y + 0.55]), 0);
  },
  rock: (c, { x, w, h }) => {
    cut(c, "#a79fbb", poly([x, -0.3], [x + w * 0.02, h * 0.6], [x + w * 0.2, h], [x + w * 0.8, h], [x + w, h * 0.55], [x + w, -0.3]));
    cut(c, "#c4bdd4", poly([x + w * 0.2, h], [x + w * 0.8, h], [x + w * 0.62, h * 0.6], [x + w * 0.3, h * 0.7]), 0);
    cut(c, "#8d84a6", circ(x + w * 0.35, h * 0.35, w * 0.11, w * 0.07), 0);
    cut(c, "#8d84a6", circ(x + w * 0.7, h * 0.25, w * 0.08, w * 0.05), 0);
  },
  rover: (c, { x, w, h }) => {
    cut(c, "#f4efe2", rect(x + 0.1, 0.6, w - 0.2, h - 0.75, 0.15));
    cut(c, "#3d6fb0", rect(x, h - 0.18, w, 0.18, 0.05), 0.06);
    cut(c, "#ffd257", rect(x + 0.5, 0.85, 1.2, 0.45), 0);
    for (let i = 0; i < 4; i++) { cut(c, "#4a4660", circ(x + 0.8 + i * ((w - 1.6) / 3), 0.5, 0.5), 0.06); cut(c, "#a79fbb", circ(x + 0.8 + i * ((w - 1.6) / 3), 0.5, 0.2), 0); }
  },
};

/** Draws one thing, in metres. `taken` is how long ago it was touched, or -1. */
export function drawThing(c: Ctx, i: Item, t: number, taken: number) {
  if (i.kind === "box") return BOXES[i.skin](c, i);
  if (i.kind === "air") return air(c, i, t);
  if (i.kind === "hoop") {
    const k = taken < 0 ? 0 : Math.min(1, taken / 0.4);
    if (k === 1) return;
    c.save();
    c.globalAlpha *= 1 - k;
    const r = i.r * (1 + k * 0.7);
    for (const [colour, wide] of [["rgba(45,25,65,.25)", 0.42], ["#e0a72e", 0.36], ["#ffe08a", 0.2]] as const) {
      c.strokeStyle = colour;
      c.lineWidth = wide;
      c.beginPath();
      c.ellipse(i.x, i.y, r * 0.42, r, 0, 0, Math.PI * 2);
      c.stroke();
    }
    c.restore();
  } else if (i.kind === "zoom") {
    const k = taken < 0 ? 0 : Math.min(1, taken / 0.4);
    c.save();
    c.globalAlpha *= 1 - k;
    for (let n = 0; n < 3; n++) {
      const x = i.x - 1.1 + ((t * 2.2 + n * 0.75) % 2.25);
      cut(c, ["#ff7a5c", "#ffb13b", "#ffe08a"][n], poly([x, i.y + 1.1], [x + 0.75, i.y], [x, i.y - 1.1], [x + 0.35, i.y - 1.1], [x + 1.1, i.y], [x + 0.35, i.y + 1.1]), 0.08);
    }
    c.restore();
  } else if (i.kind === "gift") {
    if (taken >= 0.35) return;
    c.save();
    c.translate(i.x, i.y + Math.sin(t * 2.4 + i.id) * 0.2);
    const k = taken < 0 ? 1 + Math.sin(t * 5) * 0.04 : 1 + taken * 3;
    c.scale(k, k);
    if (taken > 0) c.globalAlpha *= 1 - taken / 0.35;
    cut(c, "rgba(255,250,240,.45)", circ(0, 0, 1.15), 0);
    cut(c, "#fffaf0", circ(0, 0, 0.92));
    if (i.gift === "rocket") {
      cut(c, "#ffb13b", poly([-0.62, 0.16], [-0.25, 0.2], [-0.25, -0.2], [-0.62, -0.16], [-0.8, 0]), 0);
      cut(c, "#ef5a4c", poly([-0.3, 0.26], [0.25, 0.26], [0.68, 0], [0.25, -0.26], [-0.3, -0.26]), 0);
      cut(c, "#3d8be0", poly([-0.3, 0.26], [-0.45, 0.5], [0, 0.26]), 0);
      cut(c, "#3d8be0", poly([-0.3, -0.26], [-0.45, -0.5], [0, -0.26]), 0);
      cut(c, "#fffaf0", circ(0.18, 0, 0.11), 0);
    } else if (i.gift === "balloon") {
      cut(c, "#ec6fa8", circ(0, 0.14, 0.42, 0.48), 0);
      cut(c, "rgba(255,255,255,.7)", circ(-0.14, 0.3, 0.08, 0.13), 0);
      line(c, "#33283f", 0.05, [0, -0.34], [0.08, -0.5], [-0.04, -0.7]);
    } else if (i.gift === "bubble") {
      cut(c, "rgba(110,195,235,.55)", circ(0, 0, 0.6), 0);
      cut(c, "#fff", circ(-0.2, 0.22, 0.13, 0.17), 0);
    } else for (const [x, y, r] of [[-0.3, -0.1, 0.27], [0.02, 0.08, 0.38], [0.36, -0.08, 0.27]]) cut(c, "#9cc9ee", circ(x, y, r), 0);
    c.restore();
  } else if (i.kind === "bird") {
    if (taken < 0) bird(c, i.x, i.y + Math.sin(t * 2 + i.id) * 0.25, t);
  } else if (i.kind === "lantern") {
    const y = i.y + Math.sin(t * 1.4 + i.id) * 0.15 + (taken > 0 ? Math.min(6, taken * taken * 2) : 0);
    const lit = taken >= 0;
    cut(c, lit ? "rgba(255,205,90,.4)" : "rgba(255,190,90,.14)", circ(i.x, y, lit ? 2 : 1.3), 0);
    cut(c, lit ? "#ffc13b" : "#e8674a", circ(i.x, y, 0.85, 0.75));
    for (const dx of [-0.4, 0, 0.4]) line(c, lit ? "#fff0b0" : "#b8432f", 0.05, [i.x + dx * 0.7, y + 0.68], [i.x + dx * 1.3, y], [i.x + dx * 0.7, y - 0.68]);
    cut(c, "#5b2f3a", rect(i.x - 0.35, y + 0.65, 0.7, 0.18), 0);
    cut(c, "#5b2f3a", rect(i.x - 0.35, y - 0.83, 0.7, 0.18), 0);
  } else if (i.kind === "horn") {
    for (let k = 0; k < 3; k++) {
      const r = taken >= 0 && taken < 0.8 ? taken * 6 + k * 0.7 : 0.9 + ((t * 0.8 + k / 3) % 1) * 1.2;
      c.strokeStyle = taken >= 0 && taken < 0.8 ? `rgba(255,216,77,${1 - taken})` : "rgba(255,250,240,.5)";
      c.lineWidth = 0.12;
      c.beginPath();
      c.arc(i.x, i.y, r, -0.7, 0.7);
      c.stroke();
    }
    line(c, "#54707d", 0.18, [i.x - 0.6, i.y - 0.3], [i.x - 0.6, i.y - 1.9]);
    cut(c, "#ffd257", poly([i.x - 1.2, i.y + 0.18], [i.x - 0.1, i.y + 0.25], [i.x + 0.6, i.y + 0.7], [i.x + 0.6, i.y - 0.7], [i.x - 0.1, i.y - 0.25], [i.x - 1.2, i.y - 0.18]));
    cut(c, "#c98a1e", circ(i.x + 0.6, i.y, 0.16, 0.7), 0);
  } else if (i.kind === "bang") {
    const phase = (t + i.late) % i.every;
    if (phase < 0.8 && t > 0.8) {
      const k = phase / 0.8;
      for (let a = 0; a < 14; a++) {
        const [dx, dy] = [Math.cos((a * Math.PI) / 7), Math.sin((a * Math.PI) / 7)];
        const r = 0.6 + k * 3;
        c.globalAlpha = 1 - k;
        line(c, ["#ff7a5c", "#ffd84d", "#7fe0ff", "#ff9de0"][a % 4], 0.16, [i.x + dx * r, i.y + dy * r], [i.x + dx * (r + 0.7), i.y + dy * (r + 0.7)]);
        c.globalAlpha = 1;
      }
    }
    // The ring closes in as a warning.
    const soon = phase / i.every;
    c.strokeStyle = `rgba(255,225,150,${0.25 + soon * 0.5})`;
    c.lineWidth = 0.07;
    c.setLineDash([0.3, 0.3]);
    c.beginPath();
    c.arc(i.x, i.y, 3.6 - soon * 2.9, 0, Math.PI * 2);
    c.stroke();
    c.setLineDash([]);
    cut(c, "#e4574b", rect(i.x - 0.18, i.y - 0.5, 0.36, 0.9));
    cut(c, "#ffd84d", poly([i.x - 0.3, i.y + 0.4], [i.x, i.y + 0.85], [i.x + 0.3, i.y + 0.4]), 0);
  } else if (i.kind === "rain") {
    for (let k = 0; k < i.w * 4; k++) {
      const x = i.x + ((k * 7.31) % i.w);
      const y = 13 - ((k * 3.7 + t * 15) % 13);
      line(c, "rgba(225,240,250,.65)", 0.05, [x, y], [x - 0.12, y + 0.7]);
    }
    cut(c, "#6d8290", (p) => { for (let x = 0; x <= i.w; x += 2) { p.moveTo(i.x + x + 1.7, 13.6); p.arc(i.x + x, 13.6 + ((x / 2) % 2) * 0.4, 1.7, 0, Math.PI * 2); } });
  }
}
function air(c: Ctx, i: Extract<Item, { kind: "air" }>, t: number) {
  const colour = { fan: "255,255,255", warm: "255,150,70", vent: "255,255,255", gust: "255,250,230" }[i.skin];
  const n = Math.round((i.w * i.h) / 5);
  const speed = Math.hypot(i.up, i.along);
  for (let k = 0; k < n; k++) {
    const life = (t * (speed / (i.up > 3 ? i.h : i.w)) * 0.8 + k * 0.618) % 1;
    const spread = (k * 0.387) % 1;
    const alpha = Math.sin(life * Math.PI) * 0.75;
    let x = i.x + 0.3 + spread * (i.w - 0.6);
    let y = i.y + life * i.h;
    if (i.up <= 3) [x, y] = [i.x + life * i.w, i.y + spread * i.h];
    const wave = Math.sin(t * 5 + k) * 0.18;
    if (i.skin === "vent") cut(c, `rgba(${colour},${alpha * 0.45})`, circ(x + wave, y, 0.25 + life * 0.5), 0);
    else {
      const [dx, dy] = [(i.along / speed) * 0.8, (i.up / speed) * 0.8];
      line(c, `rgba(${colour},${alpha})`, 0.08, ...[0, 1, 2].map((p): Point => [x + dx * p + (i.up > 3 ? Math.sin(t * 6 + k + p) * 0.13 : 0), y + dy * p + (i.up > 3 ? 0 : Math.sin(t * 6 + k + p) * 0.1)]));
      if (i.skin === "gust" && k % 3 === 0) cut(c, `rgba(214,120,60,${alpha * 1.3})`, circ(x + dx * 2, y + dy * 2 + wave, 0.2, 0.1), 0);
    }
  }
  if (i.skin === "fan") {
    const mid = i.x + i.w / 2;
    line(c, "#4d5a78", 0.16, [mid - 1, 0], [mid, 0.6], [mid + 1, 0]);
    cut(c, "#5f7fc4", circ(mid, 0.75, i.w / 2 - 0.3, 0.42));
    cut(c, "#dfe9fb", circ(mid, 0.85, i.w / 2 - 0.55, 0.3), 0);
    const a = Math.sin(t * 26) * (i.w / 2 - 0.7);
    line(c, "#5f7fc4", 0.17, [mid - a, 0.8], [mid + a, 0.9]);
    cut(c, "#ef5a4c", circ(mid, 0.86, 0.24, 0.13), 0);
  } else if (i.skin === "vent") cut(c, "#6b6687", rect(i.x + 0.2, i.y - 0.3, i.w - 0.4, 0.5, 0.1));
}
/** A folded paper bird. */
export function bird(c: Ctx, x: number, y: number, t: number) {
  const flap = Math.sin(t * 13) * 1;
  cut(c, "#d9e6f2", poly([x + 0.1, y], [x - 0.5, y + 0.1], [x - 0.35, y + 0.15 + flap]), 0.05);
  cut(c, "#fffaf0", poly([x + 0.9, y + 0.45], [x + 0.25, y - 0.25], [x - 0.6, y - 0.1], [x - 1.2, y + 0.35], [x - 0.3, y + 0.12]));
  cut(c, "#f2b01e", poly([x + 0.88, y + 0.5], [x + 1.25, y + 0.35], [x + 0.8, y + 0.32]), 0);
  cut(c, "#b9d2e8", poly([x + 0.35, y + 0.05], [x - 0.45, y], [x + 0.02, y + 0.15 + flap * 1.15]), 0.06);
  cut(c, "#33283f", circ(x + 0.72, y + 0.42, 0.06), 0);
}
