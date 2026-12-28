import { NO_INPUT, type PlayerInput } from "./world";

/**
 * Every way of playing is a "device": two halves of the keyboard, the on-screen
 * buttons and up to four controllers. Players hold a device; the mouse always
 * belongs to player one.
 */
export type DeviceId = "keys1" | "keys2" | "touch" | "pad0" | "pad1" | "pad2" | "pad3";
export const DEVICES: DeviceId[] = ["keys1", "keys2", "touch", "pad0", "pad1", "pad2", "pad3"];

export const deviceName = (d: DeviceId) =>
  d === "keys1" ? "WASD keys" : d === "keys2" ? "Arrow keys" : d === "touch" ? "Touch" : `Controller ${Number(d[3]) + 1}`;

const DEAD = 0.28;
const KEYS1 = { left: ["KeyA"], right: ["KeyD"], jump: ["KeyW", "Space"], action: ["KeyS", "KeyE"], fun: ["KeyQ"] };
const KEYS2 = { left: ["ArrowLeft"], right: ["ArrowRight"], jump: ["ArrowUp", "ShiftRight"], action: ["ArrowDown", "Enter"], fun: ["Slash"] };

export interface MouseState {
  x: number;
  y: number;
  left: boolean;
  right: boolean;
  middle: boolean;
}

export class Input {
  private keys = new Set<string>();
  // A tap can start and end between two frames. It stays down until it has been read.
  private unread = new Set<string>();
  private lifted = new Set<string>();
  readonly mouse: MouseState = { x: 0, y: 0, left: false, right: false, middle: false };
  readonly touch: PlayerInput = { ...NO_INPUT };
  private off: (() => void)[] = [];

  /** `surface` receives the mouse; keys are read from the whole page. */
  constructor(surface: HTMLElement | null) {
    const on = <K extends keyof WindowEventMap>(t: EventTarget, k: K, f: (e: WindowEventMap[K]) => void) => {
      t.addEventListener(k, f as EventListener);
      this.off.push(() => t.removeEventListener(k, f as EventListener));
    };
    on(window, "keydown", (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (!e.repeat) this.unread.add(e.code);
      this.lifted.delete(e.code);
      this.keys.add(e.code);
      if (surface && (e.code.startsWith("Arrow") || e.code === "Space")) e.preventDefault();
    });
    on(window, "keyup", (e) => {
      if (this.unread.has(e.code)) this.lifted.add(e.code);
      else this.keys.delete(e.code);
    });
    on(window, "blur", () => this.release());
    if (surface) {
      const place = (e: MouseEvent) => {
        const r = surface.getBoundingClientRect();
        this.mouse.x = e.clientX - r.left;
        this.mouse.y = e.clientY - r.top;
      };
      const button = (b: number, down: boolean) => {
        if (b === 0) this.mouse.left = down;
        if (b === 1) this.mouse.middle = down;
        if (b === 2) this.mouse.right = down;
      };
      on(surface, "pointerdown", (e) => {
        if (e.pointerType !== "mouse") return;
        e.preventDefault();
        place(e);
        button(e.button, true);
      });
      on(window, "pointermove", (e) => {
        if (e.pointerType !== "mouse") return;
        place(e);
        // Extra buttons pressed while one is held arrive as moves, not presses.
        if (this.mouse.left || this.mouse.right || this.mouse.middle) {
          this.mouse.left = (e.buttons & 1) > 0;
          this.mouse.right = (e.buttons & 2) > 0;
          this.mouse.middle = (e.buttons & 4) > 0;
        }
      });
      on(window, "pointerup", (e) => {
        if (e.pointerType === "mouse") button(e.button, false);
      });
      on(surface, "contextmenu", (e) => e.preventDefault());
    }
  }

  dispose() {
    this.off.forEach((f) => f());
  }
  /** Call once the current state has been used. */
  endFrame() {
    this.lifted.forEach((k) => this.keys.delete(k));
    this.lifted.clear();
    this.unread.clear();
  }
  release() {
    this.keys.clear();
    this.unread.clear();
    this.lifted.clear();
    Object.assign(this.mouse, { left: false, right: false, middle: false });
    Object.assign(this.touch, NO_INPUT);
  }

  read(d: DeviceId): PlayerInput {
    if (d === "touch") return this.touch;
    if (d === "keys1" || d === "keys2") {
      const m = d === "keys1" ? KEYS1 : KEYS2;
      const held = (codes: string[]) => codes.some((c) => this.keys.has(c));
      return { x: (held(m.right) ? 1 : 0) - (held(m.left) ? 1 : 0), jump: held(m.jump), action: held(m.action), fun: held(m.fun) };
    }
    return readPad(getPad(Number(d[3])));
  }
}

export function getPad(i: number): Gamepad | null {
  const p = typeof navigator !== "undefined" && navigator.getGamepads ? navigator.getGamepads()[i] : null;
  return p?.connected ? p : null;
}

function readPad(p: Gamepad | null): PlayerInput {
  if (!p) return NO_INPUT;
  const b = (i: number) => (p.buttons[i]?.value ?? 0) > 0.4 || !!p.buttons[i]?.pressed;
  let x = p.axes[0] ?? 0;
  if (Math.abs(x) < DEAD) x = 0;
  if (b(14)) x = -1;
  if (b(15)) x = 1;
  // The triggers drive, as in a racing game.
  if (!x) x = (b(7) ? 1 : 0) - (b(6) ? 1 : 0);
  return { x: Math.max(-1, Math.min(1, x)), jump: b(0) || b(1), action: b(2), fun: b(3) || b(4) || b(5) };
}

export const padPause = (i: number) => {
  const p = getPad(i);
  return !!p && (!!p.buttons[9]?.pressed || !!p.buttons[8]?.pressed);
};

export function rumble(d: DeviceId, strength: number, ms: number) {
  if (!d.startsWith("pad")) return;
  const p = getPad(Number(d[3])) as (Gamepad & { vibrationActuator?: { playEffect?: (t: string, o: object) => Promise<unknown> } }) | null;
  p?.vibrationActuator?.playEffect?.("dual-rumble", { duration: ms, strongMagnitude: strength, weakMagnitude: strength * 0.7 })?.catch(() => {});
}

export const merge = (a: PlayerInput, b: PlayerInput): PlayerInput => ({
  x: Math.abs(b.x) > Math.abs(a.x) ? b.x : a.x,
  jump: a.jump || b.jump,
  action: a.action || b.action,
  fun: a.fun || b.fun,
});
