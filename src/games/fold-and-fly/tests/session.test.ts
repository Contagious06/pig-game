import { afterEach, describe, expect, it, vi } from "vitest";
import type { Device } from "../controls";
import { Course, PLACES } from "../rules/course";
import { Flight } from "../rules/flight";
import { PAPERS, newKit } from "../rules/craft";
import { REST, Throwing, Workshop, type Hand } from "../rules/hands";
import { Pilot } from "../rules/pilot";
import { PLANES } from "../rules/planes";
import { isOpen, loadSave, points } from "../save";
import { ROUNDS, Session } from "../session";

const press: Hand = { ...REST, button: true };
const right: Hand = { ...REST, x: 1 };
const left: Hand = { ...REST, x: -1 };
const quiet = () => ({ hear() {}, setWind() {}, layers: 0 });
const store = (text: string | null = null) => {
  const kept = new Map(text === null ? [] : [["fold-and-fly", text]]);
  vi.stubGlobal("localStorage", { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => kept.set(k, v) });
};
afterEach(() => vi.unstubAllGlobals());

describe("the workshop", () => {
  const down: Hand = { ...REST, y: -1 };
  const tap = (w: Workshop, ...hands: Hand[]) => { for (const h of hands) for (const k of [h, REST]) w.tick(k, 1 / 60); };
  const make = (points = 0, team = false, limit = Infinity) => {
    const w = new Workshop(0, {}, 0, points, team, limit);
    w.tick(REST, 1 / 60);
    return w;
  };
  it("changes the plane, then its paper, and remembers the paper for each plane", () => {
    const w = make();
    tap(w, right, down, right);
    expect([w.plane, w.craft.paper]).toEqual([1, "graph"]);
    tap(w, { ...REST, y: 1 }, right);
    expect([w.plane, w.craft.paper]).toEqual([2, "plain"]);
    tap(w, left, press);
    expect([w.done, w.craft.plane, w.craft.paper]).toEqual([true, 1, "graph"]);
  });
  it("goes right round every plane", () => {
    const w = make();
    tap(w, left);
    expect(w.plane).toBe(PLANES.length - 1);
    tap(w, right);
    expect(w.plane).toBe(0);
  });
  it("only offers papers that are unlocked", () => {
    const seen = (points: number) => {
      const w = make(points);
      tap(w, down);
      return new Set(Array.from({ length: PAPERS.length }, () => (tap(w, right), w.craft.paper))).size;
    };
    expect(seen(0)).toBe(PAPERS.filter((p) => !p.needs).length);
    expect(seen(Infinity)).toBe(PAPERS.length);
  });
  it("keeps changing while the stick is held", () => {
    const w = make();
    for (let i = 0; i < 60; i++) w.tick(right, 1 / 60);
    expect(w.plane).toBeGreaterThan(3);
  });
  it("ignores a button still held from the menu", () => {
    const w = new Workshop(0, {}, 0, 0, false);
    for (let i = 0; i < 30; i++) w.tick(press, 1 / 60);
    expect(w.done).toBe(false);
  });
  it("starts by itself when time is up in a contest", () => {
    const w = make(0, true, 3);
    expect(w.rows).not.toContain("colour");
    for (let i = 0; i < 200; i++) w.tick(REST, 1 / 60);
    expect(w.done).toBe(true);
  });
});

describe("throwing", () => {
  const pull = (s: number) => {
    const t = new Throwing();
    t.tick(REST, 1 / 60);
    for (let n = 0; n < Math.round(s * 60); n++) t.tick(press, 1 / 60);
    t.tick(REST, 1 / 60);
    return t;
  };
  it("is perfect when let go on gold", () => {
    expect(pull(0.75).power).toBe(1);
    expect(pull(0.05).power).toBeLessThan(0.5);
    expect(pull(0.05).thrown).toBe(true);
  });
  it("ignores a button still held from the workshop", () => {
    const t = new Throwing();
    for (let n = 0; n < 60; n++) t.tick(press, 1 / 60);
    expect([t.pulling, t.thrown]).toEqual([false, false]);
  });
});

/** Plays with robot hands on every device. */
function table(save = loadSave()) {
  const pilots = new Map<Device, Pilot>();
  const s: Session = new Session({
    read(device) {
      const seat = s.seats.find((o) => o.device === device)!;
      if (!pilots.has(device)) pilots.set(device, new Pilot(seat.slot / 3));
      if (seat.phase === "pick") return { ...REST, button: s.t % 0.5 < 0.1 };
      if (seat.phase === "throw") return { ...REST, button: seat.throwing.t > 0.1 && !seat.throwing.gold };
      if (seat.phase === "fly") return { x: 0, ...pilots.get(device)!.fly(seat.flight!, s.course) };
      return REST;
    },
  }, quiet(), save);
  const until = (screen: string) => {
    for (let n = 0; s.screen !== screen; n++) {
      if (n > 60 * 400) throw new Error(`Never reached ${screen}, stuck on ${s.screen}`);
      s.tick(1 / 60);
      s.told.length = 0;
    }
  };
  return { s, until };
}

