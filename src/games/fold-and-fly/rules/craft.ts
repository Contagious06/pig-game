import { PLANES, type Traits } from "./planes";

/** One finished plane: which kind, what it is made from, and how it looks. */
export interface Craft {
  plane: number;
  paper: string;
  wings: string;
  tips: string;
  extra: string;
  colour: number;
  pattern: string;
  trail: string;
}
/** Everything that can be changed about a plane. */
export type Kit = Omit<Craft, "plane">;
export interface Part {
  id: string;
  name: string;
  /** What it does, in a few words. */
  note: string;
  /** Stars and goals needed. */
  needs: number;
  /** Multiplies how the plane flies, except puffs and bounces, which are added. */
  mods: Partial<Traits>;
}
/** Every paper gives something and takes something. */
export const PAPERS: Part[] = [
  { id: "plain", name: "Plain", note: "No surprises", needs: 0, mods: {} },
  { id: "graph", name: "Graph", note: "Steadier, slower to turn", needs: 0, mods: { stall: 0.84, turn: 0.86, sink: 0.96 } },
  { id: "news", name: "Newspaper", note: "Floats, but soaks up rain", needs: 0, mods: { stamina: 0.92, sink: 0.86, soak: 2, launch: 0.97 } },
  { id: "card", name: "Cardboard", note: "Tough and fast, but heavy", needs: 0, mods: { stamina: 1.12, launch: 1.08, tough: 1.35, sink: 1.14 } },
  { id: "comic", name: "Comic", note: "Loops pay more, glides less", needs: 3, mods: { stamina: 1.02, loop: 2, turn: 1.1, sink: 1.06 } },
  { id: "map", name: "Map", note: "Catches things from further away", needs: 6, mods: { reach: 1.5, drag: 1.03 } },
  { id: "wax", name: "Waxed", note: "Rain runs off, wind slips by", needs: 9, mods: { stamina: 1.06, soak: 0, lift: 0.88, drag: 0.96 } },
  { id: "tissue", name: "Tissue", note: "Fans throw it up high, but it is slow", needs: 13, mods: { stamina: 0.86, lift: 1.45, sink: 0.88, launch: 0.9, tough: 0.8 } },
  { id: "gift", name: "Gift wrap", note: "Boosts last longer", needs: 18, mods: { boost: 1.5, tough: 0.85 } },
  { id: "foil", name: "Foil", note: "Slippery and fast, stalls sooner", needs: 24, mods: { stamina: 1.05, drag: 0.86, stall: 1.14 } },
  { id: "space", name: "Starry", note: "Swoops gain more, turns slower", needs: 30, mods: { swoop: 1.25, turn: 0.9 } },
  { id: "gold", name: "Gold", note: "Perfect throws fly further, and it is heavy", needs: 38, mods: { stamina: 1.1, gold: 1.12, sink: 1.06, drag: 0.94 } },
];
export const WINGS: Part[] = [
  { id: "normal", name: "Normal", note: "Just as designed", needs: 0, mods: {} },
  { id: "long", name: "Long", note: "Glides further, turns slower", needs: 0, mods: { sink: 0.86, turn: 0.82, drag: 1.03 } },
  { id: "short", name: "Short", note: "Fast and nippy, sinks sooner", needs: 0, mods: { sink: 1.16, turn: 1.18, drag: 0.92 } },
  { id: "high", name: "Tilted up", note: "Very steady, softer swoops", needs: 0, mods: { stall: 0.8, swoop: 0.88 } },
];
export const TIPS: Part[] = [
  { id: "flat", name: "Flat", note: "Nothing in the way", needs: 0, mods: {} },
  { id: "up", name: "Turned up", note: "Lasts longer, lifts less", needs: 0, mods: { stamina: 1.08, lift: 0.86 } },
  { id: "down", name: "Turned down", note: "Catches more air, tires sooner", needs: 0, mods: { lift: 1.3, stamina: 0.95 } },
];
export const EXTRAS: Part[] = [
  { id: "none", name: "Nothing", note: "Light and simple", needs: 0, mods: {} },
  { id: "clip", name: "Paper clip", note: "Faster throw and lasts longer, sinks sooner", needs: 0, mods: { launch: 1.1, stamina: 1.07, sink: 1.1 } },
  { id: "tape", name: "Sticky tape", note: "Bumps hardly slow you, one more bounce", needs: 0, mods: { tough: 1.4, bounces: 1, drag: 1.02 } },
  { id: "flaps", name: "Tail flaps", note: "Turns and loops quicker, with more drag", needs: 4, mods: { turn: 1.28, loop: 1.6, drag: 1.04 } },
  { id: "balloon", name: "Spare puff", note: "One more puff, a slower throw", needs: 8, mods: { puffs: 1, launch: 0.97 } },
  { id: "feather", name: "Feather", note: "Glides longer, swoops less", needs: 15, mods: { sink: 0.85, swoop: 0.88 } },
  { id: "band", name: "Rubber band", note: "A huge launch if you let go on gold", needs: 22, mods: { gold: 1.28, launch: 0.93 } },
];
export const PATTERNS = ["stripes", "dots", "zigzag", "checks", "stars", "hearts", "lightning", "plain"];
export const TRAILS = [
  { id: "none", name: "None", needs: 0 }, { id: "ribbon", name: "Ribbon", needs: 0 }, { id: "bubbles", name: "Bubbles", needs: 2 },
  { id: "sparks", name: "Sparkles", needs: 7 }, { id: "hearts", name: "Hearts", needs: 12 }, { id: "rainbow", name: "Rainbow", needs: 20 },
];
export const DYES = ["#ef5a4c", "#3d8be0", "#43a860", "#f2b01e", "#8f62c9", "#ec6fa8", "#27a5a0", "#4a4660"];
export const DYE_NAMES = ["Red", "Blue", "Green", "Yellow", "Purple", "Pink", "Teal", "Black"];

export const partOf = (list: Part[], id: string) => list.find((p) => p.id === id) ?? list[0];
export const newKit = (slot = 0): Kit => ({ paper: "plain", wings: "normal", tips: "flat", extra: "none", colour: slot, pattern: PATTERNS[slot], trail: "none" });

export function traitsOf(craft: Pick<Craft, "plane" | "paper" | "wings" | "tips" | "extra">): Traits {
  const out = { ...PLANES[craft.plane].traits };
  for (const { mods } of [partOf(PAPERS, craft.paper), partOf(WINGS, craft.wings), partOf(TIPS, craft.tips), partOf(EXTRAS, craft.extra)]) {
    for (const key of Object.keys(mods) as (keyof Traits)[]) {
      if (key === "puffs" || key === "bounces") out[key] += mods[key]!;
      else out[key] *= mods[key]!;
    }
  }
  return out;
}
/** Bars from 0 to 1 for the workshop, so planes can be compared at a glance. */
export function statsOf(craft: Pick<Craft, "plane" | "paper" | "wings" | "tips" | "extra">): [string, number][] {
  const t = traitsOf(craft);
  const bar = (v: number, low: number, high: number) => Math.max(0.06, Math.min(1, (v - low) / (high - low)));
  return [["Speed", bar(t.launch / t.drag, 0.65, 1.7)], ["Glide", bar(-t.sink, -1.65, -0.5)], ["Turning", bar(t.turn, 0.5, 2)], ["Lift", bar(t.lift, 0.5, 2)], ["Swoop", bar(t.swoop, 0.6, 1.7)], ["Steady", bar(-t.stall, -6.2, -2.4)], ["Lasting", bar(t.stamina, 0.55, 1.55)]];
}
