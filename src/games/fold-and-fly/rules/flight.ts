import { TOP, type Course, type Gift, type Item } from "./course";
import { traitsOf, type Craft } from "./craft";
import type { Traits } from "./planes";

export const STEP = 1 / 120;
export const START_Y = 5;
export const MAX_PUFFS = 7;
/** Tricks in a row, each soon after the last, that earn a burst of wind. */
export const ROLL = 5;
const ROLL_GAP = 6;
const G = 9.8;

export interface Stick {
  /** 1 is up, towards the sky. */
  y: number;
  button: boolean;
}
export type Noise = "puff" | "empty" | "swoop" | "stall" | "loop" | "bump" | "hoop" | "set" | "bird" | "lantern" | "horn" | "bang" | "land" | "scrape" | "fan" | "skip" | "zoom" | "pop" | "roll" | Gift;
export interface Happening {
  type: Noise;
  x: number;
  y: number;
}
export interface Tally {
  loops: number;
  swoops: number;
  hoops: number;
  skim: number;
  birds: number;
  lanterns: number;
  bumps: number;
  puffs: number;
  top: number;
  high: number;
  time: number;
  /** Presents caught, and bursts from tricks in a row. */
  gifts: number;
  rolls: number;
}

/** One paper plane in the air. No drawing or sound, so tests can fly thousands. */
export class Flight {
  x = 0;
  y = START_Y;
  /** Speed along the nose, and where the nose points: 0 is level and more is up. */
  v: number;
  angle: number;
  t = 0;
  puffs: number;
  stalled = false;
  /** Sliding along the ground, then done. */
  down = false;
  done = false;
  skimming = false;
  wet = 0;
  /** How crumpled the paper is, from bumps. */
  bent = 0;
  tow = 0;
  /** Being pushed over or under something it bumped into. */
  scramble: { y: number; dir: number } | null = null;
  wind = { x: 0, y: 0 };
  kick = { x: 0, y: 0 };
  readonly taken = new Set<number>();
  readonly tally: Tally = { loops: 0, swoops: 0, hoops: 0, skim: 0, birds: 0, lanterns: 0, bumps: 0, puffs: 0, top: 0, high: START_Y, time: 0, gifts: 0, rolls: 0 };
  happenings: Happening[] = [];
  /** Seconds left of each boost. */
  rocket = 0;
  balloon = 0;
  bubble = false;
  /** Tricks in a row, and how long until they are forgotten. */
  chain = 0;
  chainLeft = 0;
  readonly traits: Traits;
  private held = true;
  private turns = 0;
  private dropped = 0;
  private near: Item[] = [];
  private looked = -100;
  private setHits = new Map<number, number>();
  private inFan = false;
  /** Dives into the ground that still bounce instead of landing. */
  private bounces: number;
  private skimmed = 0;
  /** Where the last loop that paid was, and how much loops have tired the paper. */
  private looped = -100;
  private worn = 0;

  /** Power is from 0 to 1, and 1 is a perfect throw. */
  constructor(readonly course: Course, readonly craft: Craft, aim: number, power: number, readonly easy = false) {
    const t = (this.traits = traitsOf(craft));
    this.v = (6.8 + power * 5.7) * t.launch * (power === 1 ? t.gold : 1);
    this.puffs = Math.min(MAX_PUFFS, t.puffs);
    this.bounces = t.bounces;
    this.angle = aim;
  }
  get distance() {
    return Math.max(0, this.x);
  }
  /** Paper gets tired, so every flight comes down in the end. */
  get tired() {
    return 1 + this.worn + (Math.max(0, this.x) / (225 * this.traits.stamina)) ** 1.9;
  }

