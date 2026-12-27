import { TILE, cell } from "../src/game/level";
import type { PlayerInput, World } from "../src/game/world";

/** A simple player: always goes right, and jumps when something is in the way. */
export function bot(w: World, id: number): PlayerInput {
  const p = w.players.find((q) => q.id === id)!;
  const v = p.vehicle;
  if (v?.type === "H" || v?.type === "S") return { x: 1, jump: v.y > 420, action: false, fun: false };
  if (w.swim) return { x: 1, jump: p.y > 330, action: false, fun: false };
  const b = v ?? p;
  const ahead = (b.x + b.w / 2 + 34) / TILE;
  const feet = Math.floor((b.y - 1) / TILE);
  const wall = cell(w.rows, Math.floor(ahead), feet) === "#";
  const col = Math.floor((b.x + 24) / TILE);
  const under = [0, 1, 2, 3].some((k) => cell(w.rows, col, feet + 1 + k) !== ".");
  const grumpy = w.grumpies.some((g) => !g.cheered && g.x > b.x && g.x - b.x < 130);
  const want = wall || !under || grumpy;
  // Let go after landing so that the next press counts as a new jump.
  return { x: 1, jump: want ? !(b.grounded && p.prev.jump) : !b.grounded && p.prev.jump, action: false, fun: false };
}
