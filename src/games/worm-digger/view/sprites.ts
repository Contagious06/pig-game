import { PRIZES } from "../rules/hats";
import { sheet, stamp } from "./pixels";

export type Ink = Record<string, string>;
export interface Sprite {
  rows: string[];
  ink: Ink;
}
const K = "#3a1b33";
const make = (ink: Ink, ...rows: string[]): Sprite => ({ rows, ink: { k: K, ...ink } });

export const GEM = make({ l: "#d9fff6", w: "#a5f7e8", b: "#38d6c4", d: "#1a96a3" }, "...lll...", "..lwwbb..", ".lwwbbbb.", "lwwbbbbdd", ".bbbbbdd.", "..bbbdd..", "...bdd...", "....d....");
export const CRUMB = make({ y: "#ffd34d", w: "#fffbe0", o: "#ef9a2d", k: "#6e3418" }, "..kk..", ".kyyk.", "kywyok", "kyyyok", ".kook.", "..kk..");
export const KEY = make({ y: "#ffd34d", w: "#fff3b0", o: "#d98a1f" }, ".kkkk.......", "kywyykkkkkk.", "kyk.kyyyyyyk", "kyyyokkkokok", ".kkkk..k.k..");
export const BELL = make({ y: "#ffd34d", o: "#d98a1f" }, "...kk...", "..kyyk..", ".kyyyok.", ".kyyyok.", "kyyyyyok", "kkkkkkkk", "...kk...");
export const BERRY = make({ r: "#ff5fa2", w: "#ffd0e4", g: "#5cc34a", b: "#8a5bff" }, "...g.g..", "....g...", "..krrk..", ".krwrrk.", "krwrrrbk", "krrrrbbk", ".krrbbk.", "..kkkk..");
export const TOOLS: Record<"axe" | "rope" | "rocket" | "lamp" | "snorkel", Sprite> = {
  axe: make({ s: "#dfe6f2", d: "#9aa6c2", w: "#b57b45" }, "..kkkk....", ".kssdwk...", "kssddwk...", "kssddwk...", ".kkkkwk...", "....kwk...", "....kwk...", "....kwk...", "....kwk...", "....kkk..."),
  rope: make({ r: "#e3b36b", d: "#b57f3f", s: "#dfe6f2" }, "...kkkk...", "..krrrrk..", ".krdkkdrk.", ".krk..krk.", ".krdkkdrk.", "..krrrrk..", "...kkdrkk.", ".....krssk", "......ksk.", ".......k.."),
  rocket: make({ r: "#ff5a5a", w: "#f4f1ff", b: "#6fd6ff", d: "#c9c3e0", f: "#ffb03b" }, "...kkk....", "..krrrk...", ".kwwwdk...", ".kwbwdk...", ".kwwwdk...", "kkwwwdkk..", "krwwwdrk..", "krkkkkrk..", ".k.ff.k...", "...ff....."),
  lamp: make({ y: "#fff0a8", o: "#ffb03b", s: "#9aa6c2", b: "#6d7093" }, "..kkkkkk..", ".kssssssk.", "kbbkkkkbbk", "kbkyyyykbk", ".kyywwyyk.", ".kyywwyyk.", ".kyyyyyyk.", "..kooook..", "...kkkk..."),
  snorkel: make({ r: "#ff7a3d", b: "#9fe8ff", w: "#ffffff", d: "#4fb4dd" }, "........kk", ".......krk", ".......krk", ".kkkkkkkrk", "kwbbkwbbkk", "kbbdkbbdkk", ".kkk.kkkrk", ".......krk", "....kkkkrk", "....krrrk.", ".....kkk.."),
};
TOOLS.lamp.ink.w = "#ffffff";

