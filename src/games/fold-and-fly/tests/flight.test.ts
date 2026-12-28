import { describe, expect, it } from "vitest";
import { Course, dice, PLACES } from "../rules/course";
import { EXTRAS, newKit, PAPERS, statsOf, TIPS, traitsOf, TRAILS, WINGS, type Kit } from "../rules/craft";
import { Flight, MAX_PUFFS, type Stick } from "../rules/flight";
import { GOALS, goalsNow } from "../rules/goals";
import { Pilot } from "../rules/pilot";
import { area, bounds, LONG, WIDE } from "../rules/origami";
import { flatPlane, PLANES } from "../rules/planes";

type Hands = (f: Flight, c: Course) => Stick;
const skimmer: Hands = (f) => {
  const want = Math.max(-0.35, Math.min(0.4, (f.floor() + 0.75 - f.y) * 0.35 + 0.03));
  return { y: Math.abs(want - f.angle) < 0.03 ? 0 : Math.sign(want - f.angle), button: false };
};
const idle: Hands = () => ({ y: 0, button: false });
const robot = (skill: number): Hands => {
  const pilot = new Pilot(skill);
  return (f, c) => pilot.fly(f, c);
};
function fly(place: number, seed: number, plane: number, hands: Hands, power = 0.9, easy = false, kit: Partial<Kit> = {}) {
  const course = new Course(PLACES[place], seed);
  const f = new Flight(course, { ...newKit(), ...kit, plane }, 0.12, power, easy);
  while (!f.done) f.step(hands(f, course));
  return f;
}
const mean = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length;
const seeds = [1, 8, 15, 22, 29, 36, 43, 50, 57, 64];
const ids = PLANES.map((_, i) => i);

describe("places", () => {
  it.each(PLACES.map((p) => p.name))("%s is the same for everybody with the same seed", (name) => {
    const place = PLACES.find((p) => p.name === name)!;
    const [a, b, other] = [new Course(place, 5), new Course(place, 5), new Course(place, 6)];
    a.reach(800);
    // Reaching a place in small steps must not change what is there.
    for (let x = 0; x <= 800; x += 9) b.reach(x);
    b.reach(800);
    other.reach(800);
    expect(b.items).toEqual(a.items);
    expect(other.items).not.toEqual(a.items);
  });
});

describe("folded paper", () => {
  it.each(PLANES.map((p, i) => [p.name, i] as const))("%s uses the whole sheet, folded evenly", (_, id) => {
    const layers = flatPlane(id);
    // Folding never makes or loses paper.
    expect(layers.reduce((n, l) => n + area(l.points), 0)).toBeCloseTo(WIDE * 2 * LONG, -2);
    const { left, right, top, bottom } = bounds(layers);
    expect(left).toBeCloseTo(-right, 3);
    expect(right).toBeLessThanOrEqual(WIDE + 0.01);
    expect(bottom - top).toBeGreaterThan(140);
  });
  it("gives every plane its own shape", () => {
    expect(new Set(PLANES.map((_, i) => JSON.stringify(flatPlane(i).map((l) => l.points)))).size).toBe(PLANES.length);
  });
});

describe("planes", () => {
  // Every plane in every place, once for all of these checks.
  const far = PLACES.map((_, place) => ids.map((plane) => mean(seeds.slice(0, 6).map((s) => fly(place, s, plane, robot(1)).distance))));

  it("go clearly different distances, but none is hopeless", () => {
    for (const row of far) {
      expect(Math.max(...row) / Math.min(...row)).toBeGreaterThan(1.2);
      expect(Math.max(...row) / Math.min(...row)).toBeLessThan(2.1);
    }
  });
  it("are not all beaten by the same one", () => {
    const winners = far.map((row) => row.indexOf(Math.max(...row)));
    expect(new Set(winners).size).toBeGreaterThan(1);
  });
  it("each have something they do best", () => {
    const all = ids.map((plane) => traitsOf({ ...newKit(), plane }));
    const most = (key: "gold" | "swoop" | "loop" | "puffs" | "lift" | "tough" | "reach" | "turn") => PLANES[all.reduce((b, t, i) => (t[key] > all[b][key] ? i : b), 0)].name;
    const least = (key: "sink" | "stall" | "skim") => PLANES[all.reduce((b, t, i) => (t[key] < all[b][key] ? i : b), 0)].name;
    expect([most("gold"), most("swoop"), least("sink"), most("loop"), most("puffs"), most("lift"), least("stall"), least("skim"), most("tough"), most("reach"), most("turn")])
      .toEqual(["Arrow", "Swift", "Albatross", "Bumblebee", "Puffin", "Moth", "Cloud", "Stingray", "Hammerhead", "Hawk", "Firefly"]);
  });
});

