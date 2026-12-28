import type { Hand } from "./rules/hands";

/** Ways to play. "any" is everything at once, for one person alone. */
export type Device = "left" | "right" | "pad0" | "pad1" | "pad2" | "pad3" | "any";
export type Push = "left" | "right" | "up" | "down" | "button";
export interface Press {
  device: Device;
  push: Push;
}
const LEFT: Record<string, Push> = { KeyA: "left", KeyD: "right", KeyW: "up", KeyS: "down", Space: "button" };
const RIGHT: Record<string, Push> = { ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up", ArrowDown: "down", Enter: "button" };
const REST: Hand = { x: 0, y: 0, button: false };
const pads = () => [...navigator.getGamepads()].filter((p): p is Gamepad => !!p?.connected && p.mapping === "standard" && p.index < 4);

export class Controls {
  onPause = () => {};
  private held = new Set<string>();
  /** Quick taps count even if they start and end between two frames. */
  private tapped = new Set<string>();
  private now = new Map<Device, Hand>();
  private pauseHeld = true;
  private off = new AbortController();

  constructor() {
    const { signal } = this.off;
    window.addEventListener("keydown", (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.code === "Escape" && !e.repeat) this.onPause();
      if (!LEFT[e.code] && !RIGHT[e.code]) return;
      e.preventDefault();
      if (!e.repeat) this.tapped.add(e.code);
      this.held.add(e.code);
    }, { signal });
    window.addEventListener("keyup", (e) => {
      this.held.delete(e.code);
      // Menus press the chosen button themselves.
      if (LEFT[e.code] || RIGHT[e.code]) e.preventDefault();
    }, { signal });
    window.addEventListener("blur", () => {
      this.held.clear();
      this.tapped.clear();
    }, { signal });
  }
  close() {
    this.off.abort();
  }

  /** Look at every device once a frame. Returns what was newly pressed. */
  frame(): Press[] {
    const out: Press[] = [];
    const seen = new Map<Device, Hand>();
    for (const [device, map] of [["left", LEFT], ["right", RIGHT]] as const) {
      const on = (p: Push) => +[...this.held, ...this.tapped].some((k) => map[k] === p);
      seen.set(device, { x: on("right") - on("left"), y: on("up") - on("down"), button: !!on("button") });
    }
    for (const p of pads()) {
      const b = (i: number) => p.buttons[i].pressed;
      const [sx, sy] = p.axes;
      seen.set(`pad${p.index}` as Device, { x: +(b(15) || sx > 0.5) - +(b(14) || sx < -0.5), y: +(b(12) || sy < -0.35) - +(b(13) || sy > 0.35), button: b(0) });
    }
    this.tapped.clear();
    const pause = pads().some((p) => p.buttons[9].pressed);
    if (pause && !this.pauseHeld) this.onPause();
    this.pauseHeld = pause;
    for (const [device, h] of seen) {
      // A device seen for the first time starts as if held, so nothing fires by accident.
      const b = this.now.get(device) ?? { x: h.x, y: h.y, button: device.startsWith("pad") ? h.button : false };
      if (h.x && h.x !== b.x) out.push({ device, push: h.x > 0 ? "right" : "left" });
      if (h.y && h.y !== b.y) out.push({ device, push: h.y > 0 ? "up" : "down" });
      if (h.button && !b.button) out.push({ device, push: "button" });
    }
    this.now = seen;
    return out;
  }
  read(device: Device): Hand {
    if (device !== "any") return this.now.get(device) ?? REST;
    const all = [...this.now.values()];
    return { x: Math.sign(all.reduce((n, h) => n + h.x, 0)), y: Math.sign(all.reduce((n, h) => n + h.y, 0)), button: all.some((h) => h.button) };
  }
}
