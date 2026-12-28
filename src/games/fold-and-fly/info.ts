import type { GameInfo } from "../types";
import cover from "./cover.jpg";

export const info: GameInfo = {
  slug: "fold-and-fly",
  title: "Fold & Fly",
  about: "Pick and customise a paper plane, then swoop, loop and boost to fly the furthest.",
  types: ["Arcade", "Racing"],
  players: { min: 1, max: 4 },
  age: 5,
  cover,
};