/** The first four belong to each player. The rest are won with gems. */
export const HATS: Record<string, Sprite> = {
  hard: make({ y: "#ffcb3d", Y: "#fff0a8", o: "#e2952b" }, "...yyyy...", "..yYYyyy..", ".yyYyyyyy.", ".yyyyyyyy.", "oooooooooo"),
  cap: make({ r: "#ff5a5a", w: "#ffffff", d: "#c93a4a" }, "...rrrr...", "..rrwrrr..", ".rrrrrrrr.", ".rrrrrrrrr", ".ddddddddd"),
  sprout: make({ g: "#5cc34a", l: "#a8ec7a", s: "#3f9b45" }, ".ll....ll.", "lggg..gggl", ".gggssggg.", "....ss....", "....ss...."),
  bow: make({ p: "#b06bff", l: "#d9b5ff", d: "#7d3fd1" }, "pp......pp", "plpp..pplp", "pllpddpllp", "plpp..pplp", "pp......pp"),
  crown: make({ y: "#ffd34d", w: "#fff6c2", r: "#ff5a5a", b: "#4aa8ff" }, "y...yy...y", "yy.yyyy.yy", "ywyyyyyywy", "yyryybyyry", "yyyyyyyyyy"),
  pot: make({ o: "#d9713d", d: "#a94f2c", g: "#5cc34a", r: "#ff6f91" }, "...r..r...", "...g.g....", ".oooooooo.", ".dddddddd.", "..oooooo.."),
  viking: make({ s: "#c3c9dc", d: "#8b8fae", h: "#fff3d6", y: "#ffcb3d" }, "h........h", "hh.ssss.hh", ".hssssssh.", ".ssyyyyss.", ".dddddddd."),
  wizard: make({ b: "#5b5be0", y: "#ffe27a", d: "#3d3bb0" }, ".....bb...", "....bbb...", "...bbyb...", "..bybbbb..", ".bbbbbybb.", "dddddddddd"),
  party: make({ r: "#ff6f91", y: "#ffe27a", b: "#6fd6ff" }, "....yy....", "....rr....", "...bbbb...", "...rrrr...", "..bbbbbb..", ".rrrrrrrr."),
  star: make({ w: "#eaf6ff", b: "#9fd4f5", d: "#6a9cc9" }, "...wwww...", "..wwwwbb..", ".wwb...bb.", ".wb.....b.", ".wb.....b.", ".dddddddd."),
  bunny: make({ w: "#fff6f0", p: "#ff9fb8", d: "#d9c3cf" }, ".ww...ww..", ".wpw..wpw.", ".wpw..wpw.", ".wpw..wpw.", "..wpwwpw..", "..dwwwwd.."),
  pirate: make({ b: "#38304f", d: "#241c38", w: "#ffffff", y: "#ffcb3d" }, "....bb....", "..bbbbbb..", ".bbwbbwbb.", "bbbbwwbbbb", "yyyyyyyyyy", ".dd....dd."),
  duck: make({ y: "#ffd93d", o: "#ff9d2e", d: "#e2a92b", e: "#2c1836" }, "...yyyy...", "..yyyeyy..", "..yyyyyooo", "y.yyyyyoo.", "yyyyyyyyd.", ".ddddddd.."),
  frog: make({ g: "#6cc344", l: "#b6ef7e", w: "#ffffff", k: "#2c1836", d: "#3f9b45" }, ".ww....ww.", ".wk....wk.", ".gggggggg.", "gglggggggg", "dddddddddd"),
  propeller: make({ r: "#ff5a5a", b: "#4aa8ff", y: "#ffd34d", s: "#9aa6c2" }, "ssss..ssss", "....ss....", "...rryy...", "..rrryybb.", ".rrrryybbb", ".yyyyyyyyy"),
  fish: make({ b: "#4fb4dd", l: "#bfeaff", o: "#ff9d4d", k: "#2c1836" }, "....oo....", "o..bbbbb..", "oobblbbkb.", "oobbbbbbbb", "o..bbbbb.."),
  rainbow: make({ r: "#ff6f7d", y: "#ffd34d", g: "#8fe35a", b: "#6fd6ff", w: "#ffffff" }, "..rrrrrr..", ".ryyyyyyr.", "ryyggggyyr", "ryggbbggyr", "www....www"),
  champion: make({ y: "#ffd34d", w: "#fff6c2", r: "#ff5a5a", p: "#c99bff", o: "#e2952b" }, "r...rr...r", "y..yyyy..y", "yy.ywyy.yy", "yyyywyyyyy", "ypyyryyypy", "oooooooooo"),
  miner: make({ y: "#f2a33a", Y: "#ffd08a", d: "#b8701f", l: "#fffbd0", g: "#8b8fae" }, "...yyyy...", "..yYggyy..", ".yyglllgy.", ".yyyglgyy.", "dddddddddd"),
  beret: make({ r: "#e0455e", l: "#ff8a9c", d: "#a52b45", g: "#5cc34a" }, "....gg....", "..rrrrrr..", ".rllrrrrrr", "rrrrrrrrrr", ".dddddddd."),
  galaxy: make({ p: "#6a4bd6", w: "#ffffff", c: "#7de3ff", y: "#ffe27a", d: "#3d2a92" }, "y...cc...y", "p..pccp..p", "pp.pwwp.pp", "ppwppppcpp", "pcpppwpppp", "dddddddddd"),
  sunflower: make({ y: "#ffd34d", o: "#ff9d2e", b: "#7a4a2a", l: "#a56b3d" }, "..yy.yy...", ".yoyyyoyy.", "yyybblbyyy", ".oybllbyo.", "yyybblbyyy", ".yoyyyoyy."),
};
export const OWN_HATS = ["hard", "cap", "sprout", "bow"];
export const PRIZE_HATS = PRIZES.map((p) => p.hat);

