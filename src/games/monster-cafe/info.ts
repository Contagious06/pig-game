import type { GameInfo } from "../types";
import cover from "./cover.jpg";

export const info: GameInfo = {
  slug: "monster-cafe",
  title: "Monster Café",
  about: "Spell words to cook silly food for hungry monsters. Whatever you spell, they get!",
  types: ["Word"],
  players: { min: 1, max: 2 },
  age: 4,
  cover,
};
