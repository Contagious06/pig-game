import { DISHES, MENUS, dish, isReal, isRude, soundsUpTo, type Dish, type Unit } from "./words";

/**
 * How a monster asks:
 * - gap: only one letter is missing
 * - spell: cook the whole word
 * - swap: the pot already says something else; change one letter
 * - read: the monster holds up a word; find the thing it says
 * - feast: a big monster that wants three dishes in a row
 */
export type Kind = "gap" | "spell" | "swap" | "read" | "feast";
export interface Customer {
  /** Which monster, as a place in the list of monsters. */
  monster: number;
  kind: Kind;
  orders: Order[];
}
export interface Order {
  kind: Exclude<Kind, "feast">;
  dish: Dish;
  tiles: Tile[];
  /** For reading: the things on the shelf. */
  shelf: Dish[];
}
export interface Tile {
  id: number;
  unit: Unit;
  /** Its place in the word, or -1 while it is on the tray. */
  slot: number;
  /** Already there and right, so it cannot be taken out. */
  fixed: boolean;
}
/** How often each sound has gone wrong lately. */
export type Tricky = Record<Unit, number>;
type Rand = () => number;

export const TRAY = 6;
export const CUSTOMERS = 5;

function shuffle<T>(list: readonly T[], rand: Rand): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Dishes one letter away, using only sounds met so far. */
export function neighbours(d: Dish): Dish[] {
  return DISHES.filter((o) => o.menu <= d.menu && o.units.length === d.units.length && o.units.filter((u, i) => u !== d.units[i]).length === 1);
}

function pick(menu: number, used: Set<string>, tricky: Tricky, rand: Rand, fits: (d: Dish) => boolean = () => true): Dish | undefined {
  const hard = (d: Dish) => d.units.reduce((n, u) => n + (tricky[u] ?? 0), 0);
  // Mostly this menu's dishes, with a few older ones, more so if they practise something that has gone wrong.
  const pool = DISHES.filter((d) => d.menu <= menu && !used.has(d.word) && fits(d));
  const weigh = (d: Dish) => (d.menu === menu ? 2 : 0.05) + Math.min(4, hard(d));
  let at = rand() * pool.reduce((n, d) => n + weigh(d), 0);
  const found = pool.find((d) => (at -= weigh(d)) < 0) ?? pool.at(-1);
  if (found) used.add(found.word);
  return found;
}

export function makeOrder(kind: Order["kind"], d: Dish, menu: number, tricky: Tricky, rand: Rand): Order {
  if (kind === "read") {
    // The likeliest mix-ups: words that share the most sounds.
    const alike = (o: Dish) => o.units.filter((u) => d.units.includes(u)).length + rand();
    const others = DISHES.filter((o) => o.menu <= menu && o !== d).map((o) => [alike(o), o] as const).sort((a, b) => b[0] - a[0]).slice(0, 2);
    return { kind, dish: d, tiles: [], shelf: shuffle([d, ...others.map(([, o]) => o)], rand) };
  }
  const from = kind === "swap" ? shuffle(neighbours(d), rand)[0] : undefined;
  const gap = kind === "gap" ? Math.floor(rand() * d.units.length) : -1;
  const placed = from ? from.units : kind === "gap" ? d.units.map((u, i) => (i === gap ? "" : u)) : d.units.map(() => "");
  const need = d.units.filter((u, i) => u !== placed[i]);
  // c, k and ck sound the same, so never offer one as a wrong answer for another.
  const same = (a: Unit, b: Unit) => a === b || (/^(c|k|ck)$/.test(a) && /^(c|k|ck)$/.test(b));
  const spare = soundsUpTo(menu).filter((u) => !need.some((n) => same(n, u)) && !placed.includes(u));
  const lures = shuffle(spare, rand).sort((a, b) => (tricky[b] ?? 0) - (tricky[a] ?? 0));
  const tray = shuffle([...need, ...lures.slice(0, Math.max(0, TRAY - need.length))], rand);
  let id = 0;
  return {
    kind: from || kind === "gap" ? kind : "spell",
    dish: d,
    shelf: [],
    tiles: [
      ...placed.flatMap((unit, slot) => (unit ? [{ id: id++, unit, slot, fixed: !from }] : [])),
      ...tray.map((unit) => ({ id: id++, unit, slot: -1, fixed: false })),
    ],
  };
}

