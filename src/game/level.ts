import { z } from "zod";

/** Size of one grid square in world pixels. */
export const TILE = 64;
/** Every level is this many squares tall. */
export const LEVEL_H = 14;
export const MIN_W = 24;
export const MAX_W = 260;

export const THEMES = ["farm", "hills", "clouds", "beach", "forest", "ice", "woods", "desert", "sea", "party"] as const;
export type ThemeId = (typeof THEMES)[number];

/**
 * A level is a grid of characters, one per square. The designer paints it and
 * the game plays it; there is no other level format.
 */
export interface Level {
  version: 1;
  id: string;
  name: string;
  theme: ThemeId;
  rows: string[];
}

export type PieceGroup = "Ground" | "Puddles" | "Bouncy" | "Treasure" | "Friends" | "Vehicles" | "Pretty things" | "Start and finish";

export interface Piece {
  /** What gets painted. Two letters paint two squares side by side. */
  ch: string;
  name: string;
  group: PieceGroup;
  /** Also shown in kid mode. */
  kid?: boolean;
  /** Only one of these can be in a level. */
  single?: boolean;
}

export const PIECES: Piece[] = [
  { ch: "#", name: "Ground", group: "Ground", kid: true },
  { ch: "=", name: "Platform", group: "Ground", kid: true },
  { ch: "ab", name: "Hill up", group: "Ground" },
  { ch: "cd", name: "Hill down", group: "Ground" },
  { ch: "m", name: "Mud puddle", group: "Puddles", kid: true },
  { ch: "r", name: "Rainbow puddle", group: "Puddles", kid: true },
  { ch: "u", name: "Bubble puddle", group: "Puddles" },
  { ch: "n", name: "Musical puddle", group: "Puddles" },
  { ch: "o", name: "Mushroom", group: "Bouncy", kid: true },
  { ch: "~", name: "Bouncy cloud", group: "Bouncy" },
  { ch: "h", name: "Heart", group: "Treasure", kid: true },
  { ch: "s", name: "Star", group: "Treasure", kid: true },
  { ch: "w", name: "Golden welly", group: "Treasure" },
  { ch: "D", name: "Lost baby", group: "Friends", kid: true },
  { ch: "E", name: "Baby's mummy", group: "Friends" },
  { ch: "G", name: "Grumpy friend", group: "Friends" },
  { ch: "p", name: "Penguin", group: "Friends", kid: true },
  { ch: "e", name: "Seal", group: "Friends" },
  { ch: "g", name: "Doggy", group: "Friends", kid: true },
  { ch: "q", name: "Squirrel", group: "Friends" },
  { ch: "z", name: "Meerkat", group: "Friends" },
  { ch: "i", name: "Fish", group: "Friends", kid: true },
  { ch: "j", name: "Mermaid", group: "Friends", kid: true },
  { ch: "k", name: "Turtle", group: "Friends" },
  { ch: "l", name: "Jellyfish", group: "Friends" },
  { ch: "C", name: "Mud buggy", group: "Vehicles", kid: true },
  { ch: "H", name: "Heart-copter", group: "Vehicles", kid: true },
  { ch: "U", name: "Rainbow unicorn", group: "Vehicles", kid: true },
  { ch: "S", name: "Dolphin", group: "Vehicles", kid: true },
  { ch: "V", name: "Penguin sled", group: "Vehicles" },
  { ch: "Y", name: "Giant doggy", group: "Vehicles", kid: true },
  { ch: "Z", name: "Camel", group: "Vehicles" },
  { ch: "X", name: "Get-out sign", group: "Vehicles" },
  { ch: "f", name: "Flowers", group: "Pretty things", kid: true },
  { ch: "t", name: "Tree", group: "Pretty things" },
  { ch: "B", name: "Bush", group: "Pretty things" },
  { ch: "F", name: "Fence", group: "Pretty things" },
  { ch: "R", name: "Treehouse", group: "Pretty things" },
  { ch: "K", name: "Arrow sign", group: "Pretty things" },
  { ch: "P", name: "Start", group: "Start and finish", single: true },
  { ch: "T", name: "Trampoline", group: "Start and finish", single: true },
  { ch: "M", name: "Muddle Puddle", group: "Start and finish", single: true },
];

