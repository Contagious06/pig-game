import { NOTHING, type Hold } from "./rules/world";

/** Ways to play. One person has the whole keyboard until a friend shares it. */
export type Device = "keys" | "left" | "right" | "touch" | "pad0" | "pad1" | "pad2" | "pad3";
type Action = "left" | "right" | "up" | "down" | "jump" | "use";
const LEFT: Record<string, Action> = { KeyA: "left", KeyD: "right", KeyW: "up", KeyS: "down", Space: "jump", KeyE: "use" };
const RIGHT: Record<string, Action> = { ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up", ArrowDown: "down", ShiftRight: "jump", Enter: "use" };
const MAPS = { left: LEFT, right: RIGHT, keys: { ...LEFT, ...RIGHT } };

export class Controls {
  onPause = () => {};
  /** Somebody pressed 2, to share the keyboard with a friend. */
  onShare = () => {};
  /** Somebody pressed M, for the world map. */
  onMap = () => {};
  /** Somebody wants to start the room again. */
  onAgain = () => {};
  /** Set by the on-screen buttons. */
  touch: Hold = { ...NOTHING };
  private held = new Set<string>();
  /** Quick taps count even if they start and end between two frames. */
  private tapped = new Set<string>();
  private poked = new Set<"jump" | "use">();
  private pauseHeld = true;
  private againHeld = true;
  private off = new AbortController();

  constructor() {
    const { signal } = this.off;
    window.addEventListener("keydown", (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.code === "Escape" && !e.repeat) this.onPause();
      if (e.code === "Digit2" && !e.repeat) this.onShare();
      if (e.code === "KeyM" && !e.repeat) this.onMap();
      if (e.code === "KeyR" && !e.repeat) this.onAgain();
      if (!MAPS.keys[e.code]) return;
      // In a menu, let keys work the buttons.
      if (e.target instanceof HTMLButtonElement || e.target instanceof HTMLSelectElement) return;
      e.preventDefault();
      if (!e.repeat) this.tapped.add(e.code);
      this.held.add(e.code);
    }, { signal });
    window.addEventListener("keyup", (e) => this.held.delete(e.code), { signal });
    window.addEventListener("blur", () => this.release(), { signal });
  }
  close() {
    this.off.abort();
  }
  release() {
    this.held.clear();
    this.tapped.clear();
    this.poked.clear();
    this.touch = { ...NOTHING };
  }
  /** An on-screen button went down. */
  poke(key: "jump" | "use") {
    this.touch[key] = true;
    this.poked.add(key);
  }
  /** Call when a frame's worth of steps has used the taps. */
  used() {
    this.tapped.clear();
    this.poked.clear();
  }
  /** Call every frame, even while paused. */
  watchPause() {
    const down = pads().some((p) => p.buttons[9].pressed);
    if (down && !this.pauseHeld) this.onPause();
    this.pauseHeld = down;
    const again = pads().some((p) => p.buttons[8].pressed);
    if (again && !this.againHeld) this.onAgain();
    this.againHeld = again;
  }

  read(device: Device): Hold {
    if (device === "touch") {
      const on = (k: "jump" | "use") => this.touch[k] || this.poked.has(k);
      return { ...this.touch, jump: on("jump"), use: on("use") };
    }
    if (device === "keys" || device === "left" || device === "right") {
      const map = MAPS[device];
      const on = (a: Action) => [...this.held, ...this.tapped].some((k) => map[k] === a);
      return { x: +on("right") - +on("left"), y: +on("down") - +on("up"), jump: on("jump"), use: on("use") };
    }
    const p = pads().find((q) => `pad${q.index}` === device);
    if (!p) return NOTHING;
    const [sx, sy] = p.axes;
    const b = (i: number) => p.buttons[i].pressed;
    // A stick that is mostly sideways should not also dig down.
    return {
      x: +(b(15) || (sx > 0.4 && sx > Math.abs(sy) * 0.6)) - +(b(14) || (sx < -0.4 && -sx > Math.abs(sy) * 0.6)),
      y: +(b(13) || (sy > 0.5 && sy > Math.abs(sx) * 0.8)) - +(b(12) || (sy < -0.5 && -sy > Math.abs(sx) * 0.8)),
      jump: b(0), use: b(2) || b(1),
    };
  }
  /** Devices with something pressed right now. */
  busy(): Device[] {
    const all: Device[] = ["keys", "touch", ...pads().map((p) => `pad${p.index}` as Device)];
    return all.filter((d) => {
      const h = this.read(d);
      return d.startsWith("pad") ? h.jump : h.x || h.y || h.jump || h.use;
    });
  }
}

export const pads = () => [...navigator.getGamepads()].filter((p): p is Gamepad => !!p?.connected && p.mapping === "standard" && p.index < 4);
