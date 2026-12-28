import { AIR, CELL, COLS, CRYSTAL, DIRT, DOOR, ICE, ROOM_H, ROOM_W, ROOT, ROWS, STONE, WATER, type Theme } from "../rules/room";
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
    this.deep = !!world.room.at.S || theme === "moon" || theme === "frost";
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
    const under = this.world.underground(x, y);
    // Tunnels and caves have a dark back wall; open sky stays clear.
    const back = !under ? 0 : speck(x >> 2, y >> 1, 4) > 0.86 ? this.holeDark : this.hole;
    if (kind === WATER && this.deep) return speck(x >> 3, y >> 2, 5) > 0.88 ? rgb("3f93cc") : rgb("3a8ac4");
    if (kind === AIR || kind === DOOR || kind === WATER) return back;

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