describe("customising", () => {
  it("changes how every plane flies", () => {
    for (const [key, list] of [["paper", PAPERS], ["wings", WINGS], ["tips", TIPS], ["extra", EXTRAS]] as const) {
      for (const part of list.slice(1)) for (const plane of ids) {
        const changed = { ...newKit(), plane, [key]: part.id };
        expect(traitsOf(changed), part.name).not.toEqual(traitsOf({ ...newKit(), plane }));
        expect(statsOf(changed).every(([, v]) => v > 0 && v <= 1)).toBe(true);
      }
    }
  });
  it("never makes a part too good or useless", () => {
    const score = (kit: Partial<Kit>) => mean([0, 3, 7].flatMap((plane) => [0, 1, 4].flatMap((place) => seeds.slice(0, 4).map((s) => fly(place, s, plane, robot(1), 1, false, kit).distance))));
    const plain = score({});
    for (const [key, list] of [["paper", PAPERS], ["wings", WINGS], ["tips", TIPS], ["extra", EXTRAS]] as const) for (const part of list.slice(1)) {
      const k = score({ [key]: part.id }) / plain;
      expect(k, part.name).toBeGreaterThan(0.8);
      expect(k, part.name).toBeLessThan(1.25);
    }
  }, 30000);
  it("only looks different with another colour, pattern or trail", () => {
    const [a, b] = [{}, { colour: 5, pattern: "hearts", trail: "rainbow" }].map((kit) => fly(0, 3, 2, robot(1), 1, false, kit).distance);
    expect(a).toBe(b);
  });
});

describe("flying", () => {
  it.each(PLACES.map((p, i) => [p.name, i] as const))("swooping goes much further than doing nothing in %s", (_, place) => {
    const [still, swooping] = [idle, null].map((hands) => mean(ids.flatMap((plane) => seeds.slice(0, 5).map((s) => fly(place, s, plane, hands ?? robot(1)).distance))));
    expect(swooping).toBeGreaterThan(still * 1.9);
    expect(still).toBeGreaterThan(40);
  });

  it("always comes down, whatever is pressed", () => {
    for (let n = 0; n < 60; n++) {
      const roll = dice(n);
      let hold: Stick = { y: 0, button: false };
      let left = 0;
      const course = new Course(PLACES[n % 6], n);
      const f = new Flight(course, { ...newKit(), plane: n % 12, paper: PAPERS[n % PAPERS.length].id, extra: EXTRAS[n % EXTRAS.length].id }, roll() - 0.35, roll(), n % 5 === 0);
      while (!f.done) {
        if (left-- <= 0) {
          hold = { y: Math.floor(roll() * 3) - 1, button: roll() < 0.4 };
          left = roll() * 120;
        }
        f.step(hold);
        if (!Number.isFinite(f.x + f.y + f.v + f.angle) || f.puffs > MAX_PUFFS || f.y < 0 || f.y > 40) throw new Error(`Flight ${n} broke at ${f.t}`);
      }
      expect(f.t).toBeLessThan(301);
    }
  });

  it("does not reward holding up all the way", () => {
    for (const button of [false, true]) {
      const far = ids.flatMap((plane) => seeds.map((s) => fly(0, s, plane, (f) => ({ y: 1, button: button && f.t % 0.8 < 0.05 })).distance));
      expect(mean(far)).toBeLessThan(200);
    }
  });

  it("can loop with every plane", () => {
    for (const plane of ids) {
      let up = false;
      const f = fly(0, 5, plane, (p) => {
        up ||= p.y < 3;
        return { y: up ? 1 : -1, button: up && p.t % 0.5 < 0.1 };
      });
      expect(f.tally.loops, PLANES[plane].name).toBeGreaterThan(0);
    }
  });

  it("does not let anybody loop for ever on the spot", () => {
    for (const plane of ids) for (const kit of [{}, { paper: "comic", extra: "flaps" }]) {
      const f = fly(0, 3, plane, (p) => ({ y: 1, button: p.t % 0.5 < 0.1 }), 1, false, kit);
      expect(f.tally.loops, PLANES[plane].name).toBeLessThan(25);
      expect(f.t).toBeLessThan(120);
    }
  });

  it("bounces off the ground once, then lands", () => {
    const f = new Flight(new Course(PLACES[0], 1), { ...newKit(), plane: 0 }, 0, 1);
    while (!f.done) f.step({ y: -1, button: false });
    expect(f.happenings.filter((h) => h.type === "skip")).toHaveLength(1);
    expect(f.happenings.filter((h) => h.type === "land")).toHaveLength(1);
  });

  it("puffs three times, once for each press", () => {
    const f = new Flight(new Course(PLACES[0], 1), { ...newKit(), plane: 0 }, 0.1, 1);
    for (let i = 0; i < 30; i++) f.step({ y: 0, button: true });
    expect(f.tally.puffs).toBe(0);
    for (let i = 0; i < 5; i++) for (const button of [false, true]) f.step({ y: 0, button });
    expect(f.tally.puffs).toBe(3);
    expect(f.puffs).toBe(0);
  });

  it("does not let anybody skim for ever", () => {
    for (const plane of [0, 8]) for (const s of seeds.slice(0, 5)) expect(fly(2, s, plane, skimmer, 1).distance).toBeLessThan(700);
  });

  it("gives each boost a clear effect", () => {
    for (const gift of ["rocket", "balloon", "bubble", "puffs"] as const) {
      const course = new Course(PLACES[0], 1);
      course.reach(200);
      course.items.length = 0;
      course.add({ kind: "gift", gift, x: 2, y: 5 });
      const f = new Flight(course, { ...newKit(), plane: 0 }, 0, 0.6);
      while (!f.tally.gifts && !f.done) f.step({ y: 0, button: false });
      const [v, y] = [f.v, f.y];
      for (let i = 0; i < 100; i++) f.step({ y: 0, button: false });
      if (gift === "rocket") expect(f.v).toBeGreaterThan(v + 3);
      if (gift === "balloon") expect(f.y).toBeGreaterThan(y + 1);
      if (gift === "bubble") expect(f.bubble).toBe(true);
      if (gift === "puffs") expect(f.puffs).toBe(5);
    }
  });

  it("takes the first bump in a bubble", () => {
    const course = new Course(PLACES[0], 1);
    course.reach(200);
    course.items.length = 0;
    course.add({ kind: "box", skin: "shelf", x: 6, y: 0, w: 2, h: 9 });
    const f = new Flight(course, { ...newKit(), plane: 0 }, 0, 1);
    f.bubble = true;
    while (!f.done) f.step({ y: 0, button: false });
    expect(f.tally.bumps).toBe(0);
    expect(f.x).toBeGreaterThan(8);
  });

  it("rewards five tricks in a row", () => {
    const f = fly(0, 8, 0, robot(1), 1);
    expect(f.tally.rolls).toBeGreaterThan(0);
    expect(f.tally.rolls).toBeLessThan(20);
  });

  it("stops easy flying from stalling when somebody holds up", () => {
    const stalls = (easy: boolean) => fly(0, 3, 0, () => ({ y: 1, button: false }), 0.3, easy).happenings.filter((h) => h.type === "stall").length;
    expect(stalls(false)).toBeGreaterThan(0);
    expect(stalls(true)).toBeLessThan(stalls(false));
  });
});

