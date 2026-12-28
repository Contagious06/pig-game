import type { Controls, Device, Press } from "./controls";
import { Course, PLACES } from "./rules/course";
import { Flight, STEP, type Happening } from "./rules/flight";
import { EXTRAS, newKit, PAPERS, TRAILS, type Craft, type Kit } from "./rules/craft";
import { goalsNow, starsFor } from "./rules/goals";
import { Throwing, Workshop, type Hand } from "./rules/hands";
import { Pilot } from "./rules/pilot";
import { PLANES } from "./rules/planes";
import { points, storeSave, type Save } from "./save";
import type { Heard, Sound } from "./sound";

export type Screen = "home" | "join" | "places" | "wall" | "play" | "landed" | "round" | "winner";
export type Mode = "solo" | "contest" | "daily";
export const NAMES = ["Red", "Blue", "Green", "Yellow"];
export const ROUNDS = 3;
const TAPE = 1.3;

/** One person at one set of controls. */
export interface Seat {
  slot: number;
  device: Device;
  easy: boolean;
  ready: boolean;
  phase: "pick" | "wait" | "throw" | "fly" | "tape" | "done";
  workshop: Workshop;
  /** What each plane is made from. Alone, this is the saved one. */
  kits: Record<number, Kit>;
  throwing: Throwing;
  flight: Flight | null;
  /** The plane in hand. */
  craft: Craft | null;
  /** How far the tape measure has rolled out, from 0 to 1. */
  tape: number;
  rounds: number[];
  trail: number[];
  /** Counts up while clapping. */
  cheer: number;
}
/** How a flight alone turned out. */
export interface Landing {
  distance: number;
  before: number;
  best: boolean;
  stars: number;
  /** The goals that were on the go, and whether this flight finished them. */
  goals: { text: string; met: boolean }[];
  /** Papers, extras and trails just unlocked. */
  unlocked: string[];
  opened: string | null;
}
/** What happened to somebody, for the view to show. */
export type Told = { seat: Seat | null; what: Happening | { type: "throw" | "gold"; x: number; y: number } };

export const today = (d = new Date()) => d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
export const dailyPlace = (day: number) => (day * 7 + Math.floor(day / 100)) % PLACES.length;

/** Everything that happens from the title to the winner, with no drawing. */
export class Session {
  screen: Screen = "home";
  mode: Mode = "solo";
  place = 0;
  course: Course;
  seats: Seat[] = [];
  round = 0;
  landing: Landing | null = null;
  /** Shown to beat: a past best flight on this very course. */
  ghost: number[] = [];
  record = 0;
  told: Told[] = [];
  t = 0;
  /** A robot flies behind the menus. */
  demo!: { flight: Flight; pilot: Pilot; course: Course; place: number };
  private ticked = 0;

  constructor(private controls: Pick<Controls, "read">, private sound: Pick<Sound, "hear" | "setWind"> & { layers: number }, readonly save: Save) {
    this.course = new Course(PLACES[0], 1);
    this.newDemo(0);
  }
  private newDemo(place: number) {
    const course = new Course(PLACES[place], Math.floor(Math.random() * 1e6));
    this.demo = { place, course, pilot: new Pilot(1), flight: new Flight(course, { ...newKit(place % 4), plane: Math.floor(Math.random() * PLANES.length) }, 0.2, 1) };
  }
  /** Show a place behind the menu while it is being looked at. */
  preview(place: number) {
    if (this.demo.place !== place) this.newDemo(place);
  }

  // ---- Moving between screens -----------------------------------------------------------

