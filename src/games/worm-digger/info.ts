import type { GameInfo } from "../types";
import cover from "./cover.jpg";

export const info: GameInfo = {
  slug: "worm-digger",
  title: "Worm Digger",
  about: "Dig, swing, fly and solve puzzles to bring the lost baby worms home. Friends can help!",
  types: ["Platformer", "Puzzle"],
  players: { min: 1, max: 4 },
  age: 6,
  cover,
};
