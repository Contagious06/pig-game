import { describe, expect, it } from "vitest";
import { LEVELS } from "../rules/levels";
import { STONE, readRoom, type RoomPlan } from "../rules/room";
import { MAX_LEAVES, NOTHING, STEP, World, insideRoom, type Hold } from "../rules/world";

const row = (ch: string) => ch.repeat(40);
const plan = (...top: string[]): RoomPlan => ({
  goal: "", steps: "",
  map: [...Array<string>(10 - top.length).fill(row(".")), ...top.map((r) => r.padEnd(40, ".")), ...Array<string>(4).fill(row("#")), "#".repeat(24) + "X".repeat(16), ...Array<string>(6).fill(row("#")), row("X")],
});
const fresh = (room = plan("..W")) => {
  const world = new World(readRoom(room));
  const worm = world.addWorm();
  const hold = (h: Partial<Hold>, seconds: number, until?: () => boolean) => {
    for (let t = 0; t < seconds; t += STEP) {
      world.step([{ ...NOTHING, ...h }]);
      expect(world.blocked(worm.x, worm.y), `inside something at ${worm.x}, ${worm.y}`).toBe(false);
      if (until?.()) return true;
    }
    return !until;
  };
  hold({}, 0.3);
  return { world, worm, hold };
};
/** The top of the ground where the worm starts. */
const GROUND = 160;

describe("moving", () => {
  it("jumps about two worms high, and lower when let go early", () => {
    const top = (held: number) => {
      const { worm, hold } = fresh();
      let best = worm.y;
      const track = () => ((best = Math.min(best, worm.y)), false);
      hold({ jump: true }, held, track);
      hold({}, 0.6, track);
      return GROUND - 6 - best;
    };
    expect(top(0.5)).toBeGreaterThan(38);
    expect(top(0.5)).toBeLessThan(48);
    expect(top(0.05)).toBeLessThan(30);
  });
});

describe("digging", () => {
  it("digs down, then climbs back out onto the grass", () => {
    const { world, worm, hold } = fresh();
    hold({ y: 1 }, 0.7);
    expect(worm.y).toBeGreaterThan(GROUND + 30);
    hold({}, 1);
    hold({ y: -1 }, 1.5, () => worm.y < GROUND - 12);
    hold({}, 0.8);
    expect(worm.grounded).toBe(true);
    expect(worm.y).toBeCloseTo(GROUND - 6, 0);
    expect(world.cells).not.toEqual(world.room.cells);
  });

  it("digs sideways from halfway down a hole without falling", () => {
    const { worm, hold } = fresh();
    hold({ y: 1 }, 0.7);
    const { x, y } = worm;
    hold({ x: 1 }, 1);
    expect(worm.x).toBeGreaterThan(x + 50);
    expect(Math.abs(worm.y - y)).toBeLessThan(6);
    hold({ y: -1 }, 2, () => worm.y < GROUND - 8);
    expect(worm.y).toBeLessThan(GROUND);
  });

  it("digs up from the middle of a tunnel, and from right beside stone", () => {
    for (const back of [0, 0.4]) {
      const { worm, hold } = fresh();
      hold({ x: 1 }, 2.9);
      hold({ y: 1 }, 0.9);
      hold({ x: 1 }, 2);
      hold({ x: -1 }, back);
      hold({}, 0.2);
      hold({ y: -1 }, 2.5, () => worm.y < GROUND - 8);
      expect(worm.y).toBeLessThan(GROUND);
    }
  });

  it("cannot dig stone", () => {
    const { world, worm, hold } = fresh();
    const stone = () => world.cells.reduce((n, c) => n + (c === STONE ? 1 : 0), 0);
    const before = stone();
    hold({ y: 1 }, 6);
    expect(worm.y).toBeLessThan(336);
    expect(stone()).toBe(before);
  });
});

describe("leaves", () => {
  it("allows six in the air, then needs solid ground for another", () => {
    const { worm, hold } = fresh();
    for (let i = 0; i < 10; i++) {
      hold({ jump: true }, 0.3);
      hold({ build: true }, 0.05);
      hold({}, 0.5);
    }
    expect(worm.leaves).toHaveLength(MAX_LEAVES);
    const first = worm.leaves[0];
    hold({ y: 1 }, 2.5, () => worm.y > GROUND - 7);
    hold({}, 0.1);
    hold({ build: true }, 0.05);
    expect(worm.leaves).toHaveLength(MAX_LEAVES);
    expect(worm.leaves).not.toContain(first);
  });
});

