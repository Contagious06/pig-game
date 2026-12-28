import type { StaticImageData } from "next/image";

/** The kinds of game the root page can filter by. Add to this list as needed. */
export const GAME_TYPES = ["Platformer", "Puzzle", "Racing", "Arcade", "Word", "Creative"] as const;
export type GameType = (typeof GAME_TYPES)[number];

/** What the root page knows about a game. */
export interface GameInfo {
  /** The game's address and folder name: "pig-splash" lives at /pig-splash. */
  slug: string;
  title: string;
  about: string;
  types: GameType[];
  /** How many can play on one screen. */
  players: { min: number; max: number };
  /** The youngest age it suits. */
  age: number;
  /** Wide picture for the card, 16:10. */
  cover: StaticImageData;
}