  step(stick: Stick) {
    if (this.done) return;
    const dt = STEP;
    const { traits: p, course } = this;
    this.t += dt;
    this.tally.time = this.t;
    if (Math.abs(this.x - this.looked) > 8) {
      this.looked = this.x;
      this.near = course.between(this.x - 14, this.x + 14);
    }
    const pressed = stick.button && !this.held;
    this.held = stick.button;
    if (this.down) return this.slide(dt);
    this.chainLeft = Math.max(0, this.chainLeft - dt);
    if (!this.chainLeft) this.chain = 0;

    if (this.tow > 0) {
      this.tow -= dt;
      this.x += 13 * dt;
      this.y += (Math.min(10.5, this.y + 2) - this.y) * dt * 1.4;
      this.angle = this.turns + 0.12;
      if (this.tow <= 0) this.v = 12.5;
      this.touch();
      return;
    }
    if (this.scramble) {
      const s = this.scramble;
      this.y += s.dir * 11 * dt;
      this.x += 1.2 * dt;
      this.angle = this.turns + s.dir * 0.5;
      if ((this.y - s.y) * s.dir >= 0) {
        this.scramble = null;
        this.angle = this.turns + s.dir * 0.08;
      }
      return;
    }

    // Air: fans, gusts, rain, and the thin sky at the top.
    let wx = 0;
    let wy = 0;
    let rain = 0;
    let fan = false;
    for (const i of this.near) {
      if (i.kind === "air" && this.x > i.x && this.x < i.x + i.w && this.y > i.y && this.y < i.y + i.h) {
        const fade = Math.min(1, (i.y + i.h - this.y) / 4);
        wy += i.up * fade * p.lift;
        wx += i.along;
        if (i.up > 3) {
          fan = true;
          this.wet = Math.max(0, this.wet - dt * 1.6);
        }
      } else if (i.kind === "rain" && this.x > i.x && this.x < i.x + i.w) {
        const dry = this.near.some((a) => a.kind === "box" && a.skin === "awning" && this.x > a.x && this.x < a.x + a.w && this.y < a.y);
        if (!dry) rain = 1;
      }
    }
    if (fan && !this.inFan) this.say("fan");
    this.inFan = fan;
    this.wet = Math.min(1, Math.max(0, this.wet + (rain ? dt * 0.7 * p.soak : -dt * 0.12)));
    if (this.balloon > 0) {
      this.balloon -= dt;
      wy += 3.4;
      this.stalled = false;
      if (this.balloon <= 0) this.say("pop");
    }
    if (this.rocket > 0) {
      this.rocket -= dt;
      this.v += (16 - this.v) * (1 - Math.exp(-dt * 5));
      this.stalled = false;
    }
    if (this.y > TOP) wy -= (this.y - TOP) * 5;
    const ease = 1 - Math.exp(-dt * 7);
    this.wind.x += (wx - this.wind.x) * ease;
    this.wind.y += (wy - this.wind.y) * ease;
    this.kick.x *= Math.exp(-dt * 2.4);
    this.kick.y *= Math.exp(-dt * 2.4);

    if (pressed) {
      if (this.puffs > 0) {
        this.puffs--;
        this.tally.puffs++;
        this.v += 3.4;
        this.stalled = false;
        if (Math.cos(this.angle) > 0 && this.angle < this.turns - 0.1) this.angle += (this.turns - 0.1 - this.angle) * 0.7;
        this.say("puff");
      } else this.say("empty");
    }

    // Steering. Letting go settles into a gentle glide.
    const place = course.place;
    const stall = p.stall * Math.sqrt(place.gravity);
    const grip = Math.min(1.3, Math.max(0.4, this.v / 9)) * (1 - this.bent * 0.15);
    let lean = stick.y;
    const tilt = this.angle - this.turns;
    if (this.easy && this.v < stall + 2.4 && tilt > -0.35 && tilt < 2) lean = Math.min(lean, -0.8);
    if (this.stalled) {
      this.angle += (this.turns - 1.05 - this.angle) * (1 - Math.exp(-dt * 3.4));
      if (this.v > stall + 1.6) this.stalled = false;
    } else if (lean) this.angle += lean * 2.7 * p.turn * grip * dt;
    else {
      // From upside down, carry on round to the nearest way up.
      const level = -0.07 + (tilt > Math.PI ? Math.PI * 2 : 0);
      this.angle += (level - tilt) * (1 - Math.exp(-dt * 1.9));
    }
    if (!this.stalled && this.rocket <= 0 && this.balloon <= 0 && this.v < stall && Math.sin(this.angle) > -0.25) {
      this.stalled = true;
      // Falling out of a stall is not a swoop, so holding up all the way gets nowhere.
      this.dropped = -8;
      this.v *= 0.7;
      this.say("stall");
      while (this.angle - this.turns > Math.PI) this.angle -= Math.PI * 2;
    }
    if (Math.abs(this.angle - this.turns) > Math.PI * 2 - 0.35) {
      this.turns += Math.sign(this.angle - this.turns) * Math.PI * 2;
      this.tally.loops++;
      this.worn += 0.16;
      // Going round and round on the spot earns nothing more.
      if (this.x > this.looped + 9) {
        this.looped = this.x;
        this.puffs = Math.min(MAX_PUFFS, this.puffs + 1);
        this.v += p.loop;
        this.say("loop");
        this.trick();
      }
    }

    const floor = this.floor();
    this.skimming = this.y - floor < 1.25 && this.v > 5 && Math.abs(Math.sin(this.angle)) < 0.5;
    if (this.skimming) {
      const far = this.v * Math.cos(this.angle) * dt;
      this.tally.skim += far;
      this.skimmed += far;
      if (this.skimmed > 14) {
        this.skimmed = 0;
        this.trick();
      }
    }
    const drag = 0.0125 * p.drag * place.air * this.tired * (1 + this.wet * 0.5 + this.bent * 0.12) * (this.skimming ? 0.35 * (this.v > 13 || this.tired > 1.8 ? Math.abs(p.skim) : p.skim) : 1) * (Math.abs(this.angle - this.turns) > 1.2 ? 2.4 : 1);
    this.v = Math.max(1.5, this.v - (G * place.gravity * Math.sin(this.angle) + drag * this.v * this.v) * dt);
    const slow = Math.min(5, (8 / Math.max(3, this.v)) ** 2);
    const sink = (0.52 * p.sink * place.gravity * slow * (this.skimming ? 0.25 : 1) + this.wet * 0.8) * Math.abs(Math.cos(this.angle));
    const dy = this.v * Math.sin(this.angle) - sink + this.wind.y + this.kick.y;
    this.x += (this.v * Math.cos(this.angle) + this.wind.x + this.kick.x) * dt;
    this.y += dy * dt;

    // Pulling out of a real dive catches the air and keeps extra speed.
    const nose = this.angle - this.turns;
    if (nose < -0.22 && nose > -2) this.dropped += Math.max(0, -this.v * Math.sin(this.angle)) * dt;
    else if (nose > 0.04) {
      if (this.dropped > 1.8 && this.v > 7) {
        this.v += 2.9 * p.swoop * Math.min(1, this.dropped / 5);
        this.tally.swoops++;
        this.say("swoop");
        this.trick();
      }
      this.dropped = 0;
    }
    this.tally.top = Math.max(this.tally.top, this.v);
    this.tally.high = Math.max(this.tally.high, this.y);
    this.touch();
    if (this.t > 300) this.down = true;
  }

