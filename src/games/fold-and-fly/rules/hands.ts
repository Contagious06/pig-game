import { DYES, EXTRAS, newKit, PAPERS, PATTERNS, TIPS, TRAILS, WINGS, type Craft, type Kit } from "./craft";
import { PLANES } from "./planes";

/** What a player is pressing. x: 1 is right. y: 1 is up. */
export interface Hand {
  x: number;
  y: number;
  button: boolean;
}
export const REST: Hand = { x: 0, y: 0, button: false };

export type Row = "plane" | "paper" | "wings" | "tips" | "extra" | "colour" | "pattern" | "trail";
/** The workshop: up and down picks a row, left and right changes it, and the button takes it to be thrown. */
export class Workshop {
  row = 0;
  plane: number;
  done = false;
  t = 0;
  /** Which way it last changed, and when, for the view to slide. */
  slid = { dir: 0, at: -9 };
  happened: ("move" | "pick")[] = [];
  readonly rows: Row[];
  private before: Hand = { x: 0, y: 0, button: true };
  private held = 0;

  /** Kits remember what each plane was made from. Points decide what has been unlocked. */
  constructor(start: number, readonly kits: Record<number, Kit>, private slot: number, private points: number, team: boolean, private limit = Infinity) {
    this.plane = start;
    // In a contest, colours show who is who.
    this.rows = team ? ["plane", "paper", "wings", "tips", "extra", "pattern", "trail"] : ["plane", "paper", "wings", "tips", "extra", "colour", "pattern", "trail"];
  }
  get kit(): Kit {
    return (this.kits[this.plane] ??= newKit(this.slot));
  }
  get craft(): Craft {
    return { plane: this.plane, ...this.kit };
  }
  /** Seconds left to choose, when there is a limit. */
  get left() {
    return this.limit - this.t;
  }

  tick(hand: Hand, dt: number) {
    if (this.done) return;
    const b = this.before;
    this.before = { ...hand };
    this.t += dt;
    if (hand.y && hand.y !== b.y) {
      this.row = (this.row + this.rows.length - hand.y) % this.rows.length;
      this.happened.push("move");
    }
    // Holding the stick keeps going.
    this.held = hand.x && hand.x === b.x ? this.held + dt : 0;
    if (this.held > 0.42) this.held -= 0.16;
    else if (!hand.x || hand.x === b.x) hand = { ...hand, x: 0 };
    if (hand.x) this.change(hand.x);
    if ((hand.button && !b.button) || this.t > this.limit) {
      this.done = true;
      this.happened.push("pick");
    }
  }
  private change(dir: number) {
    const { kit, points } = this;
    const row = this.rows[this.row];
    const next = <T>(list: T[], at: number, open = (_: T) => true) => {
      do at = (at + dir + list.length) % list.length; while (!open(list[at]));
      return list[at];
    };
    const part = (list: { id: string; needs: number }[], id: string) => next(list, Math.max(0, list.findIndex((p) => p.id === id)), (p) => p.needs <= points).id;
    if (row === "plane") this.plane = (this.plane + dir + PLANES.length) % PLANES.length;
    else if (row === "paper") kit.paper = part(PAPERS, kit.paper);
    else if (row === "wings") kit.wings = part(WINGS, kit.wings);
    else if (row === "tips") kit.tips = part(TIPS, kit.tips);
    else if (row === "extra") kit.extra = part(EXTRAS, kit.extra);
    else if (row === "trail") kit.trail = part(TRAILS, kit.trail);
    else if (row === "pattern") kit.pattern = next(PATTERNS, PATTERNS.indexOf(kit.pattern));
    else kit.colour = (kit.colour + dir + DYES.length) % DYES.length;
    this.slid = { dir, at: this.t };
    this.happened.push("move");
  }
}

/** Hold to pull back, aim, and let go while the ring is gold. */
export class Throwing {
  aim = 0.12;
  pulling = false;
  t = 0;
  idle = 0;
  thrown = false;
  power = 0;
  private armed = false;
  constructor(private limit = Infinity) {}

  /** The ring grows and shrinks between 0 and 1. */
  get ring() {
    return this.pulling ? (1 - Math.cos((this.t * Math.PI * 2) / 1.5)) / 2 : 0;
  }
  get gold() {
    return this.pulling && this.ring > 0.84;
  }
  tick(hand: Hand, dt: number) {
    if (this.thrown) return;
    this.aim = Math.max(-0.35, Math.min(0.65, this.aim + hand.y * dt * 0.9));
    this.t += dt;
    this.idle = hand.button || hand.y ? 0 : this.idle + dt;
    if (!hand.button) {
      this.armed = true;
      if (this.pulling || this.idle > this.limit) {
        // Gold counts as a perfect throw, and even a quick tap gets it into the air.
        this.power = this.pulling ? (this.gold ? 1 : 0.3 + this.ring * 0.55) : 0.6;
        this.thrown = true;
      }
    } else if (this.armed && !this.pulling) {
      this.pulling = true;
      this.t = 0;
    }
  }
}