describe("flying alone", () => {
  it("picks, throws, flies, lands, and saves the best", () => {
    store();
    const { s, until } = table();
    s.startSolo();
    expect(s.screen).toBe("places");
    s.play(0);
    until("landed");
    const first = s.landing!;
    expect(first.best).toBe(true);
    expect(first.goals).toHaveLength(3);
    const saved = loadSave();
    expect(saved.best.hallway.distance).toBe(first.distance);
    expect(saved.best.hallway.ghost.length).toBeGreaterThan(30);
    expect(saved.last).toBe(s.seats[0].craft!.plane);
    expect(saved.kits[saved.last]).toEqual(s.seats[0].kits[saved.last]);
    // Again means straight to throwing, on the same layout, against that flight.
    const { seed } = s.course;
    s.again();
    expect([s.seats[0].phase, s.course.seed, s.record]).toEqual(["throw", seed, first.distance]);
    until("landed");
    expect(s.save.flights).toBe(2);
  });

  it("opens the next place after two stars or goals", () => {
    store();
    const save = loadSave();
    expect([isOpen(save, 0), isOpen(save, 1)]).toEqual([true, false]);
    save.best.hallway = { distance: 120, ghost: [] };
    expect(isOpen(save, 1)).toBe(false);
    save.goals.push("hallway:loop1");
    expect([isOpen(save, 1), isOpen(save, 2), points(save)]).toEqual([true, false, 2]);
  });

  it("keeps the throw of the day apart", () => {
    store();
    const { s, until } = table();
    s.startDaily();
    until("landed");
    expect(s.save.daily!.distance).toBe(s.landing!.distance);
    expect([s.save.best, s.save.goals]).toEqual([{}, []]);
  });
});

describe("a contest", () => {
  it("plays three rounds, and whoever is last picks the next place", () => {
    store();
    const { s, until } = table();
    s.startContest();
    for (const device of ["left", "right", "pad0", "pad1"] as const) s.press({ device, push: "button" });
    expect(s.seats.map((o) => o.slot)).toEqual([0, 1, 2, 3]);
    for (const { device } of s.seats) s.press({ device, push: "button" });
    expect([s.screen, s.chooser]).toEqual(["places", null]);
    for (let round = 1; round <= ROUNDS; round++) {
      s.play(round);
      until("round");
      expect(s.seats.every((o) => o.rounds.length === round)).toBe(true);
      const bests = s.seats.map((o) => Math.max(...o.rounds));
      expect(Math.max(...s.chooser!.rounds)).toBe(Math.min(...bests));
      s.nextRound();
    }
    expect(s.screen).toBe("winner");
    s.rematch();
    expect([s.screen, s.round, s.seats.flatMap((o) => o.rounds)]).toEqual(["places", 0, []]);
  });

  it("needs two people, and lets them leave", () => {
    store();
    const { s } = table();
    s.startContest();
    s.press({ device: "left", push: "button" });
    s.press({ device: "left", push: "button" });
    expect(s.screen).toBe("join");
    s.press({ device: "left", push: "left" });
    expect(s.seats).toEqual([]);
  });

  it("goes on without somebody who walks away", () => {
    store();
    const s = new Session({ read: () => REST }, quiet(), loadSave());
    s.startContest();
    for (const push of ["button", "button"] as const) for (const device of ["left", "right"] as const) s.press({ device, push });
    s.play(0);
    for (let n = 0; n < 60 * 240 && s.screen === "play"; n++) s.tick(1 / 60);
    expect(s.screen).toBe("round");
  });
});

describe("saving", () => {
  it.each(["", "null", "{\"last\":{\"plane\":3,\"crisp\":2},\"paper\":\"gold\"}", "7", "[]", "{bad", '{"best":{"hallway":7},"planes":"x","goals":[1,null],"last":99,"kits":{"0":{"paper":"cheese","colour":"red","pattern":4},"1":7,"99":{}},"daily":5,"flights":"many"}'])("starts safely from %j", (text) => {
    store(text);
    const save = loadSave();
    expect(save.planes).toHaveLength(PLANES.length);
    expect(save.goals).toEqual([]);
    expect(Number.isFinite(points(save))).toBe(true);
const f = new Flight(new Course(PLACES[0], 1), { ...newKit(), ...save.kits[0], plane: save.last }, 0, 1);
    f.step(REST);
    expect(Number.isFinite(f.v)).toBe(true);
  });
});