  /** The highest thing below the plane. */
  floor() {
    let top = 0;
    for (const i of this.near) if (i.kind === "box" && !i.hang && this.x > i.x && this.x < i.x + i.w && i.y + i.h <= this.y + 0.3) top = Math.max(top, i.y + i.h);
    return top;
  }

  private touch() {
    for (const i of this.near) {
      if (this.taken.has(i.id)) continue;
      const { reach, boost } = this.traits;
      const far = Math.hypot(i.x - this.x, i.y - this.y) / reach;
      if (i.kind === "hoop" && Math.abs(i.x - this.x) < 0.4 && Math.abs(i.y - this.y) < (i.r + 0.2) * reach) {
        this.taken.add(i.id);
        this.tally.hoops++;
        this.v += 0.8;
        const hits = (this.setHits.get(i.set) ?? 0) + 1;
        this.setHits.set(i.set, hits);
        this.say(hits === 3 ? "set" : "hoop", i);
        this.trick();
        if (hits === 3) this.puffs = Math.min(MAX_PUFFS, this.puffs + 1);
      } else if (i.kind === "bird" && far < 1.7 && this.tow <= 0) {
        this.taken.add(i.id);
        this.tow = 1.7 * boost;
        this.stalled = false;
        this.tally.birds++;
        this.say("bird", i);
        this.trick();
      } else if (i.kind === "lantern" && far < 1.5) {
        this.taken.add(i.id);
        this.kick.y = 7.5 * Math.sqrt(this.traits.lift);
        this.v = Math.max(this.v, 7.5);
        this.stalled = false;
        this.tally.lanterns++;
        this.say("lantern", i);
        this.trick();
      } else if (i.kind === "zoom" && far < 1.8) {
        this.taken.add(i.id);
        this.v = Math.max(this.v + 3, 12) + 1.5 * boost;
        this.stalled = false;
        this.say("zoom", i);
        this.trick();
      } else if (i.kind === "gift" && far < 1.5) {
        this.taken.add(i.id);
        this.stalled = false;
        this.tally.gifts++;
        if (i.gift === "rocket") this.rocket = 1.6 * boost;
        else if (i.gift === "balloon") this.balloon = 2.4 * boost;
        else if (i.gift === "bubble") this.bubble = true;
        else this.puffs = Math.min(MAX_PUFFS, this.puffs + 2);
        this.say(i.gift, i);
        this.trick();
      } else if (i.kind === "horn" && far < 2) {
        this.taken.add(i.id);
        this.kick.x = 8;
        this.kick.y = 3;
        this.v += 2.5;
        this.stalled = false;
        this.say("horn", i);
      } else if (i.kind === "bang" && far < 3.6 && (this.t + i.late) % i.every < STEP) {
        this.kick.x = ((this.x - i.x) / Math.max(1, far)) * 5;
        this.kick.y = ((this.y - i.y) / Math.max(1, far)) * 7;
        this.say("bang", i);
      }
    }
    if (this.y <= 0.12) {
      this.y = 0.12;
      if (!this.bounces || this.v < 6 || Math.sin(this.angle) > -0.25) return this.land();
      this.bounces--;
      this.angle = this.turns + 0.4;
      this.v *= 0.85;
      this.kick.y = 3;
      this.dropped = 0;
      this.say("skip");
    }
    for (const i of this.near) {
      if (i.kind !== "box" || this.x < i.x || this.x > i.x + i.w || this.y < i.y || this.y > i.y + i.h) continue;
      const top = i.y + i.h;
      if (!i.hang && top - this.y < 0.45) {
        // Skipping along a table or a roof: pull up again, or slow down and stop.
        this.y = top;
        this.tow = 0;
        if (Math.sin(this.angle) < 0) this.angle = this.turns;
        this.v -= 7 * STEP;
        if (Math.round(this.t / STEP) % 14 === 0) this.say("scrape");
        if (this.v < 4) this.land();
        return;
      }
      this.tow = 0;
      if (this.bubble) {
        // The bubble pops in place of the plane, and carries it over.
        this.bubble = false;
        const low = i.y > 1.5 && (i.hang || this.y - i.y < i.h / 2);
        this.scramble = low ? { y: i.y - 0.3, dir: -1 } : { y: top + 0.35, dir: 1 };
        this.say("pop");
        return;
      }
      this.tally.bumps++;
      this.bent = Math.min(3, this.bent + 1 / this.traits.tough);
      this.v = Math.max(5.5, this.v * Math.min(0.97, 0.62 * this.traits.tough));
      this.rocket = this.balloon = 0;
      this.stalled = false;
      this.kick.x = this.kick.y = 0;
      // Slide to whichever open side is nearer.
      const under = i.y > 1.5 && (i.hang || this.y - i.y < i.h / 2);
      this.scramble = under ? { y: i.y - 0.3, dir: -1 } : { y: top + 0.35, dir: 1 };
      this.say("bump");
      return;
    }
  }
  /** One more trick in a row. Enough of them bring a burst of wind. */
  private trick() {
    this.chain++;
    this.chainLeft = ROLL_GAP;
    if (this.chain < ROLL) return;
    this.chain = 0;
    this.rocket = Math.max(this.rocket, 1.3 * this.traits.boost);
    this.tally.rolls++;
    this.say("roll");
  }
  private land() {
    this.down = true;
    this.stalled = this.skimming = false;
    this.say("land");
  }
  private slide(dt: number) {
    this.angle += (this.turns - this.angle) * (1 - Math.exp(-dt * 12));
    this.v -= 13 * dt;
    if (this.v <= 0) {
      this.v = 0;
      this.done = true;
      return;
    }
    this.x += this.v * dt;
    // It can slide off an edge and drop to whatever is below.
    this.y = Math.max(this.floor() || 0.12, this.y - 9 * dt);
  }
  private say(type: Noise, at: { x: number; y: number } = this) {
    this.happenings.push({ type, x: at.x, y: at.y });
  }
}
