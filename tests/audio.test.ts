import { expect, it } from "vitest";
import { TUNES } from "../src/game/audio";
import { THEMES } from "../src/game/level";

it.each(["menu", ...THEMES] as const)("the %s tune has sixteen full bars", (name) => {
  const t = TUNES[name];
  expect(t.chords).toHaveLength(16);
  const bars = t.melody.split("|").map((b) => b.replace(/ /g, ""));
  expect(bars.map((b) => b.length)).toEqual(Array(16).fill(8));
  for (const b of bars) expect(b).toMatch(/^[0-9a-f.-]+$/);
  for (const drum of [t.kick, t.snare, t.hat]) expect(drum).toHaveLength(8);
});