const VALID = new Set(["." , ...PIECES.flatMap((p) => [...p.ch])]);

const schema = z.object({
  version: z.literal(1),
  id: z.string().max(80),
  name: z.string().max(60),
  theme: z.enum(THEMES),
  rows: z.array(z.string().min(MIN_W).max(MAX_W)).length(LEVEL_H),
});

/** Read a level from untrusted JSON. Returns null when it is not a usable level. */
export function parseLevel(data: unknown): Level | null {
  const r = schema.safeParse(data);
  if (!r.success) return null;
  const w = r.data.rows[0].length;
  if (r.data.rows.some((row) => row.length !== w)) return null;
  const rows = r.data.rows.map((row) => [...row].map((c) => (VALID.has(c) ? c : ".")).join(""));
  return { ...r.data, rows };
}

export const isSlope = (c: string) => c === "a" || c === "b" || c === "c" || c === "d";
export const isPuddle = (c: string) => c === "m" || c === "r" || c === "u" || c === "n";

export function cell(rows: string[], col: number, row: number): string {
  return rows[row]?.[col] ?? ".";
}

export function setCell(rows: string[], col: number, row: number, ch: string): string[] {
  if (row < 0 || row >= rows.length || col < 0 || col >= rows[0].length) return rows;
  if (rows[row][col] === ch) return rows;
  const next = rows.slice();
  next[row] = rows[row].slice(0, col) + ch + rows[row].slice(col + 1);
  return next;
}

export function find(rows: string[], ch: string): { col: number; row: number } | null {
  for (let row = 0; row < rows.length; row++) {
    const col = rows[row].indexOf(ch);
    if (col >= 0) return { col, row };
  }
  return null;
}

/** Row of the highest thing you can stand on in a column, or null for a gap. */
export function floorRow(rows: string[], col: number): number | null {
  for (let row = 0; row < rows.length; row++) {
    const c = cell(rows, col, row);
    if (c === "#" || isSlope(c)) return row;
  }
  return null;
}

/** All the rows you can stand on in a column. */
function standRows(rows: string[], col: number): number[] {
  const out: number[] = [];
  for (let row = 0; row < rows.length; row++) {
    const c = cell(rows, col, row);
    if (c === "=" || c === "~" || isSlope(c) || (c === "#" && cell(rows, col, row - 1) !== "#")) out.push(row);
  }
  return out;
}

export interface Problem {
  text: string;
  col: number;
  /** Returns a repaired copy. */
  fix?: (rows: string[]) => string[];
}

export const MAX_GAP = 4;
export const MAX_STEP = 3;

