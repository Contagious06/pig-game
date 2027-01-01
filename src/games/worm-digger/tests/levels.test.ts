import { describe, expect, it } from "vitest";
import { BURROWS, LEVELS, PER_BURROW } from "../rules/levels";
import { SWITCHES, readRoom } from "../rules/room";
import { NOTHING, PASSAGE, STEP, World } from "../rules/world";
import { Robot, solve } from "./robot";

/** How a child might finish each room. See Robot.obey for the orders. */
const WAYS: string[][] = [
  [
    "> 21, v 15, < 20",
    "> 7, v 13, > 14, v 17, < 10, > 14, ^ 9, >j 35",
    "> 7.5, leap 6, > 10, wait 0.3, > 14, wait 0.6, v 14, > 27",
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
    "> 3.6, >j 4.6, bounce> 7.5, wait 0.3, > 11, wait 0.6, v 14, < 6, > 11, ^ 9, wait 0.5, > 17, v 15, > 30, < 17, ^ 9, wait 0.5, > 33",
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
  [
    "> 7.2, over> 11, over> 13.5, over> 18, > 19, wait 0.2, > 25, over> 28.4, > 36",
    "> 4, over> 6, over< 5, > 5.3, over> 9, over> 12, > 25, over> 28, > 29, on blue, > 35",
    "> 4, over> 8.5, > 10, over> 13.5, > 16, over> 19.2, > 22, over> 26.3, > 27, > 29, < 26.3, over< 23, < 8, over< 4, > 21, > 23, over> 26, > 35",
  ],
  [
    "> 10.2, over> 13.5, over> 17.5, over> 21.5, over> 25.5, over> 29.5, over> 33.5, > 38, wait 3, < 33, over< 29.5, over< 25.5, over< 21.5, over< 17.5, over< 13.5, over< 9.5, < 3",
    "> 3, over> 5.5, > 6, over> 8.5, over> 12, > 18.9, wait 1.5, over> 21.5, > 22.9, over> 27.5, > 35",
    "> 11, over> 14, > 15, over> 18.5, < 18, over< 15, < 14, > 15, over> 18.5, > 20, over> 24, > 35",
  ],
  [
    "> 9, leap 2, > 13, wait 0.5, > 19, leap 2, > 35",
    "> 11, cling> 12 3, > 19.5, wait 1, over> 23, cling> 24 3, > 27, > 30, wait 1, > 35",
    "> 5.3, cling> 8 5, > 10, cling> 13 4, > 15, cling> 18 4, > 20.6, wait 0.5, < 21.5, cling> 23 3, > 25, over> 29, > 36",
  ],
  [
    "> 7.3, over> 16.1, over> 17.5, > 18, over> 23.5, > 25, over> 30.5, < 30.2, > 36",
    "v 14, > 10, < 2, ^ 9, > 27, over> 31, > 35",
    "> 5.3, rise 9 2.6, rise 15 2.6, rise 21 2.6, rise 27 2.6, > 34, > 36, < 31, > 35",
  ],
  [
    "> 11.5, over> 15.5, > 16, flip, > 18, over> 21.5, > 24.3, over> 27.5, > 28.6, flip, > 35",
    "> 5, flip, > 9.6, vault>, > 12, over> 14, > 17.5, wait 0.3, over> 20.5, > 22.2, wait 0.6, > 24.6, flip, wait 1, > 35",
    "> 5.3, over> 8.5, > 10, over> 14.5, > 16, over> 20.5, < 21, jump, > 22, over> 26.5, > 28, over> 31.5, > 36",
  ],
  [
    "> 7.2, blow 0, rise 8 3, over> 11, > 18, over> 20.3, blow 1, rise 21 0.8, > 24.3, > 26, > 29, wait 1, > 35",
    "> 5.3, blow 0, rise 8 3.5, wait 0.4, rise 13 3.5, wait 0.4, rise 18 2.7, > 22.5, > 24, > 35",
    "> 5, blow 0, rise 6 4, over> 9, > 11, over> 14.5, > 15, over> 18.5, > 19, over> 22.5, > 23, > 26, blow 1, rise 27 2, over> 29.5, > 35",
  ],
  [
    "> 5.5, use, > 8, over> 10.5, > 13, over> 15, > 17, drop, > 35",
    "> 3.3, use, > 5, over> 9.2, toss, < 8.1, use, near 0, > 11, far 0, > 15.8, over> 20, > 24.6, lob, > 35",
    "> 4, use, > 5, over> 9.5, > 11, lob, < 9, use, > 10, drop, < 9.7, over> 10.9, over> 12.8, > 17.2, over> 20, > 35",
  ],
  [
    "> 8.3, wait 1.5, over> 12.5, > 13.5, over> 15.5, > 17, over> 20.5, > 22, > 35",
    "cling> 4 4, > 7, over> 12.5, > 13.4, flip, over> 16, up 5.2, over> 20.5, > 23, > 35",
    "> 5.2, over> 8.5, > 10, over> 13.5, > 15, over> 17.5, over> 20.5, > 21, over> 23.5, > 25, over> 29.3, > 36",
  ],
  [
    "> 8, wait 0.2, > 12, over> 13, > 16",
    "> 5, over> 9.3, > 10.2, over> 14, > 16",
    "> 3.3, flip, > 7.1, over> 11, > 16",
  ],
  [
    "> 4, use, > 6.5, over> 9.5, > 14.3, over> 17.5, > 18, over> 21.5, > 22, over> 25, vault>, > 27.2, drop, over> 30, > 35",
    "> 5.3, blow 0, rise 8 3, cling> 13 2, > 15, over> 19.5, > 21, over> 25.5, > 26, over> 31.5, > 35, < 30, > 35",
    "> 4, use, > 7, cling> 7 3, > 10, > 12.5, drop, over> 17, > 21, > 22.5, flip, < 18, blow 0, rise 18 2, > 21, > 24, > 34",
  ],
  [
    "> 11, v 16, > 15, ^ 11, wait 1, v 15, > 35",
    "> 13, v 18, leap 11, < 9.2, ^ 5, < 5, v 11, > 12.6, wait 1, > 14, wait 0.3, < 11.8, > 22, wait 0.3, mine^ 2, wait 1, v 17, > 23.5, wait 0.5, > 36",
    "> 20, v 12, < 14, v 17, leap 12, > 20, ^ 8, < 13.2, ^ 4, < 10, v 8, > 19.3, wait 1, > 22, v 12, < 14.7, wait 1, < 14, wait 0.5, > 15.5, wait 0.5, < 12, > 25, ^ 15, > 36",
  ],
  [
    "> 12, v 13, wait 3, < 8, ^ 5.4, > 16.5, v 13, wait 3, < 8, ^ 5.4, > 20.5, v 13, wait 5, > 33",
    "> 10, v 16, > 15, wait 0.3, mine^ 1, wait 1, v 16, > 35",
    "> 9, v 8, > 18, wait 3, < 16, wait 1, ^ 12, < 15, wait 0.3, over> 18, vault>, > 26",
  ],
  [
    "> 6, v 18, > 16, wait 14, > 19, ^ 2.5, > 27",
    "> 17, v 18, < 9, wait 15, > 25.5, wait 15, > 26, ^ 3.5, > 28, > 35",
    "> 14, v 13, v 18, < 8, > 33, < 14, wait 15, ^ 7, > 35",
  ],
  [
    "> 4, use, > 14, drop, < 11, wait 1, < 4, use, > 26, drop, < 23, wait 1.5, > 35",
    "> 3.3, use, > 8, over> 13.3, > 14, over> 16, > 25, drop, < 21, wait 1, > 25, wait 1, > 33",
    "> 3.3, use, > 16.1, lob, < 12, wait 2, > 19, over> 23, > 35",
  ],
  [
    "> 10, ^ 3, > 16, > 19, > 35",
    "> 11, v 17, > 15, mine^ 2.5, wait 1, > 35",
    "< 4, > 12, ^ 4, > 14, v 9, > 35",
  ],
  [
    "> 15, v 10, v 15, wait 20, > 34",
    "> 12, v 14, > 22, v 16, vault<, < 18, on red, over> 23.5, > 35",
    "> 15, v 15.9, vault>, > 17.5, ^ 5.4, > 21, v 15.9, vault<, < 19, ^ 5.4, < 18.5, over< 16.4, over< 12.5, < 6, v 12, ^ 5.4, > 13, over> 17, > 18, over> 23, > 28.5, v 14, on red, on blue, > 36",
  ],
  [
    "> 12, v 16, > 35",
    "> 8, v 16, use, > 20, ^ 9, > 21, v 15, > 35",
    "> 12, use, v 15, use, > 16.6, < 16, v 18, > 18, ^ 16, wait 1, > 19, ^ 15, > 25, v 15, > 36",
  ],
  [
    "> 9, v 10, > 15, v 15, > 17, wait 3, > 35",
    "vault>, > 15, v 12.6, wait 4, > 24",
    "v 10, > 10, v 16, < 8, wait 3, ^ 10, < 7.9, > 17, ^ 5.4, > 25, v 18, leap 15, ^ 5.4, < 17.5, v 10, > 24.3, wait 1, v 17, wait 0.5, > 29, ^ 17, > 36",
  ],
  [
    "> 15.5, v 16, > 35",
    "> 6, v 18, ^ 5, > 17, v 10, ^ 5, > 25, v 18, ^ 15, > 35",
    "> 11, v 14, ^ 5.4, > 18.5, v 17, > 20, < 18.5, ^ 5.4, < 13, over< 8.5, < 2, use, > 9, over> 13, > 16.3, over> 21, > 24, drop, < 21, wait 1, > 25, v 9, ^ 5.4, > 29, v 16, > 36",
  ],
  [
    "> 4, use, > 9.4, toss, wait 5, > 10, over> 14, > 32",
    "> 7, v 11, v 17, > 13, wait 4, > 18, ^ 10, > 23, v 16, < 21, wait 3, v 16, > 36",
    "> 4, v 18, > 5.8, wait 0.3, mine^ 1.5, wait 1, > 14, v 18, wait 4, > 20.8, wait 0.3, leap 9.4, > 21.5, vault>, > 23, over> 24.5, wait 1, > 33",
  ],
];

describe.each(LEVELS.map((l, i) => ({ ...l, i })))("$name", ({ rooms, i }) => {
  it.each(rooms.map((r, j) => [j + 1, r] as const))("room %i makes sense as a puzzle", (n, plan) => {
    const answer = solve(plan);
    expect(answer.baby, "the baby can be reached").toBe(true);
    // Everything the firefly points to is really there and really needed.
    for (const m of plan.steps) expect(plan.map.join("")).toContain(m);
    const needed = [...plan.steps].filter((m) => "123456KAJS789xDkiy".includes(m)).sort();
    if (n > 1 || i > 0) expect(needed.length + (plan.dark ? 1 : 0) + (plan.cannons ? 1 : 0) + ([..."f:jQvO"].some((m) => plan.steps.includes(m)) ? 1 : 0)).toBeGreaterThan(0);
    for (const m of needed) {
      // Some berries and moles help with a button, and not with what is in the way.
      if ((m === "x" && !solve({ ...plan, map: plan.map.map((r) => r.replaceAll("x", ".")) }).marks.includes("Q") && plan.steps.includes("1")) || (m === "D" && !plan.map.join("").includes("&")) || (m === "D" && plan.steps.includes("2"))) continue;
      // A lever can let water out, and a berry can uncover one of several keys.
      if ((SWITCHES[m] && plan.steps.includes("i") && m !== "i" && plan.map.join("").includes("a")) || (m === "x" && plan.locks)) continue;
      const without = { ...plan, map: plan.map.map((r) => r.replaceAll(m, ".")) };
      // Some levers work belts and wind instead of a door.
      if (SWITCHES[m] && [plan.beltBy, ...(plan.winds ?? []).flatMap((w) => [w.by, w.stop])].includes(SWITCHES[m])) continue;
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

/** Gems out in the open, by level and room. */
const GEMS: Record<string, string> = {
  "1-1": ">j 36, wait 0.5",
  "1-3": "> 7.5, leap 6, > 17.5, leap 3, > 20",
  "2-1": ">j 22, wait 2",
  "2-2": ">j 20, wait 0.95, > 25",
  "3-2": "> 5, near 0, > 7, far 0, > 17, use, >j 20, use, > 21.4, use, wait 0.2, near 1, > 25, far 1, >j 28, bounce< 27",
  "3-3": ">j 10, use, use, use, wait 1, > 23, near 0, vault>, up 4, > 29",
  "4-2": "> 11, use, swing>, grab, swing>, grab, swing>, >j 29.8, > 30.5, < 30, bounce> 35",
  "4-3": "> 8, >j 13, wait 0.4, >j 16, wait 0.4, >j 21, wait 0.5, >j 25.8, bounce> 31, > 36",
  "6-1": ">j 5, bounce< 2",
  "6-3": "> 21.7, bounce> 28, > 34",
  "7-1": "> 12, >j 19, wait 2, >j 24, wait 1, < 23.2, bounce> 26",
  "7-2": ">j 21, wait 0.95, > 24, wait 1, < 24",
  "8-1": "> 9, swim 9 11, swim 8 15",
  "8-2": "> 17, swim 19.5 13, swim 19.5 15, swim 26 15, swim 26 16",
  "8-3": "> 7, > 13, swim 14.5 13, swim 15 16",
  "9-2": "> 9, wait 1, hole>, > 8, hole<, > 15, <j 13.2, wait 0.35, > 20",
  "9-3": "> 14.6, bounce< 9",
  "10-1": ">j 27, wait 1.5, >j 33, wait 1.5, jump, > 34, jump",
  "10-2": "> 3.4, vault<",
  "11-1": "> 7.2, over> 11, over> 13.5, over> 18, < 17, over< 13, < 12",
  "11-2": "> 4, over> 6, over< 5, < 4.2, over< 2, < 1",
  "11-3": "> 4, over> 8.5, > 10, over> 13.5, > 16, over> 19.3, < 19, over< 16, < 15",
  "12-1": "> 10.2, over> 13.5, over> 17.5, over> 21.5, over> 25.5, over> 29.5, over> 33.5, > 37.5, over< 36, < 35, over< 33, < 32, over< 29, < 28, over< 25, < 24, over< 21, < 20",
  "12-2": "> 3, over> 5.5, > 6, over> 8.5, < 8, over< 5, < 4",
  "12-3": "> 11, over> 14, > 15, over> 18.5, < 18, over< 15, < 13, over< 11",
  "13-1": "> 9, leap 2, > 11, wait 0.3, < 10, over< 6, < 5",
  "13-2": "> 11, cling> 12 3, < 13, over< 9, < 8",
  "13-3": "> 5.3, cling> 8 5, < 9, over< 5, < 4",
  "14-1": "> 7.3, over> 16.1, over> 17.5, > 18, over> 23.5, > 25, over> 27.5, > 28",
  "14-2": "> 8.5, over> 12.5, > 12.6, < 12.2, over< 6, < 5",
  "14-3": "> 5.3, rise 9 2.6, rise 15 2.6, rise 21 2.6, rise 27 2.6",
  "15-1": "> 11.5, over> 15.5, > 16, flip, > 18, over> 21.5, > 24.3, over> 27.5, > 28.6, flip, < 27.8, vault<, < 25, over< 23, < 22",
  "15-2": "< 1.5, v 16, > 6",
  "15-3": "> 5.3, over> 8.5, > 10, over> 14.5, > 16, over> 20.5, > 22, over> 26.5, > 28, < 28, jump",
  "16-1": "> 7.2, blow 0, rise 8 2, < 5, < 4",
  "16-2": "> 5.3, blow 0, rise 8 3.5, wait 0.4, rise 13 2.6",
  "16-3": "< 1.5, v 17, > 5",
  "17-1": "> 8, over> 10.5, > 13, over> 15, > 20, over> 24.3, > 25",
  "17-2": "> 3.3, use, > 5, over> 9.2, toss, < 8.1, use, near 0, > 11, far 0, > 15.8, over> 19.2, < 19.1, drop, over< 18.2, > 18.2, over> 20.5, > 21",
  "18-1": "> 8.3, wait 1.5, over> 12.5, > 13.5, over> 15.5, < 15, over< 12, < 11",
  "18-3": "> 5.2, over> 8.5, > 10, over> 13.5, > 15, over> 17.5, over> 20.5, < 20, over< 17, < 16",
  "19-2": "> 5, over> 9.3",
  "19-3": "> 3.3, flip, > 4, over> 5.9, jump",
  "19-1": "> 8, wait 0.2, > 12, over> 12.5, jump",
  "20-1": "> 5.5, vault>, over> 10.5",
  "20-3": "> 4, use, > 7, cling> 7 3, > 10, > 22.5, flip, < 18, blow 0, rise 18 2, > 21, > 22, over> 27, > 36",
  "20-2": "> 5.3, blow 0, rise 8 3, cling> 13 2, > 15, over> 19.5, > 21, over> 23",
  "21-1": "< 1, v 14, > 4",
  "21-2": "< 0, v 16, > 3",
  "21-3": "> 26, v 17, < 20, v 19, > 23",
  "22-1": "< 0, v 17, > 3",
  "22-2": "> 20, v 19, > 23",
  "22-3": "> 4, v 15, > 7",
  "23-1": "> 6, v 18, > 16, wait 14, > 19, ^ 2.5, over< 14.6, < 14",
  "23-2": "> 32, v 15, > 35",
  "23-3": "> 14, v 13, v 18, > 33, < 14, leap 13, > 19",
  "24-1": "> 4, use, > 14, drop, < 11, wait 1, > 18.5, over> 21",
  "24-2": "> 8.3, over> 13.5, > 14, over> 16, > 29.5, vault>",
  "24-3": "> 5.5, over> 7.5, over> 10.5",
  "25-1": "> 10, ^ 7, > 12",
  "25-2": "< 2, v 13, > 5",
  "25-3": "> 9, ^ 4, > 14, v 9, > 20, ^ 4",
  "26-1": "> 27, v 8, > 30",
  "26-2": "> 2, v 17, > 5",
  "26-3": "< 1, v 18, > 7",
  "27-1": "> 19, v 10, > 22",
  "27-2": "> 10, v 11, > 13",
  "27-3": "< 2, v 13, > 5",
  "28-1": "< 1, v 15, > 4",
  "28-2": "> 4, v 14, > 7",
  "28-3": "< 0, v 18, > 3",
  "29-1": "< 2, v 18, > 5",
  "29-2": "> 11, v 16, > 14",
  "29-3": "v 16, < 0, v 18, > 3",
  "30-1": "> 4, use, > 9.4, toss, wait 5, > 10, over> 14, > 28, < 27.3, vault<",
  "30-2": "< 0, v 19, > 3",
  "30-3": "> 20.5, vault>, over> 25.5, vault>, > 36",
};
it.each(Object.entries(GEMS))("the gem in %s can be reached", (id, way) => {
  const [level, room] = id.split("-").map(Number);
  const robot = new Robot(LEVELS[level - 1].rooms[room - 1]);
  robot.obey(way);
  robot.hold({}, 0.5);
  expect(robot.world.gems[0].taken).toBe(true);
});

/** Worms that missed the key or the lever and dropped down the far side can go back for it. Where they stand, the way, and where it ends. */
const BACK: Record<string, [[number, number], string, [number, number]]> = {
  "12-2": [[18, 9], "< 17, over< 13.3, over< 9, < 5", [5, 9]],
  "12-3": [[28, 9], "< 27.4, cling< 27 2", [25, 2]],
  "13-1": [[25, 9], "< 23.4, cling< 23 2", [22, 2]],
  "15-3": [[32, 5], "flip, < 31.1, over< 27", [27, 5]],
  "16-1": [[29, 9], "< 28.4, cling< 28 1", [26, 1]],
  "16-2": [[29, 9], "vault<, < 27, over< 24", [24, 5]],
  "16-3": [[27, 9], "< 25.4, cling< 25 4", [23, 4]],
  "17-1": [[25, 9], "< 24.4, vault<, over< 20", [20, 5]],
  "17-3": [[25, 9], "< 24.4, vault<, over< 20", [20, 6]],
  "18-1": [[28, 9], "< 27.4, vault<, over< 23", [23, 5]],
  "18-2": [[26, 9], "< 25.4, cling< 25 4", [23, 4]],
  "20-2": [[29, 9], "cling> 30 4", [31, 4]],
  "20-3": [[13, 9], "< 11.4, cling< 11 3", [9, 3]],
};
it.each(Object.entries(BACK))("nobody gets stuck on the far side of %s", (id, [[x, y], way, [toX, toY]]) => {
  const [level, room] = id.split("-").map(Number);
  const robot = new Robot(LEVELS[level - 1].rooms[room - 1]);
  const spot = { x: x * 16 + 8, y: y * 16 + 10 };
  Object.assign(robot.worm, spot, { safe: spot });
  robot.hold({}, 0.3);
  robot.obey(way);
  robot.hold({}, 0.3);
  expect(Math.abs(robot.worm.x / 16 - 0.5 - toX), `across, at ${robot.worm.x / 16 - 0.5}`).toBeLessThan(1.6);
  expect(Math.abs(robot.worm.y / 16 - 0.5 - toY), `up, at ${robot.worm.y / 16 - 0.5}`).toBeLessThan(0.6);
});

it.each([0, 1, 2])("burrow %i has a tunnel for each level, and a way to the other", (n) => {
  const world = new World(readRoom(BURROWS[n]));
  expect(world.room.at.p).toHaveLength(PER_BURROW);
  expect(LEVELS).toHaveLength(PER_BURROW * BURROWS.length);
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
  // The way to the other burrow stays shut until it is opened.
  const again = new World(readRoom(BURROWS[n]));
  const visitor = again.addWorm(0);
  Object.assign(visitor, { x: again.room.at.q[0].x, y: again.room.at.q[0].y });
  const press = () => { for (const held of [false, true]) again.step([{ ...NOTHING, use: held }]); };
  press();
  expect(again.entered).toBe(-1);
  again.passages = [true];
  press();
  expect(again.entered).toBe(PASSAGE);
});