export const AGAIN = make({ k: "#3a1b33" }, "...kkkk..k", "..kk..kkkk", ".kk.....kk", "kk....kkkk", "kk........", "kk......kk", ".kk....kk.", "..kkkkkk..");

export const MAP = make({ k: "#3a1b33", g: "#6cc344", b: "#56bef4", r: "#ff5a5a", w: "#fff6df" }, "kkkkkkkkkkk", "kggwkbbbkwk", "kgggkbbrkrk", "kgwwkwbbkrk", "kwwgkwwbkgk", "kwggkgwwkgk", "kwggkggwkwk", "kkkkkkkkkkk");

export const WORMS = [
  { line: "#6b2346", skin: "#ff93b0", band: "#f3708f", shine: "#ffc4d1" },
  { line: "#1d3a72", skin: "#7cc4ff", band: "#559fee", shine: "#c5e6ff" },
  { line: "#245227", skin: "#a5e067", band: "#79c14b", shine: "#dcf7b0" },
  { line: "#7a3414", skin: "#ffb45e", band: "#f2923a", shine: "#ffdfaa" },
];
export const POWERS = { red: "#ff5a5a", blue: "#4aa8ff", gold: "#ffc93c", green: "#4fd07a" };
/** The bells, low to high. Each has its own colour and number of dots. */
export const BELLS: Record<string, string> = { 7: "#ff8fd0", 8: "#6fd6ff", 9: "#ffe27a" };
/** Each colour also has a shape, so colour is never the only clue. */
export const SHAPES = {
  red: [".www.", "wwwww", "wwwww", "wwwww", ".www."],
  blue: ["..w..", ".www.", "wwwww", ".www.", "..w.."],
  gold: ["..w..", "wwwww", ".www.", "wwwww", "w...w"],
  green: ["..www", "..w.w", "..w..", "www..", "www.."],
};
export const DIGITS = ["www w.w w.w w.w www", ".w. ww. .w. .w. www", "www ..w www w.. www", "www ..w .ww ..w www", "w.w w.w www ..w ..w", "www w.. www ..w www", "www w.. www w.w www", "www ..w .w. .w. .w.", "www w.w www w.w www", "www w.w www ..w www"].map((d) => d.split(" "));

/** A sprite as a picture address, for use outside the canvas. */
export function pictureOf({ rows, ink }: Sprite) {
  const c = sheet(Math.max(...rows.map((r) => r.length)), rows.length);
  stamp(c, rows, ink, 0, 0);
  return c.canvas.toDataURL();
}
