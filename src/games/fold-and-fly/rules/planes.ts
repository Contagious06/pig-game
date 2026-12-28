import { fold, LONG, newSheet, WIDE, type Fold, type Layer, type P } from "./origami";

/** How a plane flies. Everything is about 1 unless it says otherwise. */
export interface Traits {
  launch: number;
  drag: number;
  sink: number;
  turn: number;
  /** How much fans, warm air and lanterns push it. */
  lift: number;
  /** The speed gained by pulling out of a dive. */
  swoop: number;
  /** The slowest it flies, in metres a second. */
  stall: number;
  /** Speed kept while skimming. */
  skim: number;
  /** Speed gained from a loop, in metres a second. */
  loop: number;
  /** Speed kept after a bump. */
  tough: number;
  /** How long boosts and bird tows last. */
  boost: number;
  /** How far away it can catch things. */
  reach: number;
  /** How far it goes before the paper gets tired. This decides distance more than anything. */
  stamina: number;
  /** How fast rain soaks in. */
  soak: number;
  /** Extra from a perfect throw. */
  gold: number;
  /** Puffs at the start, and bounces off the ground. */
  puffs: number;
  bounces: number;
}
export interface Plane {
  name: string;
  best: string;
  /** The one thing it does better than any other. */
  special: string;
  /** From 1, easy, to 3, tricky. */
  hard: 1 | 2 | 3;
  folds: Fold[];
  /** The crease where the right wing meets the body. */
  keel: [P, P];
  /** How far the wings tilt up. */
  tilt: number;
  traits: Traits;
}
const base: Traits = { launch: 1, drag: 1, sink: 1, turn: 1, lift: 1, swoop: 1, stall: 4.5, skim: 1, loop: 1, tough: 1, boost: 1, reach: 1, stamina: 1, soak: 1, gold: 1, puffs: 3, bounces: 1 };

const corners = (y = 0): Fold => ({ a: [0, y], b: [WIDE, y + WIDE], from: [WIDE, y], both: true });
const down = (y: number): Fold => ({ a: [-WIDE, y], b: [WIDE, y], from: [0, y - 5] });
const edges = (a: P, b: P, from: P): Fold => ({ a, b, from, both: true });
/** Tucks up the little point left by an earlier fold. */
const lock = (y: number, only: number): Fold => ({ a: [-WIDE, y], b: [WIDE, y], from: [0, y + 5], only });

