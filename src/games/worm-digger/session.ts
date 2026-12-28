import type { Controls, Device } from "./controls";
import { GEMS_PER_HAT, PRIZES } from "./rules/hats";
import { BURROW, LEVELS } from "./rules/levels";
import { readRoom, type Tip, type Tool } from "./rules/room";
import { FUEL, NOTHING, STEP, World, type Worm } from "./rules/world";
import { storeSave, type Save } from "./save";
import { readAloud, type Sound } from "./sound";
import { TOP, VIEW_H, VIEW_W, View } from "./view/view";

export interface Player {
  slot: number;
  device: Device;
}
/** Where everybody is: at home, or in a room of a level. */
export type Place = { level: number; room: number } | null;

/** What the page around the picture needs to show. */
export interface Hud {
  place: Place;
  goal: string;
  /** The goal is shown big for a moment at the start. */
  fresh: boolean;
  won: boolean;
  /** The whole level is finished, and waiting for a choice. */
  finished: boolean;
  gem: boolean;
  gems: number;
  crumbs: number;
  done: number;
  players: (Player & { leaves: number; tool: Tool | null; lamp: boolean; snorkel: boolean; fuel: number; sprout: boolean })[];
  tip: { what: Tip | "enter"; device: Device } | null;
}
const NEEDS: Partial<Record<Tip, Tool>> = { chop: "axe", swing: "rope", fly: "rocket", dash: "rocket" };
const READY: Partial<Record<Tip, (w: Worm) => boolean>> = { leaf: (w) => w.seeds > 0, swim: (w) => w.wet };
const HINT_AFTER = 18;

/** One visit to the game: who is playing, where they are, and what happens next. */
export class Session {
  world!: World;
  view!: View;
  place: Place = null;
  players: Player[] = [];
  finished = false;
  private did = new Set<Tip>();
  private owed = 0;
  private age = 0;
  private stuck = 0;
  private step = "";
  private wonFor = 0;
  /** Counts down while the curtain closes, then `then` runs. */
  private closing = 0;
  private then: (() => void) | null = null;

  constructor(private canvas: HTMLCanvasElement, private controls: Controls, private sound: Sound, readonly save: Save) {
    this.enter(null);
  }

  get theme() {
    return this.place ? LEVELS[this.place.level].theme : "burrow";
  }

  /** Close the curtain, go somewhere, and open it again. */
  go(place: Place) {
    if (this.closing) return;
    this.closing = 0.5;
    this.then = () => this.enter(place);
  }
  private enter(place: Place) {
    const { save } = this;
    this.place = place;
    this.finished = false;
    this.owed = this.age = this.stuck = this.wonFor = 0;
    this.step = "";
    this.world = new World(readRoom(place ? LEVELS[place.level].rooms[place.room] : BURROW), this.did);
    for (const p of this.players) this.world.addWorm(p.slot, save.hats[p.slot]);
    if (!place) {
      this.world.openTunnels = Math.min(LEVELS.length, save.done + 1);
      this.world.hats = (this.world.room.at.h ?? []).slice(0, Math.floor(save.gems.length / GEMS_PER_HAT)).map((h, i) => ({ ...h, hat: PRIZES[i].hat }));
    }
    this.view = new View(this.world, this.theme, place ? place.level * 3 + place.room : 0, place ? null : {
      babies: LEVELS.length * 3,
      open: this.world.openTunnels,
      saved: save.done * 3,
      gems: save.gems.length,
      perLevel: LEVELS.map((_, l) => save.gems.filter((g) => g.startsWith(`${l}-`)).length),
    });
    this.view.curtain = 0;
    this.view.curtainAt = this.world.room.at.W[0];
    this.sound.setTune(this.theme);
    if (save.read) readAloud(this.world.room.goal, save.voice);
  }

  // ---- Who is playing -------------------------------------------------------------------

