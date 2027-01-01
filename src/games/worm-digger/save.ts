import { LEVELS } from "./rules/levels";

/** What is remembered on this device between visits. */
export interface Save {
  sound: boolean;
  /** Read the goals aloud. Off until somebody turns it on. */
  read: boolean;
  voice: string;
  /** How many levels have been finished in a row from the start. */
  done: number;
  /** Rooms whose gem has been found, such as "0-2". */
  gems: string[];
  crumbs: number;
  /** The hat each player last wore. */
  hats: string[];
}
const KEY = "worm-digger";

export function loadSave(): Save {
  let raw: Partial<Save> = {};
  try {
    raw = (JSON.parse(localStorage.getItem(KEY) ?? "{}") as Partial<Save> | null) ?? {};
  } catch {
    // Storage is off or damaged: start fresh.
  }
  const words = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);
  const count = (v: unknown, most: number) => (typeof v === "number" && Number.isFinite(v) ? Math.max(0, Math.min(most, Math.floor(v))) : 0);
  return {
    sound: raw.sound !== false,
    read: raw.read === true,
    voice: typeof raw.voice === "string" ? raw.voice : "",
    done: count(raw.done, LEVELS.length),
    gems: [...new Set(words(raw.gems).filter((g) => /^[12]?\d-[0-2]$/.test(g)))],
    crumbs: count(raw.crumbs, 1e6),
    hats: words(raw.hats).slice(0, 4),
  };
}
export function storeSave(save: Save) {
  try {
    localStorage.setItem(KEY, JSON.stringify(save));
  } catch {
    // It still works, but is forgotten when the page closes.
  }
}