  show(screen: Screen) {
    this.screen = screen;
  }
  home() {
    this.seats = [];
    this.show("home");
  }
  private seat(slot: number, device: Device, easy: boolean): Seat {
    return { slot, device, easy, ready: false, phase: "pick", workshop: new Workshop(0, {}, slot, 0, true), kits: this.mode === "contest" ? {} : this.save.kits, throwing: new Throwing(), flight: null, craft: null, tape: 0, rounds: [], trail: [], cheer: 0 };
  }
  startSolo() {
    this.mode = "solo";
    this.seats = [this.seat(0, "any", this.save.easy)];
    this.show("places");
  }
  startDaily() {
    this.mode = "daily";
    this.seats = [this.seat(0, "any", this.save.easy)];
    this.play(dailyPlace(today()));
  }
  startContest() {
    this.mode = "contest";
    this.seats = [];
    this.round = 0;
    this.show("join");
  }
  /** Who picks the next place: anybody at first, then whoever is last. */
  get chooser(): Seat | null {
    if (this.mode !== "contest" || !this.round) return null;
    return [...this.seats].sort((a, b) => Math.max(...a.rounds) - Math.max(...b.rounds))[0];
  }
  play(place: number) {
    this.place = place;
    // Alone, a place keeps its layout so it can be learned. A contest shuffles it every round.
    const seed = this.mode === "daily" ? today() : this.mode === "solo" ? PLACES[place].layout : Math.floor(Math.random() * 1e9);
    this.course = new Course(PLACES[place], seed);
    const best = this.mode === "solo" ? this.save.best[PLACES[place].id] : this.mode === "daily" && this.save.daily?.day === today() ? this.save.daily : null;
    this.ghost = best?.ghost ?? [];
    this.record = best?.distance ?? 0;
    this.landing = null;
    for (const s of this.seats) this.choose(s);
    this.show("play");
  }
  private choose(s: Seat) {
    const team = this.mode === "contest";
    // Everything is unlocked in a contest, so it is fair.
    Object.assign(s, { phase: "pick", workshop: new Workshop(s.craft?.plane ?? (team ? s.slot : this.save.last), s.kits, s.slot, team ? Infinity : points(this.save), team, team ? 45 : Infinity), flight: null, tape: 0, trail: [], cheer: 0 });
  }
  /** Straight back to throwing the same plane. */
  again() {
    const best = this.mode === "daily" ? this.save.daily : this.save.best[PLACES[this.place].id];
    this.ghost = best?.ghost ?? [];
    this.record = best?.distance ?? 0;
    this.course = new Course(PLACES[this.place], this.course.seed);
    this.landing = null;
    for (const s of this.seats) this.hold(s);
    this.show("play");
  }
  private hold(s: Seat) {
    Object.assign(s, { phase: "throw", throwing: new Throwing(this.mode === "contest" ? 14 : Infinity), flight: null, tape: 0, trail: [], cheer: 0 });
  }
  nextRound() {
    if (this.round < ROUNDS) return this.show("places");
    this.show("winner");
    this.sound.hear("win");
  }
  rematch() {
    this.round = 0;
    for (const s of this.seats) s.rounds = [];
    this.show("places");
  }

  // ---- Joining a contest ------------------------------------------------------------------

  press({ device, push }: Press) {
    if (this.screen !== "join") return;
    const at = this.seats.find((s) => s.device === device);
    if (!at) {
      const slot = [0, 1, 2, 3].find((n) => !this.seats.some((s) => s.slot === n));
      if (push !== "button" || slot === undefined) return;
      this.seats.push(this.seat(slot, device, false));
      this.seats.sort((a, b) => a.slot - b.slot);
      this.sound.hear("join");
    } else if (push === "button") {
      at.ready = !at.ready;
      this.sound.hear(at.ready ? "crisp" : "move");
      if (this.seats.length > 1 && this.seats.every((s) => s.ready)) this.show("places");
    } else if (push === "left") {
      this.seats = this.seats.filter((s) => s !== at);
      this.sound.hear("leave");
    } else if (push !== "right") {
      at.easy = !at.easy;
      this.sound.hear("move");
    }
  }

  // ---- Every frame ------------------------------------------------------------------------

  tick(dt: number) {
    this.t += dt;
    if (this.screen !== "play") {
      this.sound.setWind(0);
      this.sound.layers = this.screen === "winner" ? 4 : 1;
      if (["home", "join", "places", "wall"].includes(this.screen)) this.runDemo(dt);
      return;
    }
    this.ticked += dt;
    const steps = Math.floor(this.ticked / STEP);
    this.ticked -= steps * STEP;
    for (const s of this.seats) this.run(s, this.controls.read(s.device), dt, steps);
    const flying = this.seats.filter((s) => s.phase === "fly");
    this.sound.setWind(Math.max(0, ...flying.map((s) => (s.flight!.down ? 0 : s.flight!.v))));
    this.sound.layers = 1 + Math.min(3, Math.floor(Math.max(0, ...this.seats.map((s) => s.flight?.distance ?? 0)) / 80));
    // Everybody throws together, once the last plane is ready.
    if (this.seats.every((s) => s.phase === "wait")) for (const s of this.seats) this.hold(s);
    if (this.seats.length && this.seats.every((s) => s.phase === "done")) this.finish();
  }
  private runDemo(dt: number) {
    const { flight, pilot, course } = this.demo;
    for (let n = 0; n < Math.min(12, Math.round(dt / STEP)); n++) flight.step(pilot.fly(flight, course));
    for (const h of flight.happenings) this.told.push({ seat: null, what: h });
    flight.happenings.length = 0;
    if (flight.done) this.newDemo(this.screen === "home" ? (this.demo.place + 1) % PLACES.length : this.demo.place);
  }

