import type { GameInfo } from "../types";
import cover from "./cover.jpg";

export const info: GameInfo = {
  slug: "pig-splash",
  title: "Pig Splash",
  about: "Run, float and jump in muddle puddles, then build levels of your own.",
  types: ["Platformer", "Creative"],
  players: { min: 1, max: 4 },
  age: 5,
  cover,
};