describe("things in the way", () => {
  it("brings a boulder back when its bell is rung", () => {
    const { world, worm, hold } = fresh(plan("..W...O"));
    const [rock] = world.boulders;
    hold({ x: 1 }, 4, () => rock.x > 200);
    expect(rock.x).toBeGreaterThan(200);
    hold({ x: -1 }, 3, () => worm.x < rock.home.x + 4);
    expect(rock.x).toBe(rock.home.x);
  });

  it("drops a boulder when the dirt under it is dug away", () => {
    const { world, worm, hold } = fresh(plan("..W...O"));
    hold({ x: 1 }, 1, () => worm.x > 62);
    hold({ y: 1 }, 0.2);
    hold({ x: 1 }, 1.2);
    hold({}, 1);
    expect(world.boulders[0].y).toBeGreaterThan(world.boulders[0].home.y + 10);
  });

  it("closes a button door again, but never on top of a worm", () => {
    const { world, worm, hold } = fresh(plan(".............a", "..W......1...a"));
    hold({ x: 1 }, 2, () => worm.x > 150);
    expect(world.doors[0].open).toBe(true);
    hold({ x: 1 }, 2);
    expect(world.doors[0].open).toBe(false);
    expect(worm.x).toBeLessThan(208);
  });

  it("fishes worms out of water", () => {
    const pool = plan("..W");
    pool.map[10] = "#####~~~~~~" + "#".repeat(29);
    pool.map[11] = "#####XXXXXX" + "#".repeat(29);
    const { worm, hold } = fresh(pool);
    expect(hold({ x: 1 }, 2, () => worm.mode === "carried")).toBe(true);
    hold({}, 1.5);
    expect(worm.mode).toBe("free");
    expect(worm.x).toBeLessThan(80);
    expect(worm.grounded).toBe(true);
  });
});

describe("friends", () => {
  it("bounces off a friend who has coiled up", () => {
    const room = plan("....W");
    room.map[10] = "X".repeat(40);
    const { world, worm, hold } = fresh(room);
    const friend = world.addWorm(1);
    friend.x = worm.x + 40;
    const step = (h: Partial<Hold>, seconds: number, best = { y: 999 }) => {
      for (let t = 0; t < seconds; t += STEP) {
        world.step([{ ...NOTHING, ...h }, { ...NOTHING, y: 1 }]);
        best.y = Math.min(best.y, worm.y);
      }
      return best.y;
    };
    step({}, 0.2);
    expect(friend.coil).toBe(true);
    step({ x: 1, jump: true }, 0.38);
    expect(step({}, 0.9)).toBeLessThan(GROUND - 80);
    hold({}, 0.1);
  });

  it("gives back the key when the worm holding it leaves", () => {
    const { world, worm, hold } = fresh(plan("..W..K"));
    hold({ x: 1 }, 1);
    expect(world.keys[0].holder).toBe(worm);
    world.removeWorm(0);
    expect(world.keys[0].holder).toBe(null);
    expect(world.keys[0].x).toBe(world.room.at.K[0].x);
  });
});

it.each(LEVELS.flatMap((l) => l.rooms.map((r, i) => [`${l.name} ${i + 1}`, r] as const)))("four button mashers cannot break %s", (_, room) => {
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const pick = () => Math.floor(random() * 3) - 1;
  const world = new World(readRoom(room));
  for (let i = 0; i < 4; i++) world.addWorm(i);
  let holds: Hold[] = [];
  for (let i = 0; i < 60 * 120; i++) {
    if (i % 30 === 0) holds = world.worms.map(() => ({ x: pick(), y: pick(), jump: random() < 0.5, build: random() < 0.2, use: random() < 0.3 }));
    world.step(holds);
    for (const w of world.worms) {
      if (!insideRoom(w) || Number.isNaN(w.y)) throw new Error(`Left the room at ${w.x}, ${w.y}`);
      if (w.mode === "free" && world.blocked(w.x, w.y)) throw new Error(`Inside something at ${w.x}, ${w.y}`);
    }
  }
});
