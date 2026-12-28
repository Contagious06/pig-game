/** What a place is made of. Distances are in metres, x is along the flight and y is up. */
export type Item = { id: number; x: number; y: number } & (
  /** Solid. x and y are its bottom left corner. Hanging ones are ducked under. */
  | { kind: "box"; skin: BoxSkin; w: number; h: number; hang?: boolean }
  /** Moving air, in a box from the bottom left corner. */
  | { kind: "air"; skin: "fan" | "warm" | "vent" | "gust"; w: number; h: number; up: number; along: number }
  /** A ring of sticky tape. Three with the same set earn a puff. */
  | { kind: "hoop"; r: number; set: number }
  | { kind: "bird" }
  /** Touched once: a shove. */
  | { kind: "lantern" | "horn" }
  /** Goes off every few seconds. */
  | { kind: "bang"; every: number; late: number }
  | { kind: "rain"; w: number }
  /** A present to catch: it starts working at once. */
  | { kind: "gift"; gift: Gift }
  /** Shoots a plane forward. */
  | { kind: "zoom" }
);
export type Gift = "rocket" | "balloon" | "bubble" | "puffs";
export type BoxSkin = "lamp" | "frame" | "table" | "shelf" | "barbecue" | "clothes" | "tree" | "building" | "chimney" | "crates" | "boat" | "awning" | "stall" | "sign" | "rock" | "rover";

export interface Place {
  id: string;
  name: string;
  fresh: string;
  gravity: number;
  /** How thick the air is. */
  air: number;
  stars: [number, number, number];
  /** The seed for flying alone, picked so that every goal can be done. */
  layout: number;
}
export const PLACES: Place[] = [
  { id: "hallway", name: "The Long Hallway", fresh: "Fans push you up", gravity: 1, air: 1, stars: [100, 250, 500], layout: 4 },
  { id: "backyard", name: "Backyard", fresh: "Warm air and friendly birds", gravity: 1, air: 1, stars: [100, 250, 500], layout: 10 },
  { id: "rooftops", name: "Rooftops", fresh: "Gusts between the buildings", gravity: 1, air: 1, stars: [100, 250, 500], layout: 3 },
  { id: "harbour", name: "Rainy Harbour", fresh: "Rain is heavy, horns are loud", gravity: 1, air: 1, stars: [100, 250, 500], layout: 2 },
  { id: "market", name: "Night Market", fresh: "Lanterns lift, fireworks shove", gravity: 1, air: 1, stars: [100, 250, 500], layout: 1 },
  { id: "moon", name: "Paper Moon", fresh: "Low gravity and huge loops", gravity: 0.45, air: 0.75, stars: [150, 350, 650], layout: 2 },
];
/** Above this the air pushes planes gently back down. */
export const TOP = 14;

