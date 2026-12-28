import { PLACES } from "./rules/course";
import { DYES, EXTRAS, newKit, PAPERS, PATTERNS, TIPS, TRAILS, WINGS, type Kit } from "./rules/craft";
import { PLANES } from "./rules/planes";
import { starsFor } from "./rules/goals";

export interface Best {
  distance: number;
  /** x, y and angle ten times a second, to race against. */
  ghost: number[];
  /** The layout it was flown on. If the place has changed since, the ghost is left out. */
  layout?: number;
}
/** What is remembered on this device between visits. */
export interface Save {
  sound: boolean;
  /** Read messages aloud. Off until somebody turns it on. */
  read: boolean;
  voice: string;
  easy: boolean;
  /** The best flight alone in each place, by its id. */
  best: Record<string, Best>;
  /** The best distance with each plane. */
  planes: number[];
  /** Finished goals, such as "hallway:loop1". */
  goals: string[];
  /** What each plane is made from, by its number. */
  kits: Record<number, Kit>;
  /** The plane last flown. */
  last: number;
  daily: { day: number; distance: number; ghost: number[] } | null;
  flights: number;
}
const KEY = "fold-and-fly";
const num = (v: unknown, most = 1e5) => (typeof v === "number" && Number.isFinite(v) ? Math.max(0, Math.min(most, v)) : 0);
const path = (v: unknown) => (Array.isArray(v) && v.every((n) => typeof n === "number") ? (v as number[]) : []);

const one = (list: { id: string }[], v: unknown) => list.find((p) => p.id === v)?.id ?? list[0].id;
function readKit(raw: unknown): Kit {
  const v = (raw && typeof raw === "object" ? raw : {}) as Partial<Kit>;
  return { paper: one(PAPERS, v.paper), wings: one(WINGS, v.wings), tips: one(TIPS, v.tips), extra: one(EXTRAS, v.extra), trail: one(TRAILS, v.trail), colour: Math.floor(num(v.colour, DYES.length - 1)), pattern: PATTERNS.find((p) => p === v.pattern) ?? newKit().pattern };
}

export function loadSave(): Save {
  let raw: Partial<Save> = {};
  try {
    raw = (JSON.parse(localStorage.getItem(KEY) ?? "{}") as Partial<Save> | null) ?? {};
  } catch {
    // Storage is off or damaged: start fresh.
  }
  const best: Save["best"] = {};
  for (const { id, layout } of PLACES) if (raw.best?.[id]) best[id] = { distance: num(raw.best[id].distance), ghost: raw.best[id].layout === layout ? path(raw.best[id].ghost) : [], layout };
  return {
    sound: raw.sound !== false,
    read: raw.read === true,
    voice: typeof raw.voice === "string" ? raw.voice : "",
    easy: raw.easy === true,
    best,
    planes: Array.from(PLANES, (_, i) => num(Array.isArray(raw.planes) ? raw.planes[i] : 0)),
    goals: Array.isArray(raw.goals) ? [...new Set(raw.goals.filter((g) => typeof g === "string"))] : [],
    kits: Object.fromEntries(PLANES.flatMap((_, i) => (raw.kits?.[i] ? [[i, readKit(raw.kits[i])]] : []))),
    last: Math.floor(num(raw.last, PLANES.length - 1)),
    daily: raw.daily && typeof raw.daily === "object" ? { day: num(raw.daily.day, 1e9), distance: num(raw.daily.distance), ghost: path(raw.daily.ghost) } : null,
    flights: num(raw.flights, 1e9),
  };
}
export function storeSave(save: Save) {
  try {
    localStorage.setItem(KEY, JSON.stringify(save));
  } catch {
    // It still works, but is forgotten when the page closes.
  }
}

export const starsIn = (save: Save, place: number) => starsFor(place, save.best[PLACES[place].id]?.distance ?? 0);
export const goalsIn = (save: Save, place: number) => save.goals.filter((g) => g.startsWith(`${PLACES[place].id}:`)).length;
/** Stars and goals together unlock papers, extras and trails. */
export const points = (save: Save) => PLACES.reduce((n, _, i) => n + starsIn(save, i) + goalsIn(save, i), 0);
/** Any two stars or goals in one place open the next. */
export const isOpen = (save: Save, place: number) => place === 0 || starsIn(save, place - 1) + goalsIn(save, place - 1) >= 2;
