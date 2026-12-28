import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { NO_FILTER, filterGames, readFilter, writeFilter } from "../src/app/(hub)/filter";
import { GAMES } from "../src/games";
import type { GameInfo } from "../src/games/types";

const src = path.resolve("src");
const folders = readdirSync(path.join(src, "games"), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);

it("lists every game folder once", () => {
  expect(GAMES.map((g) => g.slug).sort()).toEqual([...folders].sort());
});

describe.each(folders)("%s", (slug) => {
  it("has its own page and root layout", () => {
    expect(existsSync(path.join(src, "app", `(${slug})`, "layout.tsx"))).toBe(true);
    expect(existsSync(path.join(src, "app", `(${slug})`, slug, "page.tsx"))).toBe(true);
  });

  it("uses nothing from the root page or another game", () => {
    const homes = [path.join(src, "games", slug), path.join(src, "app", `(${slug})`)];
    const types = path.join(src, "games", "types");
    for (const home of homes) {
      for (const file of readdirSync(home, { recursive: true, encoding: "utf8" }).filter((f) => /\.tsx?$/.test(f))) {
        const full = path.join(home, file);
        for (const [, from] of readFileSync(full, "utf8").matchAll(/(?:from|import)\s*\(?\s*["']((?:\.|@\/)[^"']*)["']/g)) {
          const to = from.startsWith("@/") ? path.join(src, from.slice(2)) : path.resolve(path.dirname(full), from);
          const ok = to === types || homes.some((h) => to === h || to.startsWith(h + path.sep));
          expect(ok, `${path.relative(src, full)} imports ${from}`).toBe(true);
        }
      }
    }
  });
});

describe("filtering", () => {
  const game = (slug: string, types: GameInfo["types"], min: number, max: number) => ({ slug, title: slug, about: "", types, players: { min, max } }) as GameInfo;
  const games = [game("hop", ["Platformer"], 1, 4), game("swap", ["Puzzle"], 1, 1), game("duel", ["Arcade", "Puzzle"], 2, 2)];
  const slugs = (f: object) => filterGames(games, { ...NO_FILTER, ...f }).map((g) => g.slug);

  it("matches type, players and words together", () => {
    expect(slugs({})).toEqual(["hop", "swap", "duel"]);
    expect(slugs({ type: "Puzzle" })).toEqual(["swap", "duel"]);
    expect(slugs({ players: 2 })).toEqual(["hop", "duel"]);
    expect(slugs({ type: "Puzzle", players: 2 })).toEqual(["duel"]);
    expect(slugs({ text: " PUZZLE sw" })).toEqual(["swap"]);
  });

  it("survives a trip through the address, and ignores nonsense", () => {
    const f = { text: "big pig", type: "Puzzle", players: 3 } as const;
    expect(readFilter(writeFilter(f))).toEqual(f);
    expect(writeFilter(NO_FILTER)).toBe("");
    expect(readFilter("?type=nope&players=-2.5")).toEqual(NO_FILTER);
  });
});
