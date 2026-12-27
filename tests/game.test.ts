import { describe, expect, it } from "vitest";
import { THEMES, TILE, blankLevel, cell, checkLevel, floorRow, parseLevel, setCell } from "../src/game/level";
import { LEVELS, surpriseLevel } from "../src/game/levels";
import { NO_INPUT, World } from "../src/game/world";

import { bot } from "./bot";

const DT = 1 / 60;

function play(w: World, seconds: number, drive = (id: number) => bot(w, id)) {
  const seen = new Set<string>();
  for (let t = 0; t < seconds && w.phase !== "done"; t += DT) {
    w.update(DT, new Map(w.players.map((p) => [p.id, drive(p.id)])));
    for (const e of w.events) seen.add(e.type);
    w.events.length = 0;
    for (const p of w.players) if (!Number.isFinite(p.x + p.y)) throw new Error("player position is not a number");
  }
  return seen;
}

describe("official levels", () => {
  it.each(LEVELS.map((l) => [l.name, l] as const))("%s passes the friendly checks", (_n, level) => {
    expect(checkLevel(level).map((p) => `${p.col}: ${p.text}`)).toEqual([]);
    expect(parseLevel(JSON.parse(JSON.stringify(level)))).toEqual(level);
    expect(level.rows.join("").split("w").length - 1).toBe(3);
  });
  it.each(LEVELS.map((l) => [l.name, l] as const))("%s can be finished by one, two and four players", (_n, level) => {
    for (const n of [1, 2, 4]) {
      const w = new World(level);
      for (let i = 0; i < n; i++) w.addPlayer(i);
      play(w, 240);
      expect(`${n} players: ${w.phase} at ${Math.round(w.players[0].x / TILE)}`).toContain("done");
    }
  });
  it.each(LEVELS.map((l) => [l.name, l] as const))("%s nothing floats inside the ground", (_n, level) => {
    for (const p of new World(level).pickups) expect(cell(level.rows, Math.floor(p.x / TILE), Math.floor(p.y / TILE))).not.toBe("#");
  });
});

describe("friendly rules", () => {
  it("carries a fallen pig back to safe ground", () => {
    let level = blankLevel(60);
    for (let c = 10; c < 40; c++) for (let r = 0; r < 14; r++) level = { ...level, rows: setCell(level.rows, c, r, ".") };
    const w = new World(level);
    const p = w.addPlayer(0);
    const seen = play(w, 6, () => (p.state === "rescue" || p.falls ? NO_INPUT : { ...NO_INPUT, x: 1 }));
    expect(seen.has("rescue")).toBe(true);
    expect(p.state).toBe("normal");
    expect(p.x).toBeLessThan(10 * TILE);
    expect(p.grounded).toBe(true);
  });
  it("builds a bridge after three falls", () => {
    let level = blankLevel(60);
    for (let c = 10; c < 18; c++) for (let r = 0; r < 14; r++) level = { ...level, rows: setCell(level.rows, c, r, ".") };
    const w = new World(level);
    w.addPlayer(0);
    const seen = play(w, 60, () => ({ ...NO_INPUT, x: 1 }));
    expect(seen.has("bridge")).toBe(true);
    expect(w.phase).toBe("done");
  });
  it("bubbles a player who is left behind", () => {
    const w = new World(blankLevel(120));
    w.addPlayer(0);
    const slow = w.addPlayer(1);
    const seen = play(w, 14, (id) => (id === 0 ? { ...NO_INPUT, x: 1 } : NO_INPUT));
    expect(seen.has("friendBubble")).toBe(true);
    expect(slow.x).toBeGreaterThan(20 * TILE);
  });
  it("brings a parked helicopter back when a player needs it again", () => {
    const w = new World(LEVELS[2]);
    const p = w.addPlayer(0);
    const v = w.vehicles[0];
    Object.assign(v, { x: w.signs[0] + 10, done: true });
    Object.assign(p, { x: v.homeX - 200, y: v.homeY });
    play(w, 3, () => NO_INPUT);
    expect(v.x).toBe(v.homeX);
    expect(v.done).toBe(false);
  });
  it("lets the pig swim up and down under the sea", () => {
    const w = new World(blankLevel(60, "sea"));
    const p = w.addPlayer(0);
    play(w, 1, () => NO_INPUT);
    const floor = p.y;
    play(w, 1.5, () => ({ ...NO_INPUT, jump: true }));
    expect(p.y).toBeLessThan(floor - 200);
    play(w, 6, () => NO_INPUT);
    expect(p.y).toBe(floor);
  });
  it("grumpy friends can never block the way", () => {
    const level = blankLevel(60);
    const w = new World({ ...level, rows: setCell(level.rows, 12, 10, "G") });
    w.addPlayer(0);
    play(w, 40, () => ({ ...NO_INPUT, x: 1 }));
    expect(w.phase).toBe("done");
  });
});

describe("level designer", () => {
  it("finds problems and repairs them", () => {
    let level = blankLevel(60);
    for (let c = 20; c < 30; c++) for (let r = 0; r < 14; r++) level = { ...level, rows: setCell(level.rows, c, r, ".") };
    for (let r = 4; r < 11; r++) level = { ...level, rows: setCell(level.rows, 40, r, "#") };
    level = { ...level, rows: setCell(level.rows, 2, 10, ".") };
    for (let i = 0; i < 6; i++) {
      const [first] = checkLevel(level);
      if (!first) break;
      expect(first.fix).toBeDefined();
      level = { ...level, rows: first.fix!(level.rows) };
    }
    expect(checkLevel(level)).toEqual([]);
    expect(floorRow(level.rows, 2)).toBe(11);
  });
  it("rejects files that are not levels", () => {
    for (const bad of [null, 3, {}, { ...blankLevel(), rows: ["#"] }, { ...blankLevel(), theme: "moon" }]) expect(parseLevel(bad)).toBeNull();
  });
  it("Surprise Me always makes a level that can be finished", () => {
    for (let i = 0; i < 60; i++) {
      const level = surpriseLevel(THEMES[i % THEMES.length]);
      expect(checkLevel(level)).toEqual([]);
      const w = new World(level);
      w.addPlayer(0);
      play(w, 120);
      expect(`${w.phase} at ${Math.round(w.players[0].x / TILE)} ${w.phase === "done" ? "" : level.rows.join("\n")}`).toContain("done");
    }
  });
});