export const PLANES: Plane[] = [
  {
    name: "Dart", best: "A quick all-rounder", special: "Good at everything, bad at nothing", hard: 1,
    folds: [corners(), edges([0, 0], [123, LONG], [WIDE, 200])],
    keel: [[6, 0], [34, LONG]], tilt: 0.16,
    traits: { ...base, launch: 1.06, drag: 0.94, sink: 1.04, turn: 1.08, swoop: 1.05 },
  },
  {
    name: "Arrow", best: "Speed", special: "Perfect throws fly out much faster", hard: 3,
    folds: [corners(), edges([0, 0], [123, LONG], [WIDE, 200]), edges([0, 0], [59, LONG], [90, 250])],
    keel: [[4, 0], [18, LONG]], tilt: 0.3,
    traits: { ...base, stamina: 1.17, launch: 1.16, drag: 0.74, sink: 1.5, turn: 0.82, lift: 0.75, swoop: 1.1, stall: 5.6, gold: 1.18 },
  },
  {
    name: "Swift", best: "Deep swoops", special: "Swoops give far more speed", hard: 2,
    folds: [corners(), edges([0, 0], [WIDE, 170], [WIDE, 150]), edges([40, LONG], [WIDE, 235], [WIDE, LONG])],
    keel: [[8, 0], [28, LONG]], tilt: 0.1,
    traits: { ...base, stamina: 1.05, drag: 1.02, sink: 1.1, turn: 1.12, swoop: 1.5, stall: 5 },
  },
  {
    name: "Albatross", best: "Long, calm glides", special: "Loses height more slowly than any other", hard: 1,
    folds: [edges([20, 0], [WIDE, 205], [WIDE, 0]), down(75), edges([0, 75], [87, 162], [51, 75])],
    keel: [[5, 75], [28, LONG]], tilt: 0.12,
    traits: { ...base, stamina: 1.25, launch: 0.94, drag: 0.95, sink: 0.62, turn: 0.72, swoop: 0.85, stall: 4 },
  },
  {
    name: "Bumblebee", best: "Loop after loop", special: "Loops add a burst of speed", hard: 2,
    folds: [corners(), down(100), edges([28, 100], [WIDE, 180], [WIDE, 100]), lock(178, 1)],
    keel: [[20, 100], [30, LONG]], tilt: 0.08,
    traits: { ...base, stamina: 0.95, drag: 1.06, sink: 1.08, turn: 1.5, stall: 4.3, loop: 5.5 },
  },
  {
    name: "Puffin", best: "Puffing along", special: "Starts with six puffs", hard: 1,
    folds: [down(100), corners(100), down(125)],
    keel: [[16, 125], [26, LONG]], tilt: 0.1,
    traits: { ...base, stamina: 0.9, launch: 0.96, drag: 1.12, sink: 1.05, turn: 1.1, puffs: 6 },
  },
  {
    name: "Moth", best: "Riding warm air", special: "Fans and warm air lift it far higher", hard: 1,
    folds: [corners(), down(60)],
    keel: [[14, 60], [22, LONG]], tilt: 0.1,
    traits: { ...base, stamina: 0.85, launch: 0.92, drag: 1.1, sink: 0.84, lift: 1.7, stall: 4.1 },
  },
  {
    name: "Cloud", best: "First flights", special: "Almost never stalls", hard: 1,
    folds: [down(37), down(74), down(111)],
    keel: [[20, 111], [20, LONG]], tilt: 0.06,
    traits: { ...base, stamina: 0.82, launch: 0.88, drag: 1.12, sink: 0.78, lift: 1.25, swoop: 0.9, stall: 2.6 },
  },
  {
    name: "Stingray", best: "Skimming the ground", special: "Skimming speeds it up", hard: 3,
    folds: [edges([0, 0], [WIDE, 70], [WIDE, 0]), edges([0, 0], [WIDE, 140], [WIDE, 100]), down(30)],
    keel: [[12, 30], [16, LONG]], tilt: 0.04,
    traits: { ...base, stamina: 1.1, drag: 1, sink: 0.95, turn: 0.95, skim: -1.6, lift: 0.9 },
  },
  {
    name: "Hammerhead", best: "Bumping through", special: "Shrugs off bumps, and bounces three times", hard: 1,
    folds: [down(50), corners(50), down(95), edges([18, 95], [WIDE, 190], [60, 95])],
    keel: [[15, 95], [28, LONG]], tilt: 0.12,
    traits: { ...base, stamina: 1.15, launch: 1.1, drag: 0.9, sink: 1.2, turn: 0.9, lift: 0.85, tough: 1.55, bounces: 3 },
  },
  {
    name: "Hawk", best: "Catching everything", special: "Catches things from further away, and boosts last longer", hard: 2,
    folds: [corners(), down(138), corners(138), lock(246, 1)],
    keel: [[10, 138], [24, LONG]], tilt: 0.14,
    traits: { ...base, stamina: 0.85, drag: 1.05, sink: 0.92, boost: 1.45, reach: 1.5 },
  },
  {
    name: "Firefly", best: "Tight turns", special: "Turns on the spot", hard: 3,
    folds: [edges([75, 0], [75, LONG], [WIDE, 150]), edges([0, 0], [75, 75], [75, 0]), down(45)],
    keel: [[14, 45], [18, LONG]], tilt: 0.18,
    traits: { ...base, stamina: 0.95, launch: 1.04, drag: 0.92, sink: 1.18, turn: 1.95, stall: 4.6, loop: 2 },
  },
];

/** How the paper lies once it is folded but still flat, nose at the top. */
export const flatPlane = (id: number): Layer[] => PLANES[id].folds.reduce((layers, f, i) => fold(layers, f, i), newSheet());
