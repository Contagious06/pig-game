import { describe, expect, it } from "vitest";
import { PRIZES } from "../rules/hats";
import { LEVELS } from "../rules/levels";
import { AIR, COLS, CRACKED, DIRT, MOSS, SAND, STONE, STREAM, readRoom, type RoomPlan } from "../rules/room";
import { NOTHING, STEP, World, insideRoom, type Hold } from "../rules/world";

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

describe("things in the way", () => {
  it("brings a boulder back when its bell is rung", () => {
    const { world, worm, hold } = fresh(plan("..W...O"));
    const [rock] = world.boulders;
    hold({ x: 1 }, 4, () => rock.x > 200);
    expect(rock.x).toBeGreaterThan(200);
    hold({ x: -1 }, 3, () => worm.x < rock.home.x + 4);
    // Walking past is not enough.
    expect(rock.x).toBeGreaterThan(200);
    hold({}, 0.2);
    hold({ jump: true }, 0.4);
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

describe("ice", () => {
  const rink = (top: string) => {
    const room = plan(top);
    room.map[10] = "####" + "I".repeat(36);
    return fresh(room);
  };
  it("keeps a boulder sliding until something stops it", () => {
    const { world, hold } = rink("..W.O.............X");
    hold({ x: 1 }, 0.6);
    hold({}, 3);
    expect(world.boulders[0].x).toBeCloseTo(18 * 16 - 7, -1);
    expect(world.boulders[0].vx).toBe(0);
  });
  it("passes the slide on to a second boulder", () => {
    const { world, hold } = rink("..W.O....O........X");
    hold({ x: 1 }, 0.6);
    hold({}, 3);
    expect(world.boulders[1].x).toBeGreaterThan(17 * 16);
    expect(world.boulders[1].x - world.boulders[0].x).toBeGreaterThan(13.9);
  });
});

describe("beetles", () => {
  it("turn at walls, and bounce a worm that lands on one", () => {
    const { world, worm, hold } = fresh(plan("..W.X..E...X"));
    let low = 999;
    let high = 0;
    hold({}, 8, () => ((low = Math.min(low, world.beetles[0].x)), (high = Math.max(high, world.beetles[0].x)), false));
    expect(low).toBeLessThan(5 * 16 + 9);
    expect(high).toBeGreaterThan(11 * 16 - 9);
    Object.assign(worm, { x: world.beetles[0].x, y: world.beetles[0].y - 40, vy: 50 });
    expect(hold({}, 1, () => worm.vy < -300)).toBe(true);
  });
  it("fly home when stuck, but stay on a button", () => {
    const pit = (floor: string) => {
      const room = plan("..W");
      room.map[8] = "..........XE.X" + ".".repeat(26);
      room.map[9] = `..W.......X${floor}X` + ".".repeat(26);
      return fresh(room);
    };
    const free = pit("X.");
    expect(free.hold({}, 30, () => free.world.beetles[0].fly > 0)).toBe(true);
    const busy = pit("X1");
    expect(busy.hold({}, 30, () => busy.world.beetles[0].fly > 0)).toBe(false);
    expect(busy.world.powered("red")).toBe(true);
  });
});

describe("magic holes", () => {
  it("carry worms, boulders and keys to the other end, and only once", () => {
    const { world, worm, hold } = fresh(plan("..W.K..O.U........U"));
    hold({ x: 1 }, 6, () => worm.x > 17 * 16);
    expect(world.boulders[0].x).toBeGreaterThan(17 * 16);
    hold({}, 1);
    expect(worm.x).toBeGreaterThan(17 * 16);
    expect(world.keys[0].x).toBeGreaterThan(16 * 16);
  });
});

describe("tunes and timers", () => {
  it("opens the door for the right order only, and never forgets good notes", () => {
    const room = plan("..W.7..8..9......n");
    room.song = { notes: "798", sign: [1, 1] };
    const { world, worm, hold } = fresh(room);
    const visit = (note: string) => {
      const b = world.bells.find((o) => o.note === note)!;
      Object.assign(worm, { x: 20, y: 154 });
      hold({}, 0.1);
      Object.assign(worm, { x: b.x, y: 154 });
      hold({}, 0.1);
      Object.assign(worm, { x: 20, y: 154 });
    };
    for (const n of "789") visit(n);
    expect(world.sung).toBe(false);
    visit("7");
    hold({}, 40);
    expect(world.progress).toBe(1);
    visit("9");
    visit("9");
    expect(world.progress).toBe(2);
    visit("8");
    expect(world.sung).toBe(true);
    hold({}, 0.1);
    expect(world.doors[0].open).toBe(true);
  });
  it("switches a timed lever off again", () => {
    const room = plan("..W...4");
    room.timed = { red: 3 };
    const { world, hold } = fresh(room);
    hold({ x: 1 }, 2, () => world.powered("red"));
    hold({ x: 1 }, 1);
    expect(world.powered("red")).toBe(true);
    hold({}, 3);
    expect(world.powered("red")).toBe(false);
  });
});

describe("the second burrow's new things", () => {
  const floor = (top: string, row10: string) => {
    const room = plan(top);
    room.map[10] = row10.padEnd(40, "#");
    return room;
  };
  it("belts carry worms, and turn around with their lever", () => {
    const room = floor("..W....................4", "}".repeat(20));
    room.beltBy = "red";
    const { world, worm, hold } = fresh(room);
    const { x } = worm;
    hold({}, 1);
    expect(worm.x).toBeGreaterThan(x + 40);
    world.switches[0].on = true;
    const far = worm.x;
    hold({}, 1);
    expect(worm.x).toBeLessThan(far - 40);
  });
  it("cookies crumble under a worm, and grow back", () => {
    const { world, worm, hold } = fresh(floor("..W", "======"));
    expect(hold({}, 2, () => worm.y > GROUND)).toBe(true);
    Object.assign(worm, { x: 300, y: 150 });
    hold({}, 4);
    expect(world.cookies.every((c) => c.state === "whole")).toBe(true);
  });
  it("honey can be climbed but not dug", () => {
    const room = plan("..W..Y");
    for (const y of [5, 6, 7, 8]) room.map[y] = ".....Y" + ".".repeat(34);
    const { world, worm, hold } = fresh(room);
    hold({ x: 1 }, 1);
    hold({ x: 1, y: -1 }, 2, () => worm.y < 80);
    expect(worm.y).toBeLessThan(80);
    expect(world.cells).toEqual(world.room.cells);
  });
  it("wind carries a jump further, until its lever stops it", () => {
    const room = plan("..W");
    room.winds = [{ at: [0, 0], size: [40, 10], push: 110, stop: "blue" }];
    const leap = (r: RoomPlan) => {
      const { worm, hold } = fresh(r);
      worm.x = 60;
      hold({ x: 1, jump: true }, 0.6);
      return worm.x;
    };
    expect(leap(room)).toBeGreaterThan(leap(plan("..W")) + 40);
  });
  it("flip bells swap the blocks, but never on top of a worm", () => {
    const { world, worm, hold } = fresh(plan("..W.+-"));
    worm.x = 88;
    world.flipped = true;
    hold({}, 0.1);
    expect(world.flips.map((f) => f.solid)).toEqual([false, false]);
    worm.x = 40;
    hold({}, 0.1);
    expect(world.flips.map((f) => f.solid)).toEqual([false, true]);
  });
  it("pumpkins are carried, thrown, and weigh buttons down", () => {
    const { world, worm, hold } = fresh(plan("..Wu.....1"));
    const [pumpkin] = world.boulders;
    hold({ use: true }, 0.05);
    hold({}, 0.1);
    expect(worm.holding).toBe(pumpkin);
    hold({ use: true }, 0.05);
    hold({}, 1.5);
    expect(worm.holding).toBe(null);
    expect(pumpkin.x).toBeGreaterThan(worm.x + 60);
    Object.assign(pumpkin, { x: 9 * 16 + 8 });
    hold({}, 0.1);
    expect(world.powered("red")).toBe(true);
  });
  it("gives back the pumpkin when the worm holding it leaves", () => {
    const { world, hold } = fresh(plan("..Wu"));
    hold({ use: true }, 0.05);
    world.removeWorm(0);
    expect(world.boulders[0]).toMatchObject({ held: null, ...world.boulders[0].home });
  });
  it("scales sink under the heavier side", () => {
    const room = plan("..W");
    room.scales = [{ pans: [[5, 7], [12, 7]], drop: 2 }];
    const { world, worm, hold } = fresh(room);
    const [a, b] = world.scales[0].pans;
    Object.assign(worm, { x: a.x, y: a.y - 8 });
    hold({}, 2);
    expect(a.y).toBeCloseTo(a.start.y + 32, 0);
    expect(b.y).toBeCloseTo(b.start.y - 32, 0);
    expect(worm.y).toBeCloseTo(a.y - 6, 0);
  });
  it("the mirror worm copies the first player backwards", () => {
    const { world, worm, hold } = fresh(plan("..W" + ".".repeat(34) + "w.."));
    hold({ x: 1 }, 1);
    expect(worm.x + world.twin!.x).toBeCloseTo(640, 0);
    expect(world.worms).toHaveLength(1);
  });
});

describe("the third burrow's new things", () => {
  /** A cave map with ground from row 10, and these rows in it from there on. */
  const deep = (...rows: string[]): RoomPlan => ({ goal: "", steps: "", map: [...Array<string>(9).fill(row(".")), "..W".padEnd(40, "."), ...rows.map((r) => r.padEnd(40, "#")), ...Array<string>(11 - rows.length).fill(row("#")), row("X")] });
  const count = (world: World, kind: number) => world.cells.filter((c) => c === kind).length;
  const walk = (t: ReturnType<typeof fresh>, tile: number) => t.hold({ x: Math.sign(tile * 16 + 8 - t.worm.x) }, 5, () => Math.abs(t.worm.x - tile * 16 - 8) < 2);

  it("sand pours into a hole without any getting lost, and weighs a button down", () => {
    const t = fresh(deep("######X:::X", "######X:::X", "######XX#XX", "######X...X", "######X.1.X", "######XXXXX"));
    const before = count(t.world, SAND);
    t.hold({}, 1);
    expect(count(t.world, SAND)).toBe(before);
    expect(t.world.powered("red")).toBe(false);
    for (const i of [0, 1, COLS, COLS + 1]) t.world.cells[24 * COLS + 16 + i] = AIR;
    t.hold({}, 3);
    expect(count(t.world, SAND)).toBe(before);
    expect(t.world.powered("red")).toBe(true);
  });
  it("spring water stays in its pool until somebody digs, then wakes a bean that can be climbed", () => {
    const t = fresh({ ...deep("##########", "#####.t.####", "#####...###", "##########", "########...#", "########.j.#", "#######XXXXX"), beans: [12] });
    t.hold({}, 3);
    expect(t.world.beans[0].awake).toBe(false);
    walk(t, 6);
    t.hold({ y: 1 }, 4, () => t.worm.y > 15 * 16 + 4);
    t.hold({ x: 1 }, 2, () => t.worm.x > 8 * 16 + 8);
    t.hold({}, 9);
    expect(t.world.beans[0].awake).toBe(true);
    expect(t.world.beans[0].grown).toBe(12 * 16);
    walk(t, 9);
    expect(t.hold({ y: -1 }, 5, () => t.worm.y < 6 * 16)).toBe(true);
    // Nobody is carried off by spring water, and it never floods the place.
    expect(t.worm.misses).toBe(0);
    expect(count(t.world, STREAM)).toBeLessThan(200);
  });
  it("boom berries break cracked rock but not stone, throw worms about, and grow back", () => {
    const t = fresh(plan("..Wx...Q.X"));
    const stone = count(t.world, STONE);
    t.hold({ use: true }, 0.05);
    expect(t.worm.holding?.boom).toBe(true);
    walk(t, 6);
    t.hold({ use: true, y: 1 }, 0.05);
    t.hold({}, 2);
    expect(count(t.world, CRACKED)).toBe(0);
    expect(count(t.world, STONE)).toBe(stone);
    expect(t.worm.mode).toBe("free");
    t.hold({}, 1.5);
    expect(t.world.boulders[0].x).toBe(t.world.boulders[0].home.x);
  });
  it("moss can be dug and grows back, but never over a worm", () => {
    const t = fresh(deep("#%%%%%"));
    const before = count(t.world, MOSS);
    t.hold({ y: 1 }, 0.3);
    expect(count(t.world, MOSS)).toBeLessThan(before);
    t.hold({}, 6);
    expect(count(t.world, MOSS)).toBeLessThan(before);
    t.hold({ jump: true }, 0.2);
    t.hold({ x: 1 }, 2);
    t.hold({}, 4);
    expect(count(t.world, MOSS)).toBe(before);
  });
  it("only the mole gets through clay", () => {
    const t = fresh(plan("X.D.&&..XW"));
    t.hold({}, 6);
    expect(t.world.cells.includes(17)).toBe(false);
    const own = fresh(plan("..W.&&"));
    own.hold({ x: 1 }, 2);
    expect(own.worm.x).toBeLessThan(4 * 16);
  });
  it("sunbeams turn at mirrors, and a boulder gets in the way", () => {
    const u = fresh({ ...plan("..W", "./....y"), beams: [{ at: [1, 0], dir: [0, 1] }] });
    u.hold({ x: -1 }, 0.1);
    expect(u.world.powered("gold")).toBe(false);
    u.hold({ use: true }, 0.05);
    u.hold({}, 0.1);
    expect(u.world.mirrors[0].slash).toBe(false);
    expect(u.world.powered("gold")).toBe(true);
    Object.assign(u.world.boulders, [{ ...new World(readRoom(plan("..W.O"))).boulders[0], x: 4 * 16 + 8, y: 9 * 16 + 9 }]);
    u.world.step([NOTHING]);
    expect(u.world.powered("gold")).toBe(false);
  });
  it("feather rocks fall up when the dirt over them goes, and press buttons on the ceiling", () => {
    const t = fresh(deep("######XXXXX", "######X.1.X", "######X...X", "######X###X", "######X#v#X", "######XXXXX"));
    expect(t.world.switches[0].ceiling).toBe(true);
    t.hold({}, 1);
    expect(t.world.powered("red")).toBe(false);
    for (const i of [0, 1, COLS, COLS + 1]) t.world.cells[26 * COLS + 16 + i] = AIR;
    t.hold({}, 2);
    expect(t.world.powered("red")).toBe(true);
  });
  it("a boulder drops even when the hole under it is half a step to one side", () => {
    const t = fresh(deep("####", "#######O", "####"));
    t.world.cells[24 * COLS + 15] = t.world.cells[25 * COLS + 15] = AIR;
    const { y } = t.world.boulders[0];
    t.hold({}, 1);
    expect(t.world.boulders[0].y).toBeGreaterThan(y + 12);
  });
  it("the nose warms up near buried keys, and the big lock needs all of them", () => {
    const t = fresh({ ...plan("..W.....H"), sniff: true, locks: 2, map: plan("..W.....H").map.map((r, y) => (y === 12 ? "##k###k" + r.slice(7) : r)) });
    expect(t.world.cell(4, 24)).toBe(DIRT);
    t.hold({}, 0.1);
    expect(t.world.warmth).toBeGreaterThan(0.5);
    t.hold({ y: 1 }, 3, () => !!t.world.keys[0].holder);
    t.hold({ y: -1 }, 3, () => t.worm.y < 9 * 16 + 11);
    t.hold({ x: 1, jump: true }, 0.3);
    walk(t, 7);
    t.hold({ x: 1 }, 0.5);
    expect(t.world.keys[0].used).toBe(true);
    expect(t.world.doors[0].open).toBe(false);
    Object.assign(t.world.keys[1], { x: t.worm.x, y: t.worm.y });
    t.hold({}, 0.3);
    expect(t.world.doors[0].open).toBe(true);
  });
});

describe("hats", () => {
  const wear = (hat: string, room = plan("..W")) => {
    const game = fresh(room);
    game.worm.hat = hat;
    return game;
  };
  const top = (hat: string, h: (t: number) => Partial<Hold>) => {
    const { worm, hold } = wear(hat);
    let best = worm.y;
    let aloft = 0;
    for (let t = 0; t < 2.5; t += STEP) {
      hold(h(t), STEP);
      best = Math.min(best, worm.y);
      if (!worm.grounded) aloft += STEP;
    }
    return { high: GROUND - best, aloft };
  };
  const jump = () => ({ jump: true });
  it("change how a worm moves", () => {
    expect(top("party", jump).high).toBeGreaterThan(top("", jump).high + 12);
    expect(top("wizard", jump).aloft).toBeGreaterThan(top("", jump).aloft + 0.2);
    const twice = (t: number) => ({ jump: t < 0.2 || (t > 0.3 && t < 0.5) });
    expect(top("star", twice).high).toBeGreaterThan(top("", twice).high + 20);
    const gone = (hat: string, h: Partial<Hold>) => {
      const { worm, hold } = wear(hat);
      const { x, y } = worm;
      hold(h, 0.8);
      return Math.hypot(worm.x - x, worm.y - y);
    };
    expect(gone("bunny", { x: 1 })).toBeGreaterThan(gone("", { x: 1 }) * 1.15);
    expect(gone("viking", { y: 1 })).toBeGreaterThan(gone("", { y: 1 }) * 1.3);
  });
  it("help with boulders, crumbs, water and the dark", () => {
    const pushed = (hat: string) => {
      const { world, hold } = wear(hat, plan("..W.O"));
      hold({ x: 1 }, 1.5);
      return world.boulders[0].x;
    };
    expect(pushed("pirate")).toBeGreaterThan(pushed("") + 20);
    const far = plan("..W");
    far.map[7] = "...o" + ".".repeat(36);
    const magnet = wear("crown", far);
    magnet.hold({}, 1);
    expect(magnet.world.crumbs[0].taken).toBe(true);
    const pool = plan("..W");
    pool.map[10] = "#####~~~~~~" + "#".repeat(29);
    pool.map[11] = "#####XXXXXX" + "#".repeat(29);
    const duck = wear("duck", pool);
    expect(duck.hold({ x: 1 }, 5, () => duck.worm.x > 12 * 16)).toBe(true);
    expect(duck.worm.misses).toBe(0);
    const world = new World(readRoom(plan("..W")));
    expect(world.addWorm(1, "sunflower").lamp).toBe(true);
  });
  it("go on and off at the hook", () => {
    const { world, worm, hold } = fresh();
    world.hats = [{ x: worm.x, y: worm.y - 30, hat: PRIZES[0].hat }];
    hold({ jump: true }, 0.8);
    hold({}, 0.3);
    expect(worm.hat).toBe("crown");
    hold({ jump: true }, 0.8);
    expect(worm.hat).toBe("");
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
    if (i % 30 === 0) holds = world.worms.map(() => ({ x: pick(), y: pick(), jump: random() < 0.5, use: random() < 0.3 }));
    world.step(holds);
    for (const w of world.everyone) {
      if (!insideRoom(w) || Number.isNaN(w.y)) throw new Error(`Left the room at ${w.x}, ${w.y}`);
      if (w.mode === "free" && world.blocked(w.x, w.y)) throw new Error(`Inside something at ${w.x}, ${w.y}`);
    }
  }
});
