import { LEVEL_H, newId, type Level, type ThemeId } from "./level";

/**
 * Builds a level left to right in short sections. Items are written as
 * `piece column[-column][^height]`: "h3-6^2" puts hearts in columns 3 to 6 of
 * the section, two squares above the ground.
 */
class Builder {
  private cols: string[][] = [];
  /** Current ground height in squares. */
  height = 3;
  constructor(private thickness = LEVEL_H) {}

  private column(ground: number): string[] {
    const col = Array<string>(LEVEL_H).fill(".");
    for (let k = 0; k < Math.min(ground, this.thickness); k++) col[LEVEL_H - ground + k] = "#";
    return col;
  }
  private items(x0: number, base: number, spec: string) {
    for (const m of spec.matchAll(/(\S)(\d+)(?:-(\d+))?(?:\^(\d+))?/g)) {
      const row = LEVEL_H - base - Number(m[4] ?? 1);
      for (let c = Number(m[2]); c <= Number(m[3] ?? m[2]); c++) {
        if (this.cols[x0 + c] && row >= 0) this.cols[x0 + c][row] = m[1];
      }
    }
  }
  /** Flat ground. */
  flat(width: number, spec = "", height = this.height) {
    this.height = height;
    const x0 = this.cols.length;
    for (let i = 0; i < width; i++) this.cols.push(this.column(height));
    this.items(x0, height, spec);
    return this;
  }
  /** A gap with nothing underneath. Heights still count from the ground before it. */
  gap(width: number, spec = "") {
    const x0 = this.cols.length;
    for (let i = 0; i < width; i++) this.cols.push(Array<string>(LEVEL_H).fill("."));
    this.items(x0, this.height, spec);
    return this;
  }
  /** Gentle hill, two squares long for each square of height. */
  up(steps = 1) {
    for (let i = 0; i < steps; i++) {
      for (const ch of "ab") {
        const col = this.column(this.height);
        col[LEVEL_H - this.height - 1] = ch;
        this.cols.push(col);
      }
      this.height++;
    }
    return this;
  }
  down(steps = 1) {
    for (let i = 0; i < steps; i++) {
      this.height--;
      for (const ch of "cd") {
        const col = this.column(this.height);
        col[LEVEL_H - this.height - 1] = ch;
        this.cols.push(col);
      }
    }
    return this;
  }
  finish() {
    return this.flat(20, "h1-2 T5 f3 f15 t17");
  }
  build(id: string, name: string, theme: ThemeId): Level {
    // The Muddle Puddle sits ten squares after the finish section begins.
    const x = this.cols.length - 20 + 10;
    this.cols[x][LEVEL_H - this.height - 1] = "M";
    const rows = Array.from({ length: LEVEL_H }, (_, r) => this.cols.map((c) => c[r]).join(""));
    return { version: 1, id, name, theme, rows };
  }
}

const firstSplash = new Builder()
  .flat(22, "F0 t1 P3 f5 K6 h8-10^2 m12-13 f15 h17-18 B20")
  .flat(3, "h1^2", 4)
  .flat(3, "h1^2", 5)
  .flat(4, "h1-2^2 f3", 6)
  .flat(4, "h1^2", 4)
  .flat(18, "m2-3 h4^2 m6-7 h8^2 r10-11 f13 t15", 3)
  .flat(20, "f0 o3 =7-12^5 h8-10^6 w12^6 m8-9 m13-14 B17")
  .gap(3, "h0^3 h1^4 h2^3")
  .flat(22, "f1 D4 h6-8^2 G12 m15-16 t19")
  .flat(6, "s2^3 h4^1", 5)
  .flat(16, "n2-6 h2^3 h4^4 h6^3 F9-10 E13", 3)
  .gap(2, "h0-1^3")
  .flat(18, "=3-5^3 h3-5^4 =7-9^5 w8^6 h9^6 m5-7 r12-13 f16")
  .flat(18, "o2 s2^5 w5^7 =4-6^6 m9-10 h12-14^2 B16")
  .finish()
  .build("first-splash", "First Splash", "farm");

