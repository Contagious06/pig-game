import { describe, expect, it } from "vitest";
import { trim } from "../recordings";
import { CUSTOMERS, TRAY, cook, hint, inPot, keepRight, learn, makeOrder, makeShift, neighbours, place, takeOut } from "../rules/shift";
import { ALL_SOUNDS, DISHES, MENUS, SOUND_HELP, dish, isReal, isRude, soundsUpTo, split } from "../rules/words";
import { readSave } from "../save";
import { MONSTERS } from "../view/Monster";
import { hasPicture } from "../view/pictures";

/** The same "random" numbers every time. */
const dice = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

describe("words", () => {
  it("splits words into sounds", () => {
    expect(split("fish")).toEqual(["f", "i", "sh"]);
    expect(split("duck")).toEqual(["d", "u", "ck"]);
    expect(split("king")).toEqual(["k", "i", "ng"]);
  });
  it("only uses sounds that have been met", () => {
    for (const d of DISHES) for (const u of d.units) expect(soundsUpTo(d.menu), d.word).toContain(u);
  });
  it("has a picture for every dish and every sound, and no dish twice", () => {
    expect(new Set(DISHES.map((d) => d.word)).size).toBe(DISHES.length);
    for (const d of DISHES) expect(hasPicture(d.word), d.word).toBe(true);
    for (const u of ALL_SOUNDS) expect(hasPicture(SOUND_HELP[u].as), u).toBe(true);
  });
  it("never puts a rude word on a menu or calls one real", () => {
    for (const d of DISHES) expect(isRude(d.word), d.word).toBe(false);
    for (const w of ["shit", "fuck", "god"]) expect(isReal(w)).toBe(false);
    expect(cook(split("fuck"))).toMatchObject({ is: "goo", say: false });
  });
});

describe("a visit", () => {
  const shifts = MENUS.flatMap((_, menu) => [true, false].flatMap((first) => Array.from({ length: 40 }, (_, i) => ({ menu, shift: makeShift(menu, first, i % 2 ? { [ALL_SOUNDS[i % 6]]: 4 } : {}, MONSTERS.length, dice(i + 7)) }))));

  it("has different monsters and never asks for the same thing twice", () => {
    for (const { shift } of shifts) {
      expect(shift).toHaveLength(CUSTOMERS);
      expect(new Set(shift.map((c) => c.monster)).size).toBe(CUSTOMERS);
      const words = shift.flatMap((c) => c.orders.map((o) => o.dish.word));
      expect(new Set(words).size).toBe(words.length);
      expect(shift.at(-1)!.orders).toHaveLength(3);
    }
  });
  it("can always be finished by following the hints", () => {
    for (const { shift } of shifts) for (const o of shift.flatMap((c) => c.orders)) {
      if (o.kind === "read") {
        expect(new Set(o.shelf).size).toBe(3);
        expect(o.shelf).toContain(o.dish);
        continue;
      }
      let { tiles } = o;
      for (let i = 0; i < 12 && hint(tiles, o.dish) >= 0; i++) {
        const t = tiles.find((x) => x.id === hint(tiles, o.dish))!;
        tiles = t.slot >= 0 ? takeOut(tiles, t.id) : place(tiles, t.id, o.dish.units.length);
      }
      expect(cook(inPot(tiles).map((t) => t.unit)).word).toBe(o.dish.word);
    }
  });
  it("only offers letters that have been met, and enough of them", () => {
    for (const { menu, shift } of shifts) for (const o of shift.flatMap((c) => c.orders)) {
      for (const t of o.tiles) expect(soundsUpTo(menu)).toContain(t.unit);
      if (o.kind === "spell") expect(o.tiles.length).toBeGreaterThanOrEqual(Math.min(TRAY, soundsUpTo(menu).length));
    }
  });
  it("starts a swap with a different real dish, one letter away", () => {
    const swaps = shifts.flatMap((s) => s.shift.flatMap((c) => c.orders)).filter((o) => o.kind === "swap");
    expect(swaps.length).toBeGreaterThan(50);
    for (const o of swaps) expect(neighbours(o.dish).map((d) => d.word)).toContain(inPot(o.tiles).map((t) => t.unit).join(""));
  });
  it("brings back sounds that have gone wrong", () => {
    const count = (tricky: object) => Array.from({ length: 60 }, (_, i) => makeShift(2, false, { ...tricky }, 12, dice(i + 3))).flatMap((s) => s.flatMap((c) => c.orders)).filter((o) => o.dish.units.includes("g")).length;
    expect(count({ g: 5 })).toBeGreaterThan(count({}) * 1.3);
  });
});

describe("the pot", () => {
  const o = makeOrder("spell", dish("hat")!, 2, {}, dice(5));
  const by = (u: string) => o.tiles.find((t) => t.unit === u)!.id;

  it("gives whatever was spelled", () => {
    expect(cook(["h", "a", "t"])).toMatchObject({ is: "dish", word: "hat" });
    expect(cook(["s", "a", "t"])).toMatchObject({ is: "word" });
    expect(cook(["h", "a", "b"])).toMatchObject({ is: "goo", say: true });
    expect(cook(["t", "s", "p"])).toMatchObject({ is: "goo", say: false });
  });
  it("fills gaps, swaps places and leaves fixed letters alone", () => {
    let t = place(o.tiles, by("h"), 3);
    t = place(t, by("t"), 3, 2);
    t = place(t, by("a"), 3);
    expect(inPot(t).map((x) => x.unit)).toEqual(["h", "a", "t"]);
    t = place(t, by("h"), 3, 2);
    expect(inPot(t).map((x) => x.unit)).toEqual(["t", "a", "h"]);
    expect(inPot(keepRight(t, o.dish)).map((x) => x.unit)).toEqual(["a"]);
    const gap = makeOrder("gap", dish("hat")!, 2, {}, dice(5));
    const [fixed] = inPot(gap.tiles);
    expect(takeOut(gap.tiles, fixed.id)).toEqual(gap.tiles);
    expect(place(gap.tiles, gap.tiles.find((x) => x.slot < 0)!.id, 3, fixed.slot)).toBe(gap.tiles);
  });
  it("remembers trouble, then forgets it", () => {
    let t = learn({}, dish("hat")!, ["h", "u", "t"]);
    expect(t).toEqual({ a: 1 });
    t = learn(learn(t, dish("hat")!, ["h", "a", "t"]), dish("hat")!, ["h", "a", "t"]);
    expect(t).toEqual({});
  });
});

it("trims a recording, and notices silence", () => {
  const rate = 8000;
  const clip = new Float32Array(rate).map((_, i) => (i > 3000 && i < 5000 ? Math.sin(i) * 0.2 : 0.0005));
  const out = trim(clip, rate)!;
  expect(out.length).toBeGreaterThan(1900);
  expect(out.length).toBeLessThan(3000);
  expect(Math.max(...out)).toBeGreaterThan(0.8);
  expect(trim(new Float32Array(rate), rate)).toBeNull();
});

it("survives damaged saves", () => {
  const fresh = readSave(null);
  expect(fresh).toMatchObject({ voice: true, done: 0, found: [], decor: [] });
  for (const bad of ["nope", "null", "[]", '{"done":1e9,"found":["zzz","ham","ham"],"decor":["constructor"],"tricky":{"q":3,"s":99}}']) expect(() => readSave(bad)).not.toThrow();
  expect(readSave('{"done":1e9,"found":["zzz","ham","ham"],"decor":["constructor"],"tricky":{"q":3,"s":99}}')).toMatchObject({ done: MENUS.length, found: ["ham"], decor: [], tricky: { s: 5 } });
});
