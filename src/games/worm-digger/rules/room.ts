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
/** Moving belts, carrying things right or left. */
export const BELT_R = 8;
export const BELT_L = 9;
/** Crumbles soon after something stands on it, and grows back. */
export const COOKIE = 10;
/** Too hard to dig, but sticky enough to climb. */
export const HONEY = 11;
/** Comes and goes when a flip bell is hit. */
export const FLIP = 12;
/** Can be dug, but pours down into any gap. */
export const SAND = 13;
/** Spring water, which flows downhill and harms nobody. */
export const STREAM = 14;
/** Only a boom berry breaks it. */
export const CRACKED = 15;
/** Can be dug, but soon grows back. */
export const MOSS = 16;
/** Only the mole chews through it. */
export const CLAY = 17;
export const DIGGABLE = [DIRT, SAND, MOSS];

export interface Spot {
  x: number;
  y: number;
}
/** Green comes from ringing the bells in the right order. */
export type Power = "red" | "blue" | "gold" | "green";
export type Tool = "axe" | "rope" | "rocket";
export type Tip = "move" | "jump" | "dig" | "climb" | "chop" | "swing" | "fly" | "dash" | "swim" | "ring" | "carry" | "flip" | "turn";
export type Theme = "garden" | "meadow" | "timber" | "caves" | "ridge" | "party" | "frost" | "bay" | "hive" | "moon" | "burrow"
  | "toys" | "cookie" | "honey" | "kite" | "neon" | "geyser" | "harvest" | "circus" | "mirror" | "castle" | "den"
  | "mine" | "dune" | "spring" | "boom" | "moss" | "mole" | "sunbeam" | "feather" | "treasure" | "bigdig" | "deep";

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
 *   E beetle that walks back and forth    U U and V V pairs of magic holes
 *   O boulder   M mushroom   F glow flower   r ring   T tree   Z zoom berry
 *   > < zoom arrows    p a tunnel to a level    h a hat to wear    q the way to the other burrow
 *   } { belts moving right and left    = cookie that crumbles    Y honey to climb
 *   + flip block, solid at first    - flip block, missing at first    f bell that swaps them
 *   : sand that pours    % moss that grows back    & clay for the mole    Q cracked rock    x boom berry
 *   t spring    , spring water    j bean that water wakes    i water wheel (blue)    y light eye (gold)
 *   / | mirrors, leaning right and left    D mole who chews clay    v feather stone that falls up
 *   k key buried in the dirt
 *   u pumpkin to carry and throw    w the mirror worm, who copies the first player backwards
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
  /** Jets of bubbles that lift worms. A geyser's beat is its seconds on, seconds off, and head start. */
  vents?: { at: [number, number]; tall: number; by?: Power; beat?: [number, number, number] }[];
  /** Wind pushes worms sideways, in pixels a second. It starts with one colour or stops with another. */
  winds?: { at: [number, number]; size: [number, number]; push: number; by?: Power; stop?: Power }[];
  /** All belts turn around while this colour is on. */
  beltBy?: Power;
  /** Two pans, by their left ends. The heavier one sinks by `drop` tiles and the other rises. */
  scales?: { pans: [[number, number], [number, number]]; drop: number; wide?: number }[];
  /** Levers of these colours switch themselves off after this many seconds. */
  timed?: Partial<Record<Power, number>>;
  /** The order to ring the bells in, and where the sign showing it stands. */
  song?: { notes: string; sign: [number, number] };
  /** 1 is normal. Less makes jumps high and floaty. */
  gravity?: number;
  /** How tall each bean grows, in tiles, in reading order. */
  beans?: number[];
  /** Sunbeams: where each starts, and the way it shines. */
  beams?: { at: [number, number]; dir: [number, number] }[];
  /** Keys are out of sight, and the worm's nose tingles near them. */
  sniff?: boolean;
  /** How many keys the locked door needs. */
  locks?: number;
  /** Morris the mole fills the door that needs all three colours. */
  mole?: boolean;
  /** The same, for Dot the dragon. */
  dragon?: boolean;
  /** The same, for Boris the badger. */
  badger?: boolean;
}

export interface Level {
  name: string;
  theme: Theme;
  rooms: RoomPlan[];
}

export interface Room extends Omit<RoomPlan, "map"> {
  cells: Uint8Array;
  /** Where each character stands, in reading order. */
  at: Record<string, Spot[]>;
}

const KINDS: Record<string, number> = {
  "#": DIRT, c: DIRT, G: DIRT, X: STONE, R: ROOT, C: CRYSTAL, "~": WATER, I: ICE, H: DOOR, a: DOOR, b: DOOR, d: DOOR, m: DOOR, N: DOOR, n: DOOR, e: DOOR,
  "}": BELT_R, "{": BELT_L, "=": COOKIE, Y: HONEY, "+": FLIP,
  ":": SAND, ",": STREAM, "%": MOSS, "&": CLAY, Q: CRACKED, k: DIRT,
};
export const DOORS: Record<string, Power[]> = { H: [], a: ["red"], b: ["blue"], d: ["gold"], m: ["red", "blue"], N: ["red", "blue", "gold"], n: ["green"], e: ["red", "blue", "green"] };
export const SWITCHES: Record<string, Power> = { 1: "red", 2: "blue", 3: "gold", 4: "red", 5: "blue", 6: "gold", i: "blue", y: "gold" };

export function readRoom({ map, ...plan }: RoomPlan): Room {
  if (map.length !== ROWS / 2) throw new Error(`Room is ${map.length} tiles tall`);
  const room: Room = { ...plan, cells: new Uint8Array(COLS * ROWS), at: {} };
  map.forEach((line, ty) => {
    if (line.length !== COLS / 2) throw new Error(`Row ${ty} is ${line.length} tiles wide: ${line}`);
    [...line].forEach((ch, tx) => {
      // Things floating in a pool have water around them, not a pocket of air.
      const sunk = ch !== "." && [line[tx - 1], line[tx + 1], map[ty - 1]?.[tx]].includes("~");
      // A buried key is hidden in whatever is beside it.
      const kind = ch === "k" ? KINDS[line[tx - 1]] ?? DIRT : KINDS[ch] ?? (sunk ? WATER : AIR);
      for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) room.cells[(ty * 2 + dy) * COLS + tx * 2 + dx] = kind;
      if (!".#X~I}{Y:,%&".includes(ch)) (room.at[ch] ??= []).push({ x: tx * TILE + 8, y: ty * TILE + 8 });
    });
  });
  // Tunnels count along the bottom, then back along the top, the way worms walk.
  room.at.p?.sort((a, b) => b.y - a.y || (a.y > ROWS * 4 ? a.x - b.x : b.x - a.x));
  return room;
}
