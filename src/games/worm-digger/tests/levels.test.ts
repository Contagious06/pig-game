import { describe, expect, it } from "vitest";
import { BURROW, LEVELS } from "../rules/levels";
import { readRoom } from "../rules/room";
import { NOTHING, STEP, World } from "../rules/world";
import { Robot, solve } from "./robot";

/** How a child might finish each room. See Robot.obey for the orders. */
const WAYS: string[][] = [
  [
    "> 21, v 15, < 20",
    "> 7, v 13, > 14, v 17, < 10, > 14, ^ 9, >j 35",
    "> 7, hop, hop, > 10, wait 0.3, > 14, wait 0.6, v 14, > 27",
  ],
  [
    "> 14, < 13, >j 35",
    "> 11, < 10, >j 22, v 16, < 16, > 22, ^ 9, >j 35",
    "> 13.3, wait 1, >j 18, near 0, > 20, up 3.6, >j 34",
  ],
  [
    "> 12, use, use, use, wait 1, > 29, use, use, > 35",
    "> 5, near 0, > 7, far 0, > 17, use, >j 20, use, > 21.4, use, wait 0.2, near 1, > 24, far 1, >j 35",
    ">j 10, use, use, use, wait 1, <j 7, > 21.2, < 20, >j 35",
  ],
  [
    "> 9, >j 12, wait 0.4, >j 14, wait 0.4, >j 19, wait 0.4, >j 22, wait 0.4, >j 28, > 35",
    "> 11, use, swing>, grab, swing>, grab, swing>, > 32, < 27.5, use, swing<, grab, swing<, grab, swing<, < 2",
    "> 6, v 18, > 28, ^ 16, < 22, > 28, v 18, < 6, ^ 9, wait 0.5, > 8, >j 13, wait 0.4, >j 16, wait 0.4, >j 20, > 27.2, < 26, >j 35",
  ],
  [
    "> 22, fly 2, fly> 25, wait 0.5, use, > 34",
    "> 16, wait 3, < 32, > 36, wait 3, < 2",
    "> 8, use, > 15.2, > 16.2, wait 0.2, < 15, >j 19, wait 0.6, > 29, v 15, < 28.4, use, < 23, > 29, ^ 9, > 35",
  ],
  [
    "> 19, v 15, < 14, > 19, ^ 9, < 8, wait 6, > 36",
    "> 9.2, < 8, >j 17, v 15, < 16.3, use, < 15.5, use, < 11, > 17, ^ 9, > 24, fly 1, fly> 33, wait 0.6, < 32.3, use, < 29, > 33, fly 1, fly< 26, wait 1, > 35",
    "> 5, hop, hop, > 8, wait 0.3, > 11, wait 0.6, v 14, < 6, > 11, ^ 9, wait 0.5, > 17, v 15, > 30, < 17, ^ 9, wait 0.5, > 33",
  ],
  [
    "> 12, >j 34",
    "> 6, wait 1, > 12, wait 1, on red, >j 24.5, v 15, < 22, > 24.5, ^ 9, wait 0.5, >j 35",
    ">j 3, wait 0.3, > 6, wait 1, > 9, wait 2, > 20, near 0, > 22.4, up 5, > 34, < 19, > 35",
  ],
  [
    "> 9, swim 21 11, swim 21.5 17, swim 16 17, swim 21.5 17, swim 21 10, > 35",
    "> 11, > 17, swim 19.5 16, swim 19.5 10, > 36, wait 2, < 24, > 37.9, wait 2, < 2",
    "> 13, swim 14.5 13, swim 7.5 14, swim 8 16, swim 7.5 14, swim 14.5 14, swim 14.5 11, swim 22.5 11, swim 22.5 14, swim 29 14, swim 28.5 16, swim 29 14, swim 22.5 14, swim 22.5 10, > 36",
  ],
  [
    ">j 13, wait 1, v 12, wait 1, on red, > 13.3, leap 9, wait 0.5, >j 35",
    "> 9, wait 1, hole>, > 8, hole<, > 12, >j 13.5, > 17, hole>, wait 0.3, > 27, hole<, wait 0.3, < 15, <j 13.2, wait 0.35, > 35",
    "> 17, hole>, > 35, hole>, < 3",
  ],
  [
    ">j 15, wait 1.5, ring 8, < 6, ring 7, > 24, ring 9, > 35",
    "> 5, wait 3, < 19, > 24, wait 1.5, > 35",
    "> 4, > 7, swim 6.5 13, swim 9.5 15, swim 6.4 16, swim 9.5 15, swim 6.5 13, swim 9 11, >j 18, wait 2, v 13, wait 1, on red, > 18.4, leap 10, <j 4, wait 2, < 2.3, ring 7, >j 19, wait 2, > 20.5, ring 8, >j 33, wait 2, > 34.5, ring 9, <j 23, wait 2, < 21.4, ring 8, >j 29, wait 2, > 35",
  ],
];

