import { DECOR } from "./view/decor";
import { ALL_SOUNDS, MENUS, dish } from "./rules/words";
import type { Tricky } from "./rules/shift";

/** What is remembered on this device between visits. */
export interface Save {
  /** On from the start: this game is about hearing words. */
  voice: boolean;
  voiceName: string;
  music: boolean;
  sound: boolean;
  chefs: 1 | 2;
  /** Menus finished in a row from the start. */
  done: number;
  /** Everything ever cooked. */
  found: string[];
  decor: string[];
  tricky: Tricky;
}
const KEY = "monster-cafe";

export function readSave(text: string | null): Save {
  let raw: Record<string, unknown> = {};
  try {
    const got: unknown = JSON.parse(text ?? "{}");
    if (got && typeof got === "object") raw = got as Record<string, unknown>;
  } catch {
    // Damaged: start fresh.
  }
  const words = (v: unknown, ok: (w: string) => boolean) => (Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === "string" && ok(x)))] : []);
  const tricky: Tricky = {};
  if (raw.tricky && typeof raw.tricky === "object") {
    for (const [u, n] of Object.entries(raw.tricky)) if (ALL_SOUNDS.includes(u) && typeof n === "number" && n > 0) tricky[u] = Math.min(5, n);
  }
  return {
    voice: raw.voice !== false,
    voiceName: typeof raw.voiceName === "string" ? raw.voiceName : "",
    music: raw.music !== false,
    sound: raw.sound !== false,
    chefs: raw.chefs === 2 ? 2 : 1,
    done: typeof raw.done === "number" && Number.isFinite(raw.done) ? Math.max(0, Math.min(MENUS.length, Math.floor(raw.done))) : 0,
    found: words(raw.found, (w) => !!dish(w)),
    decor: words(raw.decor, (d) => Object.hasOwn(DECOR, d)),
    tricky,
  };
}
export function loadSave(): Save {
  try {
    return readSave(localStorage.getItem(KEY));
  } catch {
    return readSave(null);
  }
}
export function storeSave(save: Save) {
  try {
    localStorage.setItem(KEY, JSON.stringify(save));
  } catch {
    // It still works, but is forgotten when the page closes.
  }
}
