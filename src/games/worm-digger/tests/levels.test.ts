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
];

describe.each(LEVELS.map((l, i) => ({ ...l, i })))("$name", ({ rooms, i }) => {
  it.each(rooms.map((r, j) => [j + 1, r] as const))("room %i makes sense as a puzzle", (n, plan) => {
    const answer = solve(plan);
    expect(answer.baby, "the baby can be reached").toBe(true);
    // Everything the firefly points to is really there and really needed.
    for (const m of plan.steps) expect(plan.map.join("")).toContain(m);
    const needed = [...plan.steps].filter((m) => "123456KAJ".includes(m)).sort();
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
