import { DOORS, SWITCHES, readRoom, type Power, type RoomPlan } from "../rules/room";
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
   *   use, jump, wait 2
   *   mine^ 2, minev 2, mine> 2, mine< 2    dig that way for 2 seconds
   *   fly 3, fly> 25, fly< 9    hold jump until row 3 or tile 25 or 9
   *   near 0, far 0, up 3       wait for moving platform 0 to be at an end, or to be carried to row 3
   *   swim 12 15    swim to a tile          on red    wait until red is on
   *   hole>, hole<  walk into a magic hole
   *   vault>, vault<  jump straight up, then over
   *   leap 9        jump, then climb up to row 9
   *   bounce> 12 200    fall on a mushroom, and steer to tile 12 once rising slower than 200
   *   over> 12      one long jump to tile 12            flip    jump up to hit a flip bell
   *   cling> 9 4    jump at a honey wall near tile 9, and climb to row 4
   *   rise 14 3     jump to the jet at tile 14, and ride it up to row 3
   *   drop, toss, lob    put a pumpkin down, throw it, or throw it high
   *   lean 1        wait until scale 0 leans this way    blow 0    wait for geyser 0 to start
   *   ring 9        jump straight up until bell 9 rings
   *   swing>, swing<, grab      pump the rope and let go; catch the next ring
   */
  obey(orders: string) {
    for (const order of orders.split(",").map((o) => o.trim())) {
      const [verb, n, m2] = order.split(" ");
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
      else if (verb.startsWith("mine")) this.hold({ x: verb === "mine>" ? 1 : verb === "mine<" ? -1 : 0, y: verb === "mine^" ? -1 : verb === "minev" ? 1 : 0 }, Number(n));
      else if (verb === "fly") ok = this.hold({ jump: true }, 4, () => w.y <= to);
      else if (verb === "fly>") ok = this.hold({ jump: true, x: 1 }, 4, () => w.x >= to);
      else if (verb === "fly<") ok = this.hold({ jump: true, x: -1 }, 4, () => w.x <= to);
      else if (verb === "up") ok = this.hold({}, 12, () => w.y <= to);
      else if (verb === "swim") {
        const down = Number(m2) * 16 + 8;
        const lean = (d: number) => (Math.abs(d) < 3 ? 0 : Math.sign(d));
        for (let i = 0; i < 9 / STEP && Math.hypot(w.x - to, w.y - down) > 7; i++) this.hold({ x: lean(to - w.x), y: lean(down - w.y) }, STEP);
        ok = Math.hypot(w.x - to, w.y - down) <= 7;
      } else if (verb === "hole>" || verb === "hole<") {
        this.hold({}, 0.3);
        const was = w.x;
        ok = this.hold({ x: verb === "hole>" ? 1 : -1 }, 4, () => w.hole && Math.abs(w.x - was) > 20);
      } else if (verb === "vault>" || verb === "vault<") {
        const { y } = w;
        this.hold({ jump: true }, 2, () => w.vy > -30 && w.y < y - 20);
        this.hold({ jump: true, x: verb === "vault>" ? 1 : -1 }, 2, () => w.grounded);
      } else if (verb === "leap") {
        this.hold({ jump: true }, 0.12);
        ok = this.hold({ jump: true, y: -1 }, 9, () => w.y <= to);
      } else if (verb === "bounce>" || verb === "bounce<") {
        const x = verb === "bounce>" ? 1 : -1;
        if (w.grounded) this.hold({ jump: true }, 0.25);
        ok = this.hold({}, 3, () => w.vy < -400);
        if (m2) this.hold({}, 1, () => w.vy > -Number(m2));
        ok &&= this.hold({ x }, 2, () => (w.x - to) * x >= 0);
        this.hold({}, 2, () => w.grounded);
      } else if (verb === "over>" || verb === "over<") {
        const x = verb === "over>" ? 1 : -1;
        this.hold({}, 1, () => w.grounded);
        this.hold({ x, jump: true }, 0.3, () => (w.x - to) * x >= 0);
        ok = this.hold({ x }, 2, () => (w.x - to) * x >= 0) && this.hold({}, 2, () => w.grounded);
      } else if (verb === "cling>" || verb === "cling<") {
        const x = verb === "cling>" ? 1 : -1;
        this.hold({ x, jump: true }, 1, () => (w.x - to) * x >= 0 || (w.vy >= 0 && !w.vx));
        ok = this.hold({ x, y: -1 }, 6, () => w.y <= Number(m2) * 16 + 8);
        this.hold({ x }, 0.16);
        this.hold({}, 1, () => w.grounded);
      } else if (verb === "rise") {
        const up = Number(m2) * 16 + 8;
        const steer = () => (Math.abs(to - w.x - w.vx * 0.06) < 3 ? 0 : Math.sign(to - w.x - w.vx * 0.06));
        this.hold({ x: steer(), jump: true }, 0.3);
        const there = () => w.y <= up && Math.abs(w.x - to) < 8;
        for (let i = 0; i < 6 / STEP && !there(); i++) this.hold({ x: steer() }, STEP);
        ok = there();
      } else if (verb === "flip") {
        const was = this.world.flipped;
        ok = this.hold({ jump: true }, 1, () => this.world.flipped !== was);
        this.hold({}, 1, () => w.grounded);
      } else if (verb === "drop" || verb === "toss" || verb === "lob") {
        ok = !!w.holding;
        this.hold({ use: true, y: verb === "drop" ? 1 : verb === "lob" ? -1 : 0 }, 0.03);
        this.hold({}, 0.9);
      } else if (verb === "lean") ok = this.hold({}, 9, () => this.world.scales[0].lean * Number(n) > 0.95);
      else if (verb === "blow") {
        const v = this.world.vents[Number(n)];
        ok = this.hold({}, 9, () => !v.on) && this.hold({}, 9, () => v.on);
      } else if (verb === "on") ok = this.hold({}, 40, () => this.world.powered(n as Power));
      else if (verb === "ring") {
        const bell = this.world.bells.find((b) => b.note === n)!;
        ok = this.hold({ jump: true }, 1.5, () => w.bell === bell);
        this.hold({}, 1.6);
      } else if (verb === "near" || verb === "far") {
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
      } else if (verb === "use") {
        this.hold({ use: true }, 0.05);
        this.hold({}, 0.4);
      } else if (verb === "jump") {
        this.hold({ jump: true }, 0.3);
        this.hold({}, 0.5);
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
    if ("XY{}".includes(ch)) return true;
    if (ch === "+") return !have.has("flip");
    if (ch === "R") return !have.has("axe");
    if (ch === "C") return !have.has("rocket");
    if (ch === "~") return !have.has("snorkel");
    if (ch === "I") return true;
    if (ch === "Q") return !have.has("boom");
    if (ch === "&") return !have.has("mole");
    if (ch === "H") return !have.has("key");
    return ch in DOORS && !DOORS[ch].every((p) => have.has(p));
  };
  /** Both ends of the pair of magic holes this mark belongs to. */
  const holes = (ch: string) => ("UV".includes(ch) ? map.flatMap((r, y) => [...r].flatMap((c, x) => (c === ch ? [[x, y]] : []))) : []);
  let seen = new Set<string>();
  const used: string[] = [];
  for (;;) {
    seen = new Set();
    const start = map.findIndex((r) => r.includes("W"));
    const todo: [number, number][] = [[map[start].indexOf("W"), start]];
    // The mirror worm can fetch and press things too.
    if (map[start].includes("w")) todo.push([map[start].indexOf("w"), start]);
    for (let t = todo.pop(); t; t = todo.pop()) {
      const [x, y] = t;
      const id = `${x},${y}`;
      if (x < 0 || y < 0 || x > 39 || y > 21 || seen.has(id) || shut(map[y][x])) continue;
      seen.add(id);
      todo.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
      for (const [hx, hy] of holes(map[y][x])) todo.push([hx, hy]);
      const stop = plan.cart && (!plan.cart.by || have.has(plan.cart.by)) && plan.cart.path;
      if (stop && x === stop[0][0] && y === stop[0][1]) todo.push(stop[stop.length - 1]);
    }
    const marks = [...seen].map((id) => id.split(",").map(Number)).map(([x, y]) => map[y][x]);
    const gives = (ch: string) => (ch in SWITCHES ? SWITCHES[ch] : { A: "axe", J: "rocket", K: "key", S: "snorkel", f: "flip", x: "boom", D: "mole", k: "key" }[ch]);
    if (plan.song && !have.has("green") && [...plan.song.notes].every((n) => marks.includes(n))) {
      have.add("green");
      continue;
    }
    const found = marks.find((ch) => gives(ch) && !have.has(gives(ch)!));
    if (!found) return { used, baby: marks.includes("B"), gems: marks.filter((m) => "gG".includes(m)).length, marks };
    if (marks.includes("B")) return { used, baby: true, gems: marks.filter((m) => "gG".includes(m)).length, marks };
    have.add(gives(found)!);
    used.push(found);
  }
}
