/** Hats won with gems, in the order they are won. Each one changes what a worm can do. */
export const PRIZES = [
  { hat: "crown", name: "Crown", does: "Crumbs fly to you" },
  { hat: "pot", name: "Flower pot", does: "Start every room with leaves" },
  { hat: "viking", name: "Viking hat", does: "Dig faster" },
  { hat: "wizard", name: "Wizard hat", does: "Hold jump to float down" },
  { hat: "party", name: "Party hat", does: "Jump higher" },
  { hat: "star", name: "Moon helmet", does: "Jump again in the air" },
  { hat: "bunny", name: "Bunny ears", does: "Run and climb faster" },
  { hat: "pirate", name: "Pirate hat", does: "Push boulders quickly" },
  { hat: "duck", name: "Duck hat", does: "Skip across water" },
  { hat: "sunflower", name: "Sunflower", does: "Light up the dark" },
] as const;
export type Prize = (typeof PRIZES)[number]["hat"];
export const GEMS_PER_HAT = 3;
