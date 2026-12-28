/** A room is 40 by 22 tiles. Dirt is dug in cells of half a tile. */
export const TILE = 16;
export const CELL = 8;
export const COLS = 80;
export const ROWS = 44;
export const ROOM_W = COLS * CELL;
export const ROOM_H = ROWS * CELL;

export const AIR = 0;
export const DIRT = 1;
export const STONE = 2;
export const ROOT = 3;
export const CRYSTAL = 4;
export const DOOR = 5;
export const WATER = 6;
export const ICE = 7;

export interface Spot {
  x: number;
  y: number;
}
/** Green comes from ringing the bells in the right order. */
export type Power = "red" | "blue" | "gold" | "green";
export type Tool = "axe" | "rope" | "rocket";
export type Tip = "move" | "jump" | "dig" | "climb" | "leaf" | "chop" | "swing" | "fly" | "dash" | "swim" | "ring";
export type Theme = "garden" | "meadow" | "timber" | "caves" | "ridge" | "party" | "frost" | "bay" | "hive" | "moon" | "burrow";

/**
 * One character per tile:
 *   . air   # dirt   X stone   R roots (axe)   C crystal (rocket dash)   ~ water
 *   I ice: boulders slide until something stops them
 *   W worms start    B baby worm, the goal
 *   o crumb in the air    c crumb in the dirt    g gem in the air    G gem in the dirt
 *   K key   H locked door
 *   1 2 3 buttons and 4 5 6 levers: red, blue, gold
 *   a b d doors: red, blue, gold    m needs red and blue    N needs all three
 *   n needs the tune    e needs red, blue and the tune
 *   7 8 9 bells that play a tune, hung where a jump reaches them
 *   A axe   P rope   J rocket pack   L head lamp   S snorkel   (on stands)
 *   s sprout that gives three leaves; without one a room has none
 *   E beetle that walks back and forth    U U and V V pairs of magic holes
 *   O boulder   M mushroom   F glow flower   r ring   T tree   Z zoom berry
 *   > < zoom arrows    p a tunnel to a level    h a hat to wear   (in the burrow)
 */
export interface RoomPlan {
  map: string[];
  /** Said at the start, and in the pause menu. */
  goal: string;
  /** What to do, in order, as map characters. The firefly points to the first one not done. */
  steps: string;
  tips?: Tip[];
  dark?: boolean;
  /** How far a felled tree reaches, in tiles. */
  tree?: number;
  /** Platforms that slide back and forth. Positions are in tiles. */
  movers?: { at: [number, number]; to: [number, number]; wide?: number; log?: boolean; by?: Power }[];
  cannons?: { at: [number, number]; fire: [number, number] }[];
  cart?: { path: [number, number][]; by?: Power };
  /** Jets of bubbles that lift worms. */
  vents?: { at: [number, number]; tall: number; by?: Power }[];
  /** Levers of these colours switch themselves off after this many seconds. */
  timed?: Partial<Record<Power, number>>;
  /** The order to ring the bells in, and where the sign showing it stands. */
  song?: { notes: string; sign: [number, number] };
  /** 1 is normal. Less makes jumps high and floaty. */
  gravity?: number;
  /** Morris the mole fills the door that needs all three colours. */
  mole?: boolean;
}

export interface Room extends Omit<RoomPlan, "map"> {
  cells: Uint8Array;
  /** Where each character stands, in reading order. */
  at: Record<string, Spot[]>;
}

const KINDS: Record<string, number> = {
  "#": DIRT, c: DIRT, G: DIRT, X: STONE, R: ROOT, C: CRYSTAL, "~": WATER, I: ICE, H: DOOR, a: DOOR, b: DOOR, d: DOOR, m: DOOR, N: DOOR, n: DOOR, e: DOOR,
};
export const DOORS: Record<string, Power[]> = { H: [], a: ["red"], b: ["blue"], d: ["gold"], m: ["red", "blue"], N: ["red", "blue", "gold"], n: ["green"], e: ["red", "blue", "green"] };
export const SWITCHES: Record<string, Power> = { 1: "red", 2: "blue", 3: "gold", 4: "red", 5: "blue", 6: "gold" };

export function readRoom({ map, ...plan }: RoomPlan): Room {
  if (map.length !== ROWS / 2) throw new Error(`Room is ${map.length} tiles tall`);
  const room: Room = { ...plan, cells: new Uint8Array(COLS * ROWS), at: {} };
  map.forEach((line, ty) => {
    if (line.length !== COLS / 2) throw new Error(`Row ${ty} is ${line.length} tiles wide: ${line}`);
    [...line].forEach((ch, tx) => {
      // Things floating in a pool have water around them, not a pocket of air.
      const sunk = ch !== "." && [line[tx - 1], line[tx + 1], map[ty - 1]?.[tx]].includes("~");
      const kind = KINDS[ch] ?? (sunk ? WATER : AIR);
      for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) room.cells[(ty * 2 + dy) * COLS + tx * 2 + dx] = kind;
      if (!".#X~I".includes(ch)) (room.at[ch] ??= []).push({ x: tx * TILE + 8, y: ty * TILE + 8 });
    });
  });
  // Tunnels count along the bottom, then back along the top, the way worms walk.
  room.at.p?.sort((a, b) => b.y - a.y || (a.y > ROWS * 4 ? a.x - b.x : b.x - a.x));
  return room;
}