/** The same seed always gives the same numbers. */
export function dice(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Loose = Item extends infer I ? (I extends Item ? Omit<I, "id"> : never) : never;
/** Adds a piece starting at x and says how long it is. `hard` grows from 0 to 1. */
type Section = (c: Course, x: number, hard: number) => number;

const fan: Section = (c, x, hard) => {
  c.add({ kind: "air", skin: "fan", x, y: 0, w: 4.4 - hard, h: 9, up: 6.2, along: 0 });
  return 6;
};
const arc = (c: Course, x: number, y: number, dx: number, dy: number) => {
  c.sets++;
  for (let i = 0; i < 3; i++) c.add({ kind: "hoop", x: x + i * dx, y: y + (i === 1 ? dy : 0), r: 1.15, set: c.sets });
};
const dip: Section = (c, x) => (arc(c, x + 5, 5.4, 6, -2.6), 20);
const hump: Section = (c, x) => (arc(c, x + 5, 4.4, 6, 2.8), 20);
const low: Section = (c, x) => (arc(c, x + 3, 1.3, 5, 0), 16);
const box = (c: Course, skin: BoxSkin, x: number, w: number, h: number) => c.add({ kind: "box", skin, x, y: 0, w, h });
const hang = (c: Course, skin: BoxSkin, x: number, w: number, bottom: number) => c.add({ kind: "box", skin, x, y: bottom, w, h: TOP + 6 - bottom, hang: true });
const warm = (c: Course, x: number, y: number, w: number, up = 4.6) => c.add({ kind: "air", skin: "warm", x, y, w, h: 10, up, along: 0 });

/** Hand-made pieces for each place, easiest first. */
const SECTIONS: Record<string, Section[]> = {
  hallway: [
    fan, dip, hump,
    (c, x) => (box(c, "table", x + 2, 9, 1.6), arc(c, x + 3, 2.7, 3.4, 0), 14),
    (c, x, hard) => (hang(c, "lamp", x + 4, 1.6, 8.5 - hard * 2), 9),
    (c, x, hard) => (hang(c, "frame", x + 3, 1, 7 - hard), fan(c, x + 8, hard), 16),
    (c, x, hard) => (box(c, "shelf", x + 3, 2.4, 3.6 + hard * 1.5), fan(c, x - 3, hard), 11),
    (c, x, hard) => (hang(c, "lamp", x + 3, 1.6, 7.5), box(c, "table", x + 9, 7, 1.6), hang(c, "lamp", x + 19, 1.6, 6.5 - hard), 24),
  ],
  backyard: [
    (c, x) => (box(c, "barbecue", x + 1, 2, 1.3), warm(c, x - 0.6, 1.3, 5.2), 7),
    (c, x) => (c.add({ kind: "bird", x: x + 6, y: 5.5 }), 26), dip, low,
    (c, x, hard) => (c.add({ kind: "box", skin: "clothes", x: x + 3, y: 3.2, w: 7, h: 2 + hard * 0.8 }), 14),
    (c, x, hard) => (box(c, "tree", x + 4, 3.2, 4.4 + hard * 2), c.add({ kind: "bird", x: x - 2, y: 3.5 }), 16),
    (c, x) => (box(c, "barbecue", x + 1, 2, 1.3), warm(c, x - 0.6, 1.3, 5.2), arc(c, x + 2, 8, 6, 2), 20),
  ],
  rooftops: [
    (c, x) => (box(c, "building", x, 13, 2.4), c.add({ kind: "air", skin: "gust", x: x + 14, y: 0, w: 5, h: 10, up: 5.6, along: 2 }), 20),
    (c, x) => (box(c, "building", x, 9, 1.8), arc(c, x + 1, 3.1, 3.4, 0), 13), dip, hump,
    (c, x, hard) => (box(c, "building", x, 15, 3), box(c, "chimney", x + 9, 1.4, 4.6 + hard), c.add({ kind: "air", skin: "vent", x: x + 2, y: 3, w: 3.4, h: 7, up: 5.4, along: 0 }), 18),
    (c, x, hard) => (c.add({ kind: "air", skin: "gust", x, y: 2, w: 13, h: 7, up: 1.2, along: 5 }), box(c, "building", x + 15, 6, 3.4 + hard * 1.6), 24),
    (c, x, hard) => (box(c, "building", x, 7, 2.5), box(c, "building", x + 11, 7, 4 + hard), c.add({ kind: "air", skin: "gust", x: x + 7, y: 0, w: 4, h: 11, up: 6, along: 0 }), 21),
  ],
  harbour: [
    (c, x) => (box(c, "boat", x + 1, 8, 1.8), c.add({ kind: "horn", x: x + 5, y: 3.6 }), 13),
    (c, x) => (box(c, "boat", x + 1, 8, 1.8), box(c, "chimney", x + 4, 1.4, 3.2), warm(c, x + 2.4, 3.2, 4.8, 5), 13), dip, hump,
    (c, x, hard) => (c.add({ kind: "rain", x, y: 0, w: 16 + hard * 8 }), warm(c, x + 18 + hard * 8, 0, 4.6, 5), box(c, "chimney", x + 19.6 + hard * 8, 1.4, 1.4), 25 + hard * 8),
    (c, x, hard) => (box(c, "crates", x + 2, 4, 3 + hard * 2), c.add({ kind: "horn", x: x + 9, y: 5 }), 14),
    (c, x) => (c.add({ kind: "rain", x, y: 0, w: 22 }), c.add({ kind: "box", skin: "awning", x: x + 7, y: 6.6, w: 8, h: 0.8 }), low(c, x + 5, 0), 26),
  ],
  market: [
    (c, x) => { for (let i = 0; i < 3; i++) c.add({ kind: "lantern", x: x + 3 + i * 5, y: 3 + i * 1.3 }); return 19; },
    (c, x) => (box(c, "stall", x + 1, 7, 2.2), warm(c, x + 2, 2.2, 5, 4.8), 11), dip, hump,
    (c, x) => { for (let i = 0; i < 4; i++) c.add({ kind: "lantern", x: x + 2 + i * 6, y: i % 2 ? 6.5 : 2.6 }); return 25; },
    (c, x) => (c.add({ kind: "bang", x: x + 6, y: 6.5, every: 2.4, late: c.roll() * 2.4 }), low(c, x, 0), 17),
    (c, x, hard) => (box(c, "stall", x + 1, 7, 2.2), hang(c, "sign", x + 12, 2, 7.4 - hard), c.add({ kind: "bang", x: x + 19, y: 5, every: 2.6, late: c.roll() * 2.6 }), warm(c, x + 1.5, 2.2, 5, 4.8), 24),
  ],
  moon: [
    (c, x) => (c.add({ kind: "air", skin: "vent", x, y: 0, w: 5, h: 9, up: 3.6, along: 0 }), 9),
    (c, x) => (arc(c, x + 5, 4, 9, 5), 30), dip, low,
    (c, x, hard) => (box(c, "rock", x + 2, 5, 2.6 + hard * 2), 13),
    (c, x, hard) => (box(c, "rover", x + 2, 6, 1.8), arc(c, x + 3, 3, 3, 0), box(c, "rock", x + 16, 4, 4 + hard * 2), 26),
    (c, x) => (box(c, "rock", x + 1, 3, 2), c.add({ kind: "air", skin: "vent", x: x + 6, y: 0, w: 4, h: 10, up: 4, along: 0 }), c.add({ kind: "lantern", x: x + 14, y: 7 }), 21),
  ],
};
const HELPFUL: Record<string, number[]> = { hallway: [0], backyard: [0, 1], rooftops: [0], harbour: [0, 1], market: [0, 1], moon: [0] };

/** A place laid out for one round. It grows as somebody flies along it. */
export class Course {
  readonly items: Item[] = [];
  sets = 0;
  readonly roll: () => number;
  private end = 17;
  private last = -1;
  private since = 0;
  constructor(readonly place: Place, readonly seed: number) {
    this.roll = dice(seed);
  }
  add(item: Loose) {
    this.items.push({ ...item, id: this.items.length } as Item);
  }
  /** Make sure it is built at least this far. */
  reach(x: number) {
    const all = SECTIONS[this.place.id];
    while (this.end < x) {
      const hard = Math.min(1, this.end / 700);
      // Something that lifts comes round at least every third piece.
      const known = Math.min(all.length, 3 + Math.floor(this.end / 45));
      let pick = Math.floor(this.roll() * known);
      if (pick === this.last) pick = (pick + 1) % known;
      const help = HELPFUL[this.place.id];
      if (help.includes(pick)) this.since = 0;
      else if (++this.since > 2 || this.end < 20) {
        pick = help[Math.floor(this.roll() * help.length)];
        this.since = 0;
      }
      this.last = pick;
      this.end += all[pick](this, this.end, hard);
      const gap = 6 + hard * 9 + this.roll() * 5;
      const [luck, y, which] = [this.roll(), 2.6 + this.roll() * 6, Math.floor(this.roll() * 4)];
      if (luck < 0.42) this.add({ kind: "gift", x: this.end + gap / 2, y, gift: (["rocket", "balloon", "bubble", "puffs"] as const)[which] });
      else if (luck < 0.62) this.add({ kind: "zoom", x: this.end + gap / 2, y });
      this.end += gap;
    }
  }
  /** Everything that might touch or be seen between two distances. */
  between(from: number, to: number) {
    this.reach(to + 40);
    return this.items.filter((i) => i.x < to && i.x + ("w" in i ? i.w : 0) > from);
  }
}
