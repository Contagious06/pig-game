import { expect, it } from "vitest";
import { TUNES, englishVoices } from "../game/audio";
import { THEMES } from "../game/level";
import { getSave } from "../game/save";

it.each(["menu", ...THEMES] as const)("the %s tune has sixteen full bars", (name) => {
  const t = TUNES[name];
  expect(t.chords).toHaveLength(16);
  const bars = t.melody.split("|").map((b) => b.replace(/ /g, ""));
  expect(bars.map((b) => b.length)).toEqual(Array(16).fill(8));
  for (const b of bars) expect(b).toMatch(/^[0-9a-f.-]+$/);
  for (const drum of [t.kick, t.snare, t.hat]) expect(drum).toHaveLength(8);
});

it("leaves the voice-over off until it is turned on", () => {
  expect(getSave().settings.speak).toBe(false);
});

it("lists only English voices, Australian first", () => {
  const voices = ["fr-FR", "en-US", "en-GB", "en_AU"].map((lang) => ({ lang }) as SpeechSynthesisVoice);
  expect(englishVoices(voices).map((v) => v.lang)).toEqual(["en_AU", "en-GB", "en-US"]);
});