const buggyHills = new Builder()
  .flat(16, "P2 t0 f4 m6-7 h9-11^2 K12 f14")
  .up(1).flat(6, "h1-4^2").up(1).flat(5, "s2^4 w4^3")
  .down(2)
  .flat(12, "f1 C5 K8 h10-11")
  .flat(26, "m1-4 h6-9^2 m11-14 h16-18^3 r20-22 h24-25")
  .up(2).flat(5, "h0-4^1 G3").down(2)
  .flat(10, "m2-6 h7-9")
  .up(1).flat(3, "h0-2^2").up(1)
  .gap(3, "h0^3 h1^4 h2^3 w1^6")
  .flat(8, "h1-2 m4-5", 3)
  .up(2).down(1).up(1).flat(4, "s2^4").down(3)
  .flat(28, "m3-6 h7-9^2 G12 m14-16 m18-21 h22-24^2", 3)
  .up(1).gap(2, "h0-1^3").flat(4, "h1-2").down(1)
  .flat(16, "m2-5 h6-8 X12 f14 B15")
  .flat(18, "D2 o6 =9-11^5 w10^6 h9^6 h11^6 r12-13 t16")
  .flat(3, "", 5).flat(4, "h1-2^2", 6)
  .flat(14, "E8 f5 m10-12", 4)
  .finish()
  .build("buggy-hills", "Buggy Hills", "hills");

const rainbowClouds = new Builder(2)
  .flat(14, "P2 f4 r7-8 h10-12^2", 4)
  .gap(2, "h0-1^3")
  .flat(8, "m2-3 h5-6^2", 5)
  .gap(3, "h0^3 h1^4 h2^3")
  .flat(10, "u3-4 s4^7 h3^5 h5^5 w6^8 f8", 4)
  .gap(4, "~1-2^0 h1-2^4")
  .flat(12, "n2-7 h2^3 h4^4 h6^3 G9", 5)
  .gap(3, "=1^0 h1^2")
  .flat(12, "f1 H5 K8 B10", 4)
  .gap(34, "h2-4^3 h7-9^5 D13^4 =12-14^3 h17-19^6 s22^3 D26^6 =25-27^5 w29^8 h30-32^4")
  .flat(6, "r2-3 h4-5^2", 4)
  .gap(20, "h2-4^4 h7-9^6 w11^2 h13-15^5 s18^4")
  .flat(18, "h2-3 X6 E10 f13 m14-16", 4)
  .gap(3, "~1^0 h1^4")
  .flat(8, "r2-3 h5-6^2", 5)
  .gap(3, "h0^3 h1^4 h2^3")
  .flat(12, "o2 h2^5 =5-7^5 s6^6 m8-10", 4)
  .finish()
  .build("rainbow-clouds", "Rainbow Clouds", "clouds");

const sparkleBeach = new Builder()
  .flat(18, "P2 t0 f5 u8-9 h8-9^4 s9^6 m13-15", 3)
  .flat(4, "h1-2^2", 4).flat(4, "h1-2^2", 5)
  .gap(3, "h0^3 h1^4 h2^3")
  .flat(14, "G4 m7-9 h11-12", 4)
  .gap(3, "=1^0 h1^2").gap(3, "=1^1 h1^3").gap(2, "h0^3")
  .flat(16, "D3 f5 n7-12 h7^3 h9^4 h11^3 t14", 3)
  .flat(20, "u3-4 =6-9^6 h6-8^7 w9^7 m8-10 o13 h13^5 s15^7", 3)
  .gap(4, "~1-2^0 h1-2^4")
  .flat(14, "C3 K6 h8-12", 3)
  .flat(20, "m1-5 h6-8^2 m10-14 G17", 3)
  .up(2).gap(3, "h0^3 h1^4 h2^3 w1^6").flat(14, "m3-6 h8-10 B12", 3)
  .up(1).down(1)
  .flat(14, "u2-4 h6-8 X11", 3)
  .flat(16, "E3 r6-7 =9-10^3 =12-13^5 h9-10^4 w13^6 t15", 3)
  .finish()
  .build("sparkle-beach", "Sparkle Beach", "beach");

