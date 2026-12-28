import { DOORS, SWITCHES, readRoom, type RoomPlan } from "../rules/room";
import { NOTHING, STEP, World, type Hold } from "../rules/world";

/** Follows short orders, so tests can play a room the way a child would. */
export class Robot {
  world: World;
  constructor(plan: RoomPlan, public players = 1) {
    this.world = new World(readRoom(plan));
    for (let i = 0; i < players; i++) this.world.addWorm(i);
    this.hold({}, 0.3);
  }
  get worm() {
    return this.world.worms[0];
  }
  hold(h: Partial<Hold>, seconds: number, until?: () => boolean) {
    for (let t = 0; t < seconds; t += STEP) {
      this.world.step([{ ...NOTHING, ...h }]);
      for (const w of this.world.worms) {
        if (w.mode === "free" && this.world.blocked(w.x, w.y)) throw new Error(`Inside something at ${Math.round(w.x)}, ${Math.round(w.y)}`);
      }
      if (until?.()) return true;
    }
    return !until;
  }
  /**
   * Orders, separated by commas. Distances are in tiles.
   *   > 12  < 12   go right or left to tile 12         >j 12   the same, jumping all the way
   *   v 14  ^ 9    dig or climb down or up to row 14
   *   use, leaf, jump, wait 2    hop    a jump with a leaf at the top
   *   fly 3, fly> 25, fly< 9    hold jump until row 3 or tile 25 or 9
   *   near 0, far 0, up 3       wait for moving platform 0 to be at an end, or to be carried to row 3
   *   swing>, swing<, grab      pump the rope and let go; catch the next ring
   */
  obey(orders: string) {
    for (const order of orders.split(",").map((o) => o.trim())) {
      const [verb, n] = order.split(" ");
      const to = Number(n) * 16 + 8;
      const w = this.worm;
      let ok = true;
      if (verb === ">") ok = this.hold({ x: 1 }, 9, () => w.x >= to);
      else if (verb === "<") ok = this.hold({ x: -1 }, 9, () => w.x <= to);
      else if (verb === ">j" || verb === "<j") {
        const x = verb === ">j" ? 1 : -1;
        const there = () => (w.x - to) * x >= 0;
        for (let i = 0; i < 30 && !there(); i++) this.hold({ x, jump: i % 2 === 0 }, i % 2 ? 0.12 : 0.36, there);
        ok = there();
      } else if (verb === "v") ok = this.hold({ y: 1 }, 9, () => w.y >= to);
      else if (verb === "^") ok = this.hold({ y: -1 }, 9, () => w.y <= to);
      else if (verb === "fly") ok = this.hold({ jump: true }, 4, () => w.y <= to);
      else if (verb === "fly>") ok = this.hold({ jump: true, x: 1 }, 4, () => w.x >= to);
      else if (verb === "fly<") ok = this.hold({ jump: true, x: -1 }, 4, () => w.x <= to);
      else if (verb === "up") ok = this.hold({}, 12, () => w.y <= to);
      else if (verb === "near" || verb === "far") {
        const m = this.world.movers[Number(n)];
        const end = verb === "near" ? 0 : 1;
        ok = this.hold({}, 12, () => Math.abs(m.t - end) < 0.1);
      } else if (verb === "swing>" || verb === "swing<") {
        // Lean the way the rope is already going, then let go near the top.
        const x = verb === "swing>" ? 1 : -1;
        for (let i = 0; i < 3000 && !(w.rope && w.rope.angle * x > 0.8 && w.rope.spin * x > 0); i++) this.hold({ x: w.rope && w.rope.spin < 0 ? -1 : 1 }, STEP);
        ok = w.mode === "rope";
        this.hold({ jump: true, x }, 0.1);
        this.hold({ x }, 0.12);
      } else if (verb === "grab") {
        // Holding use catches the next ring on the way down.
        ok = this.hold({ use: true, x: w.facing }, 1.5, () => w.mode === "rope");
        this.hold({}, 0.05);
      } else if (verb === "use" || verb === "leaf") {
        this.hold(verb === "use" ? { use: true } : { build: true }, 0.05);
        this.hold({}, 0.4);
      } else if (verb === "jump") {
        this.hold({ jump: true }, 0.3);
        this.hold({}, 0.5);
      } else if (verb === "hop") {
        this.hold({ jump: true }, 0.3);
        this.hold({ build: true }, 0.05);
        this.hold({}, 0.4);
      } else if (verb === "wait") this.hold({}, Number(n));
      else throw new Error(`What is "${order}"?`);
      if (!ok) throw new Error(`"${order}" stopped at tile ${(w.x / 16).toFixed(1)}, ${(w.y / 16).toFixed(1)} (${w.mode}) in "${this.world.room.goal}"`);
    }
  }
}

/**
 * Works a room out like a puzzle, ignoring how high worms can jump: which places can be
 * reached, and what opens as a result. Returns the marks used, in order.
 */
export function solve(plan: RoomPlan) {
  const { map } = plan;
  const have = new Set<string>();
  const shut = (ch: string) => {
    if (ch === "X") return true;
    if (ch === "R") return !have.has("axe");
    if (ch === "C") return !have.has("rocket");
    if (ch === "H") return !have.has("key");
    return ch in DOORS && !DOORS[ch].every((p) => have.has(p));
  };
  let seen = new Set<string>();
  const used: string[] = [];
  for (;;) {
    seen = new Set();
    const start = map.findIndex((r) => r.includes("W"));
    const todo: [number, number][] = [[map[start].indexOf("W"), start]];
    for (let t = todo.pop(); t; t = todo.pop()) {
      const [x, y] = t;
      const id = `${x},${y}`;
      if (x < 0 || y < 0 || x > 39 || y > 21 || seen.has(id) || shut(map[y][x])) continue;
      seen.add(id);
      todo.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
      const stop = plan.cart && (!plan.cart.by || have.has(plan.cart.by)) && plan.cart.path;
      if (stop && x === stop[0][0] && y === stop[0][1]) todo.push(stop[stop.length - 1]);
    }
    const marks = [...seen].map((id) => id.split(",").map(Number)).map(([x, y]) => map[y][x]);
    const gives = (ch: string) => (ch in SWITCHES ? SWITCHES[ch] : { A: "axe", J: "rocket", K: "key" }[ch]);
    const found = marks.find((ch) => gives(ch) && !have.has(gives(ch)!));
    if (!found) return { used, baby: marks.includes("B"), gems: marks.filter((m) => "gG".includes(m)).length, marks };
    if (marks.includes("B")) return { used, baby: true, gems: marks.filter((m) => "gG".includes(m)).length, marks };
    have.add(gives(found)!);
    used.push(found);
  }
}
