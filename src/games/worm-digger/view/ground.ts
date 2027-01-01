import { AIR, BELT_L, BELT_R, CELL, CLAY, COLS, COOKIE, CRACKED, CRYSTAL, DIRT, DOOR, FLIP, HONEY, ICE, MOSS, ROOM_H, ROOM_W, ROOT, ROWS, SAND, STONE, STREAM, WATER, type Theme } from "../rules/room";
import type { World } from "../rules/world";
import { sheet, speck, type Ctx } from "./pixels";

const rgb = (hex: string, k = 1) => {
  const n = parseInt(hex, 16);
  const f = (v: number) => Math.min(255, Math.round((v & 255) * k));
  return ((255 << 24) | (f(n) << 16) | (f(n >> 8) << 8) | f(n >> 16)) >>> 0;
};
/** Dirt near the top and deep down, its lit edge, grass from light to dark, and the back wall of tunnels. */
const LOOKS: Record<Theme, { dirt: [string, string, string, string]; edge: string; line: string; grass: [string, string, string]; hole: string }> = {
  garden: { dirt: ["b06a3b", "a35f35", "93532f", "82482b"], edge: "cc8650", line: "57291f", grass: ["9be04f", "6cc344", "3f9b45"], hole: "44212a" },
  meadow: { dirt: ["b5734f", "a56249", "935244", "80443e"], edge: "d9936a", line: "552a33", grass: ["7ff0b0", "45cf95", "239a80"], hole: "43213a" },
  timber: { dirt: ["95603c", "865335", "744630", "633a2a"], edge: "b97c4c", line: "40221f", grass: ["ffc04d", "ec9235", "bd5f2d"], hole: "351d22" },
  caves: { dirt: ["6d5aa6", "5f4d97", "524287", "463876"], edge: "8f7bcb", line: "271c4d", grass: ["7de3d0", "49b7b4", "2c8a94"], hole: "231a45" },
  ridge: { dirt: ["c96a4a", "b95a45", "a54c42", "8f3f3e"], edge: "ea9062", line: "5b2230", grass: ["ffe08a", "f0bb5b", "cf8a43"], hole: "4c1e33" },
  party: { dirt: ["6b4a7c", "5d4070", "503663", "432d56"], edge: "8d66a0", line: "271939", grass: ["66d9a8", "3aa98a", "277d74"], hole: "26183a" },
  den: { dirt: ["3f6f86", "376377", "2e5467", "264656"], edge: "5f9db3", line: "142a3a", grass: ["ffd98a", "f0a65c", "c2703f"], hole: "152a38" },
  toys: { dirt: ["c9785a", "b96a50", "a65c48", "904e40"], edge: "eb9d78", line: "5a2b2f", grass: ["ffe27a", "ffb93c", "e0862c"], hole: "4a2530" },
  cookie: { dirt: ["a8683e", "985b37", "864d30", "733f29"], edge: "cf8c55", line: "4a2519", grass: ["fff3f7", "ffc4d8", "f291b4"], hole: "3d1f20" },
  honey: { dirt: ["a8743a", "996734", "87582e", "734928"], edge: "cf9a50", line: "4d2f18", grass: ["e6f07a", "b4d04a", "7f9f30"], hole: "402a1a" },
  kite: { dirt: ["a98a5e", "9a7b53", "876a48", "735a3e"], edge: "cdb07e", line: "4a3726", grass: ["c8f58c", "8fd965", "559f4b"], hole: "3c2f2a" },
  neon: { dirt: ["4b4480", "413a72", "373162", "2d2852"], edge: "7468b5", line: "1a1638", grass: ["8affea", "3fd6d0", "2590a8"], hole: "191532" },
  geyser: { dirt: ["9a8478", "8b756b", "79645d", "665350"], edge: "bda598", line: "3f302f", grass: ["ffe9a0", "e8b85c", "b87d3c"], hole: "332728" },
  harvest: { dirt: ["8a5a3a", "7b4e33", "6b422c", "5a3626"], edge: "b07a50", line: "38201a", grass: ["e8d45c", "c9a53a", "93762a"], hole: "2f1c1c" },
  circus: { dirt: ["b5654f", "a55a48", "924d40", "7d4138"], edge: "d98c70", line: "4f2428", grass: ["a6ec6c", "6cc75a", "3f9650"], hole: "421f2a" },
  mirror: { dirt: ["6f86b8", "6278a9", "546898", "475884"], edge: "9db4e0", line: "28345a", grass: ["d8fff6", "9fe6e0", "62b3c0"], hole: "222c4c" },
  castle: { dirt: ["8d6bb0", "7e5ea0", "6e508e", "5d437a"], edge: "b592d6", line: "341f4c", grass: ["ffd0ec", "f58fc8", "c25a9c"], hole: "2c1b40" },
  deep: { dirt: ["6a4a7c", "5d406e", "4f365f", "422c51"], edge: "9169a8", line: "24132f", grass: ["a6f0c8", "5ccf9a", "2f9a74"], hole: "24162f" },
  mine: { dirt: ["a0694a", "925d41", "805038", "6c432f"], edge: "c98a62", line: "46261d", grass: ["d8d06a", "aaa847", "7a7a34"], hole: "38211f" },
  dune: { dirt: ["b4714a", "a66542", "935838", "7e4a31"], edge: "dc9866", line: "532c20", grass: ["ffe6a0", "f3c56a", "cf9a45"], hole: "45261f" },
  spring: { dirt: ["7c6a4a", "6f5e42", "605139", "504430"], edge: "a8946a", line: "30281c", grass: ["b8f07a", "74cf5a", "3f9b4f"], hole: "292a2a" },
  boom: { dirt: ["a8524a", "984842", "853d3b", "703233"], edge: "d9796a", line: "451c22", grass: ["ffc27a", "ec8f4c", "b9622f"], hole: "3a1822" },
  moss: { dirt: ["7a5f4a", "6d5442", "5e4839", "4e3c30"], edge: "a1836a", line: "2c201b", grass: ["a6e86a", "62bf4f", "348a45"], hole: "222a24" },
  mole: { dirt: ["95603f", "875537", "75492f", "623d28"], edge: "bf855a", line: "3c221a", grass: ["c0ea6c", "88c94f", "539a3f"], hole: "332020" },
  sunbeam: { dirt: ["8f7a4a", "806c41", "6e5d38", "5c4d2f"], edge: "bda468", line: "382d1c", grass: ["fff08a", "e0c94c", "a8953a"], hole: "2c2521" },
  feather: { dirt: ["7e88b4", "707aa6", "606a94", "515a80"], edge: "aab4dc", line: "2c3354", grass: ["e6f0ff", "b8d0f2", "86a4d6"], hole: "262b48" },
  treasure: { dirt: ["c08a4a", "b07d42", "9c6d39", "865c30"], edge: "e6b36c", line: "54371d", grass: ["b4ec7c", "74c95c", "3f9a52"], hole: "43291d" },
  bigdig: { dirt: ["96553c", "884b35", "76402d", "633526"], edge: "c47a55", line: "3e1f19", grass: ["9be04f", "6cc344", "3f9b45"], hole: "331b20" },
  frost: { dirt: ["7d8fc4", "6d7eb5", "5d6da3", "4f5d90"], edge: "a9bbe6", line: "2c3560", grass: ["ffffff", "e3f1ff", "a9cdf0"], hole: "283055" },
  bay: { dirt: ["dcae6c", "cd9b5d", "b98650", "a37246"], edge: "f3d08e", line: "6b4530", grass: ["fff0b8", "f5d98c", "d9b162"], hole: "4d3438" },
  hive: { dirt: ["c98a35", "b8782e", "a26629", "8a5426"], edge: "eab04f", line: "54301a", grass: ["d8e85c", "a8c43c", "6f8f2f"], hole: "452814" },
  moon: { dirt: ["9c98b8", "8a86a9", "777397", "656184"], edge: "c7c3de", line: "35314f", grass: ["f2efff", "d2cdea", "a5a0c6"], hole: "2a2643" },
  burrow: { dirt: ["a8663f", "9a5a39", "8b4f34", "7b452f"], edge: "cb8954", line: "53281f", grass: ["d9b36a", "c1934f", "a0733d"], hole: "6b3a3a" },
};
const STONE_FACE = rgb("8b8fae");
const STONE_SHADE = rgb("6d7093");
const STONE_LIGHT = rgb("b4b8d0");
const STONE_LINE = rgb("4b4a6e");