describe("goals", () => {
  it.each(PLACES.map((p, i) => [p.name, p.id, i] as const))("%s has goals that can be done", (_, id, place) => {
    const goals = GOALS[id];
    expect(new Set(goals.map((g) => g.id)).size).toBe(goals.length);
    // Goals about flying itself, tried by robots on the layout people play alone. Loops have their own test.
    const flights = ids.flatMap((plane) => [robot(0), robot(0.5), robot(1), skimmer].map((hands) => [plane, fly(place, PLACES[place].layout, plane, hands, 1)] as const));
    const missed = goals.filter((g) => !/^(loop|calm|high)/.test(g.id) && !flights.some(([plane, f]) => g.met(f.tally, f.distance, plane)));
    expect(missed.map((g) => g.text)).toEqual([]);
    const course = new Course(PLACES[place], PLACES[place].layout);
    const count = (kind: string) => course.between(0, 400).filter((i) => i.kind === kind).length;
    for (const g of goals) {
      const n = Number(g.id.replace(/\D/g, ""));
      if (g.id.startsWith("hoop")) expect(count("hoop")).toBeGreaterThanOrEqual(n * 1.5);
      if (g.id.startsWith("bird")) expect(count("bird")).toBeGreaterThanOrEqual(n);
      if (g.id.startsWith("lamp")) expect(count("lantern")).toBeGreaterThanOrEqual(n * 1.5);
    }
  });

  it("shows three at a time and moves on", () => {
    const [a, b, c, d] = GOALS.hallway;
    expect(goalsNow("hallway", [])).toEqual([a, b, c]);
    expect(goalsNow("hallway", [`hallway:${b.id}`])).toEqual([a, c, d]);
    expect(goalsNow("hallway", GOALS.hallway.map((g) => `hallway:${g.id}`))).toEqual([]);
  });

  it("has enough stars and goals to unlock everything", () => {
    expect(Math.max(...[...PAPERS, ...EXTRAS, ...TRAILS].map((p) => p.needs))).toBeLessThanOrEqual(PLACES.length * 3 + Object.values(GOALS).flat().length);
  });
});
