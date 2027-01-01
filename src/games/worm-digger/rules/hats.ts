/** Hats won with gems, in the order they are won. Each one changes what a worm can do. */
export const PRIZES = [
  { hat: "crown", name: "Crown", does: "Crumbs fly to you" },
  { hat: "pot", name: "Flower pot", does: "Bounce higher on mushrooms" },
  { hat: "viking", name: "Viking hat", does: "Dig faster" },
  { hat: "wizard", name: "Wizard hat", does: "Hold jump to float down" },
  { hat: "party", name: "Party hat", does: "Jump higher" },
  { hat: "star", name: "Moon helmet", does: "Jump again in the air" },
  { hat: "bunny", name: "Bunny ears", does: "Run and climb faster" },
  { hat: "pirate", name: "Pirate hat", does: "Push boulders quickly" },
  { hat: "duck", name: "Duck hat", does: "Skip across water" },
  { hat: "sunflower", name: "Sunflower", does: "Light up the dark" },
  { hat: "frog", name: "Frog hat", does: "Leap further" },
  { hat: "propeller", name: "Propeller cap", does: "Hold jump to fly for a moment" },
  { hat: "fish", name: "Fish hat", does: "Swim without a snorkel" },
  { hat: "rainbow", name: "Rainbow hat", does: "Run super fast" },
  { hat: "champion", name: "Champion's crown", does: "Jump high, run fast and catch crumbs" },
  { hat: "miner", name: "Miner's helmet", does: "Dig super fast" },
  { hat: "beret", name: "Berry beret", does: "Throw things further" },
  { hat: "galaxy", name: "Galaxy crown", does: "Jump twice, dig fast and bounce high" },
] as const;
export type Prize = (typeof PRIZES)[number]["hat"];
/** The gems needed for each hat: every 3 at first, then every 6 in the second burrow and every 10 in the third. */
export const gemsFor = (i: number) => (i < 10 ? (i + 1) * 3 : i < 15 ? 30 + (i - 9) * 6 : 60 + (i - 14) * 10);