/** Paints everything made of cells. Only cells that change are painted again. */
export class Ground {
  readonly c: Ctx = sheet(ROOM_W, ROOM_H);
  private dirt: number[];
  private dark: number[];
  private edge: number;
  private line: number;
  private grass: number[];
  private pebble: number;
  private hole: number;
  private holeDark: number;
  /** Pools in the newer places are one colour all the way down. */
  private deep: boolean;
  constructor(private world: World, theme: Theme) {
    this.deep = !!world.room.at.S || !["garden", "meadow", "timber", "caves", "ridge", "party", "bay", "hive", "burrow"].includes(theme);
    const look = LOOKS[theme];
    this.dirt = look.dirt.map((d) => rgb(d));
    this.dark = look.dirt.map((d) => rgb(d, 0.88));
    this.pebble = rgb(look.edge, 0.95);
    this.edge = rgb(look.edge);
    this.line = rgb(look.line);
    this.grass = look.grass.map((g) => rgb(g));
    this.hole = rgb(look.hole);
    this.holeDark = rgb(look.hole, 0.84);
    this.paint(0, 0, COLS, ROWS);
  }

  repaint(x: number, y: number) {
    const cx = Math.max(0, Math.floor(x / CELL) - 1);
    const cy = Math.max(0, Math.floor(y / CELL) - 1);
    this.paint(cx, cy, Math.min(COLS, cx + 3), Math.min(ROWS, cy + 3));
  }
  private paint(cx0: number, cy0: number, cx1: number, cy1: number) {
    const w = (cx1 - cx0) * CELL;
    const h = (cy1 - cy0) * CELL;
    const image = this.c.createImageData(w, h);
    const out = new Uint32Array(image.data.buffer);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) out[j * w + i] = this.pixel(cx0 * CELL + i, cy0 * CELL + j);
    this.c.putImageData(image, cx0 * CELL, cy0 * CELL);
  }

  private pixel(x: number, y: number): number {
    const cx = x >> 3;
    const cy = y >> 3;
    const kind = this.world.cell(cx, cy);
    // The pits under a pair of scales are dark too, though they are open at the top.
    const pit = this.world.scales.length > 0 && cy >= 20 && this.world.cell(cx, 22) !== WATER && this.world.cell(cx, 20) === AIR;
    const under = pit || this.world.underground(x, y);
    // Tunnels and caves have a dark back wall; open sky stays clear.
    const back = !under ? 0 : speck(x >> 2, y >> 1, 4) > 0.86 ? this.holeDark : this.hole;
    if (kind === WATER && this.deep) return speck(x >> 3, y >> 2, 5) > 0.88 ? rgb("3f93cc") : rgb("3a8ac4");
    // Belts, cookies, flip blocks, sand and streams are drawn by the view, because they move.
    if ([AIR, SAND, STREAM, DOOR, WATER, BELT_L, BELT_R, COOKIE, FLIP].includes(kind)) return back;

    // How far this pixel is from open air on each side, up to one cell.
    const open = (dx: number, dy: number) => [AIR, WATER].includes(this.world.cell(cx + dx, cy + dy));
    const u = x & 7;
    const v = y & 7;
    const left = open(-1, 0) ? u : 9;
    const right = open(1, 0) ? 7 - u : 9;
    const over = open(0, -1) ? v : 9;
    const below = open(0, 1) ? 7 - v : 9;
    const side = Math.min(left, right);
    const level = Math.min(over, below);

    if (kind === STONE) {
      const bx = (x + (cy & 1) * 8) & 15;
      if (Math.min(side, level) === 0 || v === 7 || bx === 15) return STONE_LINE;
      if (v === 0 || bx === 0) return STONE_LIGHT;
      return speck(x >> 1, y >> 1, 9) > 0.85 || v === 6 ? STONE_SHADE : STONE_FACE;
    }
    if (kind === CRACKED) {
      // Paler than stone, with jagged cracks right through it.
      if (Math.min(side, level) === 0) return rgb("4f3a3c");
      const zig = Math.abs(((y * 2) % 12) - 6);
      if ((x + zig) % 16 === 5 || (y + Math.abs((x % 10) - 5)) % 16 === 9) return rgb("4f3a3c");
      if ((x + zig) % 16 === 6) return rgb("e6cfc0");
      return speck(x >> 1, y >> 1, 9) > 0.8 ? rgb("a58a84") : rgb("bda39a");
    }
    if (kind === CLAY) {
      // Smooth orange bands.
      if (Math.min(side, level) === 0) return rgb("7a2f1c");
      const band = (y + Math.round(Math.sin(x / 7) * 1.5)) % 8;
      return band === 0 ? rgb("b04a2a") : band < 3 ? rgb("f0a070") : speck(x >> 2, y >> 1, 8) > 0.85 ? rgb("cf683f") : rgb("e07c4e");
    }
    if (kind === MOSS) {
      // Soft and leafy, with little flowers.
      if (Math.min(side, level) === 0) return rgb("1f5a33");
      if (speck(x >> 1, y >> 1, 11) > 0.985) return rgb("ffe9f2");
      const leaf = (x + y * 3 + Math.floor(speck(x >> 2, y >> 2, 7) * 5)) % 6;
      return leaf === 0 ? rgb("2f7d3f") : leaf < 3 ? rgb("7ed957") : rgb("4fb34a");
    }
    if (kind === HONEY) {
      // Thick and shiny, with slow drips down the front.
      if (Math.min(side, level) === 0) return rgb("a85a12");
      const drip = Math.sin(x * 0.9) * 3 + speck(x >> 1, 3, 7) * 6;
      if ((y + Math.round(drip)) % 14 < 2) return rgb("fff0a0");
      return speck(x >> 2, y >> 2, 8) > 0.8 ? rgb("ffd75e") : (x + (y >> 1)) % 9 < 2 ? rgb("e8961e") : rgb("ffb52e");
    }
    if (kind === ICE) {
      if (over < 2) return rgb(over ? "e8fbff" : "ffffff");
      if (Math.min(side, below) === 0) return rgb("5fa8d8");
      const shine = (x + y) % 22;
      return shine < 2 ? rgb("ffffff") : shine < 5 ? rgb("c9f1ff") : speck(x >> 2, y >> 2, 8) > 0.8 ? rgb("7fc8ee") : rgb("9bdcf7");
    }
    if (kind === ROOT) {
      // Tangled strands with gaps you can see through.
      const a = Math.abs(((x + Math.round(Math.sin(y / 5) * 3)) % 9) - 4);
      const b = Math.abs(((y + Math.round(Math.sin(x / 4) * 3)) % 11) - 5);
      if (a > 1 && b > 1) return a === 4 && b === 5 ? rgb("7da344") : back || rgb("3a2418");
      return a === 0 || b === 0 ? rgb("c79257") : rgb("7a4a2a");
    }
    if (kind === CRYSTAL) {
      if (Math.min(side, level) === 0) return rgb("e9d6ff");
      const facet = (x + y * 2) % 16;
      return facet < 2 ? rgb("ffffff") : facet < 7 ? rgb("c99bff") : facet < 12 ? rgb("a56df2") : rgb("8450d6");
    }
    // Round the corners off where two sides are open.
    if (side + level < 3) return under ? this.hole : 0;
    const turf = over < 9 && !this.world.underground(x, y - CELL);
    if (turf) {
      const blade = 3 + Math.floor(speck(x, cy, 2) * 3);
      if (over <= blade) return over === 0 ? this.grass[0] : over === blade ? this.grass[2] : this.grass[1];
    }
    const edge = Math.min(side, level, side + level - 2);
    if (edge === 0) return this.line;
    if (over === 1 || (edge === 1 && left < 9)) return this.edge;
    const deep = Math.min(3, Math.floor((y + speck(x >> 2, y >> 2, 6) * 26) / 88));
    if (speck(x >> 1, y >> 1, 1) > 0.987) return this.pebble;
    return speck(x >> 2, y >> 1, 3) > 0.72 ? this.dark[deep] : this.dirt[deep];
  }
}
