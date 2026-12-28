import { GAME_TYPES, type GameInfo, type GameType } from "@/games/types";

export interface Filter {
  text: string;
  type: GameType | "";
  /** Number of people playing, or 0 for any. */
  players: number;
}
export const NO_FILTER: Filter = { text: "", type: "", players: 0 };

export function filterGames(games: GameInfo[], f: Filter) {
  const words = f.text.toLowerCase().split(/\s+/).filter(Boolean);
  return games.filter((g) => {
    const all = [g.title, g.about, ...g.types].join(" ").toLowerCase();
    return words.every((w) => all.includes(w))
      && (!f.type || g.types.includes(f.type))
      && (!f.players || (f.players >= g.players.min && f.players <= g.players.max));
  });
}

/** The filter is kept in the address, so Back and shared links keep it. */
export function readFilter(query: string): Filter {
  const q = new URLSearchParams(query);
  const players = Number(q.get("players"));
  return {
    text: q.get("q") ?? "",
    type: GAME_TYPES.find((t) => t === q.get("type")) ?? "",
    players: Number.isInteger(players) && players > 0 ? players : 0,
  };
}
export function writeFilter(f: Filter) {
  const q = new URLSearchParams();
  if (f.text) q.set("q", f.text);
  if (f.type) q.set("type", f.type);
  if (f.players) q.set("players", String(f.players));
  return q.size ? `?${q}` : "";
}
