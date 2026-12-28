import { useSyncExternalStore } from "react";
import { parseLevel, type Level } from "./level";
import { DEFAULT_LOOKS, WARDROBE, type Look } from "./sprites";

export interface Settings {
  music: number;
  sound: number;
  voice: number;
  /** Whether words are read aloud. */
  speak: boolean;
  /** The chosen speaking voice, or "" to pick one automatically. */
  speaker: string;
  easy: boolean;
  autoRun: boolean;
  calm: boolean;
  rumble: boolean;
}
export interface LevelRecord {
  wellies: number;
  rainbow: number;
}
export interface Save {
  hearts: number;
  owned: string[];
  looks: Record<string, Look>;
  levels: Record<string, LevelRecord>;
  custom: Level[];
  settings: Settings;
}

const KEY = "pig-splash";
const FRESH: Save = {
  hearts: 0,
  owned: [],
  looks: DEFAULT_LOOKS,
  levels: {},
  custom: [],
  settings: { music: 0.7, sound: 0.9, voice: 0.8, speak: false, speaker: "", easy: false, autoRun: false, calm: false, rumble: true },
};

let state: Save | null = null;
const listeners = new Set<() => void>();
const num = (v: unknown, or: number, min = 0, max = 1) => (typeof v === "number" && Number.isFinite(v) ? Math.max(min, Math.min(max, v)) : or);

/** Read the save, repairing anything missing or damaged rather than losing the rest. */
function load(): Save {
  let raw: Partial<Save> = {};
  try {
    raw = (JSON.parse(localStorage.getItem(KEY) ?? "{}") as Partial<Save>) ?? {};
  } catch {
    // Unreadable save or storage turned off: start fresh.
  }
  const s = (raw.settings ?? {}) as Partial<Settings>;
  const f = FRESH.settings;
  const looks: Record<string, Look> = {};
  for (const [id, base] of Object.entries(DEFAULT_LOOKS)) {
    const l = (raw.looks?.[id] ?? {}) as Partial<Look>;
    const ok = (part: keyof Look) => (WARDROBE[part].some((x) => x.id === l[part]) ? (l[part] as string) : base[part]);
    looks[id] = { hat: ok("hat"), outfit: ok("outfit"), trail: ok("trail") };
  }
  const levels: Record<string, LevelRecord> = {};
  for (const [id, r] of Object.entries(raw.levels ?? {})) levels[id] = { wellies: num(r?.wellies, 0, 0, 99), rainbow: num(r?.rainbow, 0) };
  return {
    hearts: Math.floor(num(raw.hearts, 0, 0, 1e6)),
    owned: Array.isArray(raw.owned) ? raw.owned.filter((x) => typeof x === "string") : [],
    looks,
    levels,
    custom: Array.isArray(raw.custom) ? raw.custom.map(parseLevel).filter((l): l is Level => !!l) : [],
    settings: {
      music: num(s.music, f.music), sound: num(s.sound, f.sound), voice: num(s.voice, f.voice),
      speak: s.speak === true, speaker: typeof s.speaker === "string" ? s.speaker : f.speaker,
      easy: !!s.easy, autoRun: !!s.autoRun, calm: !!s.calm, rumble: s.rumble !== false,
    },
  };
}

export const getSave = (): Save => (state ??= load());

/** Returns false when the browser would not store it, for example when storage is full. */
export function updateSave(change: (s: Save) => Partial<Save>): boolean {
  const s = getSave();
  state = { ...s, ...change(s) };
  listeners.forEach((f) => f());
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function useSave(): Save {
  return useSyncExternalStore(
    (f) => {
      listeners.add(f);
      return () => listeners.delete(f);
    },
    getSave,
    () => FRESH,
  );
}

export const owns = (s: Save, part: keyof Look, id: string) =>
  s.owned.includes(`${part}:${id}`) || WARDROBE[part].some((w) => w.id === id && w.price === 0);