const sweetheartForest = new Builder()
  .flat(16, "P2 t0 f4 n6-11 h6^3 h8^4 h10^3 t14", 3)
  .flat(5, "o2 h2^5", 3)
  .flat(10, "f1 =3-5^3 h3-5^4 G7", 5)
  .flat(14, "m2-3 h4^2 m6-7 D10 t12", 3)
  .gap(3, "h0^3 h1^4 h2^3")
  .flat(18, "o3 =6-8^5 h6-8^6 o11 =14-16^6 w15^7 m6-8 f12", 4)
  .up(1).flat(5, "s2^4").down(2)
  .flat(14, "U5 K8 h10-12", 3)
  .gap(4, "h0^3 h1-2^4 h3^3")
  .flat(8, "r2-4 h5-6", 4)
  .gap(4, "h0^3 h1-2^4 h3^3")
  .flat(16, "n2-9 h2^3 h4^4 h6^5 h8^4 w12^5", 5)
  .gap(4, "h0^3 h1-2^4 h3^3")
  .flat(20, "m2-5 h7-9^3 G12 r15-17", 3)
  .up(2).flat(6, "s3^5 h1-4").down(2)
  .flat(12, "h1-3 X6 E10", 3)
  .flat(20, "u3-4 =6-10^7 h6-9^8 w10^8 m8-10 n13-17", 3)
  .finish()
  .build("sweetheart-forest", "Sweetheart Forest", "forest");

const moonlightParty = new Builder()
  .flat(18, "P2 f4 r6-7 h9-11^2 n12-16", 3)
  .flat(4, "h1-2^2", 5).flat(4, "h1-2^2", 7).flat(4, "s1^2", 5)
  .flat(16, "m2-3 o6 =9-11^5 w10^6 D8 G13", 3)
  .gap(3, "h0^3 h1^4 h2^3")
  .flat(12, "C4 K7 h9-11", 3)
  .flat(16, "m1-4 h5-7^2 r9-12", 3)
  .up(2).gap(3, "h0^3 h1^4 h2^3").flat(14, "m2-6 G9 X12", 3)
  .flat(14, "f1 H5 K8", 3)
  .gap(28, "h2-4^4 D8^5 =7-9^4 h12-14^7 s17^3 w20^8 h22-25^5")
  .flat(14, "r2-3 X6 E10", 4)
  .flat(16, "u3-4 =6-9^6 h6-8^7 w9^7 m8-10 f13", 3)
  .flat(12, "U4 K7 h9-11", 3)
  .gap(4, "h0^3 h1-2^4 h3^3")
  .flat(12, "n2-9 h2^3 h4^4 h6^4 h8^3", 5)
  .gap(4, "h0^3 h1-2^4 h3^3")
  .flat(14, "r2-6 h7-9 X11", 3)
  .finish()
  .build("moonlight-party", "Moonlight Party", "party");

export const LEVELS: Level[] = [firstSplash, buggyHills, rainbowClouds, sparkleBeach, sweetheartForest, moonlightParty];

/** Shuffle ready-made sections together into a fresh level. */
export function surpriseLevel(theme: ThemeId, sections = 6): Level {
  const parts: ((b: Builder) => void)[] = [
    (b) => b.flat(12, "m2-3 h5-7^2 m9-10"),
    (b) => b.gap(3, "h0^3 h1^4 h2^3").flat(6, "f2 h3-4"),
    (b) => b.flat(12, "o3 =6-8^5 h6-8^6 r9-10"),
    (b) => b.flat(4, "h1-2^2", 4).flat(4, "h1-2^2", 5).flat(4, "s2^2", 3),
    (b) => b.flat(12, "n2-8 h2^3 h4^4 h6^4 h8^3"),
    (b) => b.up(2).flat(4, "h0-3 s2^4").down(2),
    (b) => b.flat(12, "C1 m5-8 h9-11"),
    (b) => b.flat(12, "G4 m6-7 h9-10"),
    (b) => b.flat(12, "u3-4 h3-4^5 s4^7 f8 t10"),
    (b) => b.flat(12, "D2 h4-6^2 B7 E9"),
    (b) => b.flat(12, "U1 h4-6 r8-9"),
    (b) => b.gap(4, "~1-2^0 h1-2^4").flat(5, "f1 m3"),
  ];
  const b = new Builder();
  b.flat(8, "P2 f4 h5-6");
  const pool = parts.slice();
  for (let i = 0; i < sections && pool.length; i++) {
    pool.splice(Math.floor(Math.random() * pool.length), 1)[0](b);
    if (b.height !== 3) b.flat(3, "", 3);
  }
  return b.finish().build(newId(), "Surprise!", theme);
}