/** Friendly checks: things that would stop a child finishing the level. */
export function checkLevel(level: Level): Problem[] {
  const { rows } = level;
  const swim = level.theme === "sea";
  const w = rows[0].length;
  const out: Problem[] = [];
  const start = find(rows, "P");
  const goal = find(rows, "M");

  const placeOnFloor = (ch: string, from: number, dir: 1 | -1) => (r: string[]) => {
    for (let c = from; c >= 0 && c < w; c += dir) {
      const f = floorRow(r, c);
      if (f !== null && f > 0 && cell(r, c, f) === "#") return setCell(r, c, f - 1, ch);
    }
    return r;
  };
  if (!start) out.push({ text: "The pig needs a start.", col: 0, fix: placeOnFloor("P", 2, 1) });
  if (!goal) out.push({ text: "There is no Muddle Puddle to finish in.", col: w - 1, fix: placeOnFloor("M", w - 6, -1) });
  if (goal && start && goal.col <= start.col)
    out.push({ text: "The Muddle Puddle should be to the right of the start.", col: goal.col });

  const from = start?.col ?? 0;
  const to = goal?.col ?? w - 1;
  const helis: [number, number][] = [];
  for (let c = 0; c < w; c++)
    if (rows.some((r) => r[c] === "H" || r[c] === "S")) {
      let end = to;
      for (let e = c; e <= to; e++) if (rows.some((r) => r[e] === "X")) { end = e; break; }
      helis.push([c, end]);
    }
  const flown = (c: number) => swim || helis.some(([a, b]) => c >= a && c <= b);

  let gapStart = -1;
  let reach: number[] = [];
  for (let c = from; c <= to; c++) {
    const here = standRows(rows, c);
    if (swim && rows.every((r) => r[c] === "#"))
      out.push({ text: "This wall goes all the way up, so there is no way to swim past.", col: c, fix: (r) => [2, 3, 4, 5].reduce((n, row) => setCell(n, c, row, "."), r) });
    if (!here.length) {
      if (gapStart < 0) gapStart = c;
      continue;
    }
    const gap = gapStart < 0 ? 0 : c - gapStart;
    if (gap > MAX_GAP && !flown(c - 1)) {
      const a = gapStart;
      const b = c;
      out.push({
        text: `This gap is ${gap} squares wide. The pig can jump ${MAX_GAP}, so it needs a bridge or a heart-copter.`,
        col: a,
        fix: (r) => bridge(r, a, b - 1),
      });
    }
    if (reach.length && !flown(c)) {
      const low = Math.max(...reach);
      const bounce = rows.some((r) => /[o~]/.test(r.slice(Math.max(0, c - 8), c)));
      const ok = here.filter((row) => reach.some((p) => p - row <= (bounce ? 5 : MAX_STEP)));
      if (!ok.length) {
        const top = Math.max(...here);
        out.push({
          text: `This wall is ${low - top} squares high. The pig can jump ${MAX_STEP}, so it needs a step.`,
          col: c,
          fix: (r) => {
            let next = r;
            for (let s = 1; low - s * 2 > top && c - 1 - (s - 1) * 2 > 0; s++)
              for (const k of [0, 1]) next = setCell(next, Math.max(0, c - 1 - (Math.ceil((low - top) / 2) - 1 - s) * 2 - k), low - s * 2, "=");
            return next;
          },
        });
        reach = here;
      } else reach = ok;
    } else reach = here;
    gapStart = -1;
  }
  if (rows.some((r) => r.includes("D")) && !rows.some((r) => r.includes("E")))
    out.push({ text: "The lost baby has no mummy to go home to.", col: from, fix: placeOnFloor("E", Math.max(0, to - 8), -1) });
  return out;
}

/** Fill a run of empty columns with platforms, level with the ground before it. */
export function bridge(rows: string[], from: number, to: number): string[] {
  const row = floorRow(rows, Math.max(0, from - 1)) ?? LEVEL_H - 3;
  let next = rows;
  for (let c = from; c <= to; c++) if (cell(next, c, row) === ".") next = setCell(next, c, row, "=");
  return next;
}

/** An empty meadow to start designing on. */
export function blankLevel(width = 60, theme: ThemeId = "farm"): Level {
  let rows = Array.from({ length: LEVEL_H }, (_, r) => (r >= LEVEL_H - 3 ? "#" : ".").repeat(width));
  const r = LEVEL_H - 4;
  rows = setCell(rows, 2, r, "P");
  rows = setCell(rows, width - 11, r, "T");
  rows = setCell(rows, width - 6, r, "M");
  return { version: 1, id: newId(), name: "My level", theme, rows };
}

export const newId = () => `my-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`;

export function resizeLevel(level: Level, width: number): Level {
  const old = level.rows[0].length;
  const w = Math.max(MIN_W, Math.min(MAX_W, width));
  const rows = level.rows.map((row) => (w <= old ? row.slice(0, w) : row + (row[old - 1] === "#" ? "#" : ".").repeat(w - old)));
  return { ...level, rows };
}