describe.each(LEVELS.map((l, i) => ({ ...l, i })))("$name", ({ rooms, i }) => {
  it.each(rooms.map((r, j) => [j + 1, r] as const))("room %i makes sense as a puzzle", (n, plan) => {
    const answer = solve(plan);
    expect(answer.baby, "the baby can be reached").toBe(true);
    // Everything the firefly points to is really there and really needed.
    for (const m of plan.steps) expect(plan.map.join("")).toContain(m);
    const needed = [...plan.steps].filter((m) => "123456KAJS789".includes(m)).sort();
    if (n > 1 || i > 0) expect(needed.length + (plan.dark ? 1 : 0) + (plan.cannons ? 1 : 0)).toBeGreaterThan(0);
    for (const m of needed) {
      const without = { ...plan, map: plan.map.map((r) => r.replaceAll(m, ".")) };
      if (m === "A" && !plan.steps.includes("R") && !plan.map.join("").includes("R")) continue;
      expect(solve(without).baby, `the baby can be reached without ${m}`).toBe(false);
    }
    const all = solve({ ...plan, map: plan.map.map((r) => r.replaceAll("B", ".")) });
    expect(all.gems, "one gem, and it can be reached").toBe(1);
    expect(plan.map.join("").match(/[gG]/g)).toHaveLength(1);
  });

  it.each(rooms.map((_, j) => j + 1))("a robot finishes room %i", (n) => {
    // Alone, and again with three friends who just stand about.
    for (const players of [1, 4]) {
      const robot = new Robot(rooms[n - 1], players);
      robot.obey(WAYS[i][n - 1]);
      robot.hold({}, 0.5);
      expect(robot.world.won, `${players} playing`).toBe(true);
      if (players === 1) expect(robot.world.nextStep()).toBe(null);
    }
  });
});

/** Gems out in the open, by level and room. Leaves only come from sprouts, so each needs a way up. */
const GEMS: Record<string, string> = {
  "1-1": ">j 36, wait 0.5",
  "1-3": "> 17, hop, hop, vault>, > 20",
  "2-1": ">j 22, wait 2",
  "2-2": ">j 20, wait 0.95, > 25",
  "3-2": "> 5, near 0, > 7, far 0, > 17, use, >j 20, use, > 21.4, use, wait 0.2, near 1, > 25, hop, hop, vault>",
  "3-3": ">j 10, use, use, use, wait 1, > 23, near 0, vault>, up 4, > 29",
  "4-2": "> 11, use, swing>, grab, swing>, grab, swing>, > 30, wait 0.5, < 29, > 32, hop, hop, vault>, > 35",
  "4-3": "> 8, >j 13, wait 0.4, >j 16, wait 0.4, >j 21, wait 0.5, < 21, > 28, hop, hop, vault>, > 36",
  "6-1": "> 6, < 4.6, hop, hop, vault<",
  "6-3": "> 6, > 23, wait 0.2, hop, hop, >j 28, > 34",
  "7-1": "> 12, >j 22.2, wait 0.5, hop, hop, vault>, > 25",
  "7-2": ">j 21, wait 0.95, > 24, wait 1, < 24",
  "8-1": "> 9, swim 9 11, swim 8 15",
  "8-2": "> 17, swim 19.5 13, swim 19.5 15, swim 26 15, swim 26 16",
  "8-3": "> 7, > 13, swim 14.5 13, swim 15 16",
  "9-2": "> 9, wait 1, hole>, > 8, hole<, > 15, <j 13.2, wait 0.35, > 20",
  "9-3": "> 17, >j 21.5, wait 0.5, hop, hop, hop, vault>",
  "10-1": ">j 27, wait 1.5, >j 33, wait 1.5, jump, > 34, jump",
  "10-2": "> 3.4, vault<",
};
it.each(Object.entries(GEMS))("the gem in %s can be reached", (id, way) => {
  const [level, room] = id.split("-").map(Number);
  const robot = new Robot(LEVELS[level - 1].rooms[room - 1]);
  robot.obey(way);
  robot.hold({}, 0.5);
  expect(robot.world.gems[0].taken).toBe(true);
});

it("has a burrow with a tunnel for each level", () => {
  const world = new World(readRoom(BURROW));
  expect(world.room.at.p).toHaveLength(LEVELS.length);
  world.openTunnels = 1;
  const worm = world.addWorm(0);
  const run = (x: number, seconds: number) => {
    for (let t = 0; t < seconds; t += STEP) world.step([{ ...NOTHING, x }]);
  };
  const [first, second] = world.room.at.p;
  while (worm.x < second.x) run(1, STEP);
  const use = () => {
    world.step([{ ...NOTHING, use: true }]);
    run(0, 0.1);
  };
  use();
  // The second is still shut.
  expect(world.entered).toBe(-1);
  while (worm.x > first.x) run(-1, STEP);
  run(0, 1);
  // Standing at an open one does nothing until the use button is pressed.
  expect(world.entered).toBe(-1);
  use();
  expect(world.entered).toBe(0);
});