  private join(device: Device) {
    const slot = [0, 1, 2, 3].find((s) => !this.players.some((p) => p.slot === s));
    if (slot === undefined) return;
    this.players.push({ slot, device });
    const worm = this.world.addWorm(slot, this.save.hats[slot]);
    // Friends who join later appear beside somebody who is already playing.
    const friend = this.world.worms.find((w) => w !== worm && w.mode === "free");
    if (friend) Object.assign(worm, { x: friend.x, y: friend.y, body: friend.body.map((b) => ({ ...b })), lamp: friend.lamp || worm.lamp, snorkel: friend.snorkel, safe: { ...friend.safe } });
    worm.vy = -185;
    // Hop to one side, so nobody hides behind anybody.
    worm.popping = 0.25 + slot * 0.12;
    worm.popDir = slot === 2 ? -1 : 1;
    worm.flung = true;
    this.world.happenings.push({ type: "pop", x: worm.x, y: worm.y });
  }
  /** Two people on one keyboard: one takes the letters, the other the arrows. */
  share() {
    const whole = this.players.find((p) => p.device === "keys");
    if (!whole || this.players.length > 3) return;
    whole.device = "left";
    this.join("right");
  }
  leave(slot: number) {
    const gone = this.players.find((p) => p.slot === slot);
    this.players = this.players.filter((p) => p.slot !== slot);
    this.world.removeWorm(slot);
    const other = this.players.find((p) => p.device === "left" || p.device === "right");
    if (other && (gone?.device === "left" || gone?.device === "right")) other.device = "keys";
  }
  private welcome() {
    const taken = this.players.map((p) => p.device);
    const keyboard = taken.some((d) => d === "keys" || d === "left" || d === "right");
    for (const d of this.controls.busy()) if (!taken.includes(d) && !(d === "keys" && keyboard)) this.join(d);
  }

  // ---- Every frame ----------------------------------------------------------------------

  tick(dt: number, paused: boolean) {
    const { world, view, controls } = this;
    if (paused || this.finished) {
      controls.release();
      if (paused) return;
    }
    this.age += dt;
    if (this.closing > 0) {
      const at = world.worms[0] ?? world.room.at.W[0];
      view.curtainAt = { x: at.x, y: at.y };
      this.closing -= dt;
      view.curtain = Math.max(0, this.closing / 0.5) ** 2;
      if (this.closing <= 0) {
        this.closing = 0;
        view.draw(this.canvas, dt);
        const { then } = this;
        this.then = null;
        then?.();
        return;
      }
    } else view.curtain = Math.min(1, view.curtain + dt * 1.6);

    this.welcome();
    this.owed += dt;
    if (this.owed >= STEP) {
      const holds = [NOTHING, NOTHING, NOTHING, NOTHING];
      const free = !world.won && !this.closing;
      for (const p of this.players) if (free) holds[p.slot] = { ...controls.read(p.device) };
      while (this.owed >= STEP) {
        world.step(holds);
        this.owed -= STEP;
      }
      controls.used();
    }
    for (const h of world.happenings) {
      view.happened(h);
      this.sound.hear(h.type);
      if (h.type === "hat") {
        for (const w of world.worms) this.save.hats[w.slot] = w.hat;
        for (let i = 0; i < 4; i++) this.save.hats[i] ??= "";
        storeSave(this.save);
      }
      if (h.type === "gem" && this.place) {
        const id = `${this.place.level}-${this.place.room}`;
        if (!this.save.gems.includes(id)) this.save.gems.push(id);
        storeSave(this.save);
      }
    }
    world.happenings.length = 0;
    const lead = world.worms[0];
    this.sound.setUnderground(!!this.place && this.theme !== "caves" && !!lead && world.underground(lead.x, lead.y));

    if (world.entered >= 0) this.go({ level: world.entered, room: 0 });
    if (world.won) this.celebrate(dt);
    this.guide(dt);
    view.draw(this.canvas, dt);
  }