  private run(s: Seat, hand: Hand, dt: number, steps: number) {
    if (s.phase === "pick") {
      const w = s.workshop;
      w.tick(hand, dt);
      for (const h of w.happened) this.sound.hear(h);
      w.happened.length = 0;
      if (!w.done) return;
      s.craft = w.craft;
      s.phase = "wait";
      if (this.mode === "contest") return;
      this.save.last = w.plane;
      storeSave(this.save);
    } else if (s.phase === "throw") {
      s.throwing.tick(hand, dt);
      if (!s.throwing.thrown) return;
      const { aim, power } = s.throwing;
      s.flight = new Flight(this.course, s.craft!, aim, power, s.easy);
      s.phase = "fly";
      const what = power === 1 ? "gold" : "throw";
      this.sound.hear("throw");
      if (power === 1) this.sound.hear("gold");
      this.told.push({ seat: s, what: { type: what, x: 0, y: s.flight.y } });
    } else if (s.phase === "fly") {
      const f = s.flight!;
      for (let n = 0; n < steps; n++) {
        f.step(hand);
        if (s.trail.length / 3 < f.t * 10) s.trail.push(Math.round(f.x * 100) / 100, Math.round(f.y * 100) / 100, Math.round(f.angle * 100) / 100);
      }
      for (const h of f.happenings) {
        this.told.push({ seat: s, what: h });
        this.sound.hear(h.type);
      }
      f.happenings.length = 0;
      if (f.done) s.phase = "tape";
    } else if (s.phase === "tape") {
      const was = Math.floor(s.tape * 16);
      s.tape = Math.min(1, s.tape + dt / TAPE);
      if (Math.floor(s.tape * 16) !== was) this.sound.hear("tick");
      if (s.tape === 1) s.phase = "done";
    }
    if (this.mode === "contest" && (s.phase === "done" || s.phase === "tape")) {
      s.cheer = Math.max(0, s.cheer - dt);
      if (hand.button && !s.cheer) {
        s.cheer = 0.45;
        this.sound.hear(hand.y ? "honk" : "clap");
      }
    }
  }

  private finish() {
    const { save } = this;
    save.flights += this.seats.length;
    for (const s of this.seats) save.planes[s.craft!.plane] = Math.max(save.planes[s.craft!.plane], s.flight!.distance);
    if (this.mode === "contest") {
      for (const s of this.seats) s.rounds.push(s.flight!.distance);
      this.round++;
      storeSave(save);
      this.show("round");
      this.sound.hear("star");
      return;
    }
    const [s] = this.seats;
    const { distance, tally } = s.flight!;
    const id = PLACES[this.place].id;
    const had = points(save);
    const before = this.record;
    const best = distance > before;
    const opens = this.place + 1 < PLACES.length ? PLACES[this.place + 1] : null;
    const count = () => starsFor(this.place, save.best[id]?.distance ?? 0) + save.goals.filter((g) => g.startsWith(`${id}:`)).length;
    const wasOpen = count() >= 2;
    let goals: Landing["goals"] = [];
    if (this.mode === "daily") {
      if (best) save.daily = { day: today(), distance, ghost: s.trail };
    } else {
      goals = goalsNow(id, save.goals).map((g) => {
        const met = g.met(tally, distance, s.craft!.plane);
        if (met) save.goals.push(`${id}:${g.id}`);
        return { text: g.text, met };
      });
      if (best) save.best[id] = { distance, ghost: s.trail, layout: PLACES[this.place].layout };
    }
    storeSave(save);
    const now = points(save);
    this.landing = {
      distance, before, best, stars: starsFor(this.place, distance), goals,
      unlocked: [PAPERS, EXTRAS, TRAILS].flatMap((list, i) => list.filter((p) => p.needs > had && p.needs <= now).map((p) => `${p.name} ${["paper", "", "trail"][i]}`.trim())),
      opened: opens && !wasOpen && count() >= 2 ? opens.name : null,
    };
    this.show("landed");
    this.sound.hear(best ? "best" : goals.some((g) => g.met) ? "star" : "clap");
  }
}