/** One visit to the café: four customers, then a feast. */
export function makeShift(menu: number, first: boolean, tricky: Tricky, monsters: number, rand: Rand = Math.random): Customer[] {
  const kinds: Kind[] = first ? ["gap", "spell", "read", "spell", "feast"] : ["spell", "swap", "read", "swap", "feast"];
  if (first && menu > 0) kinds[3] = "swap";
  const used = new Set<string>();
  const guests = shuffle(Array.from({ length: monsters }, (_, i) => i), rand);
  const one = (kind: Order["kind"]) => {
    const d = pick(menu, used, tricky, rand, kind === "swap" ? (o) => neighbours(o).length > 0 : undefined) ?? pick(menu, used, tricky, rand)!;
    return makeOrder(kind, d, menu, tricky, rand);
  };
  return kinds.map((kind, i) => ({
    monster: guests[i % guests.length],
    kind,
    orders: kind === "feast" ? [one("gap"), one("spell"), one("spell")] : [one(kind)],
  }));
}

/** Put a tile in the word: in `slot` if given, otherwise the first empty place. Whatever was there goes back. */
export function place(tiles: Tile[], id: number, size: number, slot = -1): Tile[] {
  const to = slot >= 0 ? slot : Array.from({ length: size }, (_, i) => i).find((i) => !tiles.some((t) => t.slot === i)) ?? -1;
  const tile = tiles.find((t) => t.id === id);
  if (!tile || tile.fixed || to < 0 || to >= size || tiles.some((t) => t.slot === to && t.fixed)) return tiles;
  return tiles.map((t) => (t.id === id ? { ...t, slot: to } : t.slot === to ? { ...t, slot: tile.slot } : t));
}
export const takeOut = (tiles: Tile[], id: number) => tiles.map((t) => (t.id === id && !t.fixed ? { ...t, slot: -1 } : t));
export const inPot = (tiles: Tile[]) => tiles.filter((t) => t.slot >= 0).sort((a, b) => a.slot - b.slot);

/** What comes out of the pot. */
export type Cooked =
  | { is: "dish"; word: string; dish: Dish }
  /** A real word, but nothing we can cook. */
  | { is: "word"; word: string }
  /** Not a word. `say` is false for anything better not read out. */
  | { is: "goo"; word: string; say: boolean };
export function cook(units: Unit[]): Cooked {
  const word = units.join("");
  const d = dish(word);
  if (d) return { is: "dish", word, dish: d };
  return isReal(word) ? { is: "word", word } : { is: "goo", word, say: !isRude(word) && /[aeiouy]/.test(word) };
}

/** After a wrong dish, right letters stay and wrong ones hop back to the tray. */
export const keepRight = (tiles: Tile[], d: Dish) => tiles.map((t) => (t.slot >= 0 && d.units[t.slot] !== t.unit ? { ...t, slot: -1 } : t));

/** The next tile to use, for when somebody is stuck. */
export function hint(tiles: Tile[], d: Dish): number {
  for (const [i, u] of d.units.entries()) {
    const there = tiles.find((t) => t.slot === i);
    if (there?.unit === u) continue;
    if (there) return there.id;
    return tiles.find((t) => t.slot < 0 && t.unit === u)?.id ?? -1;
  }
  return -1;
}

/** Remember which sounds went wrong, and forget them as they go right. */
export function learn(tricky: Tricky, d: Dish, units: Unit[]): Tricky {
  const next = { ...tricky };
  d.units.forEach((u, i) => {
    const n = Math.max(0, Math.min(5, (next[u] ?? 0) + (units[i] === u ? -0.5 : 1)));
    if (n) next[u] = n;
    else delete next[u];
  });
  return next;
}

export const menuCount = MENUS.length;