  private celebrate(dt: number) {
    const { place, save } = this;
    if (!place || this.closing) return;
    if (!this.wonFor) {
      save.crumbs += this.world.crumbs.filter((c) => c.taken).length;
      if (place.room === LEVELS[place.level].rooms.length - 1) save.done = Math.max(save.done, place.level + 1);
      storeSave(save);
    }
    this.wonFor += dt;
    if (this.wonFor < 2.6 || this.finished) return;
    if (place.room + 1 < LEVELS[place.level].rooms.length) this.go({ level: place.level, room: place.room + 1 });
    else this.finished = true;
  }

  /** Send the firefly out when nothing new has happened for a while. */
  private guide(dt: number) {
    const { world, view } = this;
    const next = world.won || !this.place ? null : world.nextStep();
    const step = next ? `${next.x},${next.y}` : "";
    this.stuck = step === this.step && this.players.length ? this.stuck + dt : 0;
    this.step = step;
    // Struggling with the water brings help sooner.
    const wait = HINT_AFTER - Math.min(8, world.worms.reduce((n, w) => n + w.misses, 0) * 2);
    view.lead = next && this.stuck > wait ? next : null;
  }

  hud(): Hud {
    const { world, place, save } = this;
    const first = this.players[0];
    const worm = first && world.worms.find((w) => w.slot === first.slot);
    const what = (world.room.tips ?? []).find((t) => !this.did.has(t) && (!NEEDS[t] || worm?.tool === NEEDS[t]) && (!READY[t] || (worm && READY[t](worm))));
    const visitor = this.visitor();
    return {
      place,
      goal: (!place && this.hatNote()) || world.room.goal,
      fresh: this.age < 6 && !this.closing,
      won: world.won,
      finished: this.finished,
      gem: !!place && (world.gems.some((g) => g.taken) || save.gems.includes(`${place.level}-${place.room}`)),
      gems: save.gems.length,
      crumbs: save.crumbs + (this.wonFor ? 0 : world.crumbs.filter((c) => c.taken).length),
      done: save.done,
      players: this.players.map((p) => {
        const w = world.worms.find((o) => o.slot === p.slot)!;
        return { ...p, leaves: w.seeds, sprout: w.seeds > 0 || !!world.room.at.s, tool: w.tool, lamp: w.lamp, snorkel: w.snorkel, fuel: Math.ceil((w.fuel / FUEL) * 5) };
      }),
      tip: visitor ? { what: "enter", device: visitor.device } : what && worm && !world.won ? { what, device: first.device } : null,
    };
  }
  /** In the burrow, what the hat overhead does or how to win it. */
  private hatNote() {
    const { world, save } = this;
    const hooks = world.room.at.h ?? [];
    for (const w of world.worms) {
      const i = hooks.findIndex((h) => Math.abs(h.x - w.x) < 14 && w.y > h.y - 10 && w.y < h.y + 70);
      if (i < 0) continue;
      const { hat, name, does } = PRIZES[i];
      const more = (i + 1) * GEMS_PER_HAT - save.gems.length;
      return more > 0 ? `${name}: ${does}. Find ${more} more ${more > 1 ? "gems" : "gem"}!` : `${name}: ${does}. ${w.hat === hat ? "Jump to put it back" : "Jump to wear it"}`;
    }
    return "";
  }
  /** The first player standing at an open tunnel. */
  private visitor() {
    if (this.closing) return undefined;
    return this.players.find((p) => this.world.worms.some((w) => w.slot === p.slot && w.tunnel >= 0));
  }
  /** Where the hint bubble goes, as parts of the picture. */
  bubble() {
    const w = this.world.worms.find((o) => o.slot === (this.visitor() ?? this.players[0])?.slot);
    if (!w) return null;
    const x = Math.max(80, Math.min(VIEW_W - 80, w.x));
    return { left: x / VIEW_W, top: (w.y + TOP - 20) / VIEW_H, tip: (w.x - x) / VIEW_H };
  }
}
