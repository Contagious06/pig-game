"use client";
import { useEffect, useRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { sound } from "../game/audio";
import { getPad } from "../game/input";
import { drawBackground, drawGround } from "../game/scenery";
import { STILL, drawPig, type Ctx, type Look, type PigKind, type Pose } from "../game/sprites";
import type { ThemeId } from "../game/level";
import { drawConfetti } from "../game/view";

const FOCUSABLE = "button:not([disabled]), input:not([disabled]), select, [tabindex='0']";

function move(dx: number, dy: number) {
  const scopes = document.querySelectorAll<HTMLElement>("[data-menu]");
  const scope = scopes[scopes.length - 1];
  if (!scope) return;
  const all = [...scope.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((e) => e.offsetParent !== null);
  const now = document.activeElement as HTMLElement | null;
  if (!now || !all.includes(now)) {
    (scope.querySelector<HTMLElement>("[data-first]") ?? all[0])?.focus();
    return;
  }
  if (dx && now instanceof HTMLInputElement && now.type === "range") {
    // React listens for the native setter, so go through it.
    const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;
    set.call(now, String(Number(now.value) + dx * Number(now.step || 1)));
    now.dispatchEvent(new Event("input", { bubbles: true }));
    return;
  }
  if (dx && now instanceof HTMLSelectElement && "row" in now.dataset) {
    const to = now.selectedIndex + dx;
    if (to < 0 || to >= now.options.length) return;
    now.selectedIndex = to;
    now.dispatchEvent(new Event("change", { bubbles: true }));
    return;
  }
  const a = now.getBoundingClientRect();
  const ax = a.left + a.width / 2;
  const ay = a.top + a.height / 2;
  let best: HTMLElement | null = null;
  let score = Infinity;
  for (const e of all) {
    if (e === now) continue;
    const b = e.getBoundingClientRect();
    const x = b.left + b.width / 2 - ax;
    const y = b.top + b.height / 2 - ay;
    const along = x * dx + y * dy;
    if (along < 6) continue;
    const s = along + Math.abs(x * dy + y * dx) * 2.4;
    if (s < score) {
      score = s;
      best = e;
    }
  }
  if (best) {
    best.focus();
    best.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" });
    sound.click();
  }
}

/** Lets controllers and arrow keys work every menu: move, A to choose, B to go back. */
export function useMenuNav(active: boolean) {
  useEffect(() => {
    if (!active) return;
    const before = new Map<number, string>();
    let repeat = 0;
    let frame = 0;
    const loop = () => {
      frame = requestAnimationFrame(loop);
      const now = performance.now();
      for (let i = 0; i < 4; i++) {
        const p = getPad(i);
        if (!p) continue;
        const b = (n: number) => !!p.buttons[n]?.pressed;
        const x = b(14) || p.axes[0] < -0.55 ? -1 : b(15) || p.axes[0] > 0.55 ? 1 : 0;
        const y = b(12) || p.axes[1] < -0.55 ? -1 : b(13) || p.axes[1] > 0.55 ? 1 : 0;
        const state = `${x},${y},${b(0)},${b(1)}`;
        const last = before.get(i);
        before.set(i, state);
        // Ignore whatever was already held when the menu appeared.
        if (last === undefined) continue;
        const [lx, ly, la, lb] = last.split(",");
        if ((x || y) && (String(x) !== lx || String(y) !== ly || now > repeat)) {
          repeat = now + (String(x) !== lx || String(y) !== ly ? 420 : 140);
          sound.unlock();
          if (x) move(x, 0);
          else move(0, y);
        }
        if (b(0) && la === "false") {
          sound.unlock();
          const el = document.activeElement as HTMLElement | null;
          if (el?.closest("[data-menu]")) el.click();
          else move(0, 1);
        }
        if (b(1) && lb === "false") {
          const backs = document.querySelectorAll<HTMLElement>("[data-back]");
          backs[backs.length - 1]?.click();
        }
      }
    };
    frame = requestAnimationFrame(loop);
    const key = (e: KeyboardEvent) => {
      const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      const el = document.activeElement;
      const typing = el instanceof HTMLInputElement && el.type === "text";
      if (d && !(typing && d[0]) && !(el instanceof HTMLInputElement && el.type === "range" && d[0]) && !(el instanceof HTMLSelectElement && !("row" in el.dataset))) {
        e.preventDefault();
        move(d[0], d[1]);
      }
      if (e.key === "Escape") {
        const backs = document.querySelectorAll<HTMLElement>("[data-back]");
        backs[backs.length - 1]?.click();
      }
    };
    window.addEventListener("keydown", key);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("keydown", key);
    };
  }, [active]);
}

export function Btn({ tone = "pink", big, first, back, say, children, onClick, className = "", ...rest }: {
  tone?: "pink" | "yellow" | "blue" | "green" | "white";
  big?: boolean;
  first?: boolean;
  back?: boolean;
  say?: string;
  children: ReactNode;
} & ButtonHTMLAttributes<HTMLButtonElement>) {
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (first) ref.current?.focus({ preventScroll: true });
  }, [first]);
  return (
    <button
      ref={ref}
      type="button"
      className={`btn ${tone} ${big ? "big" : ""} ${className}`}
      data-first={first || undefined}
      data-back={back || undefined}
      onClick={(e) => {
        sound.unlock();
        sound.click();
        if (say) sound.say(say, true);
        onClick?.(e);
      }}
      {...rest}
    >
      {children}
    </button>
  );
}

/** A canvas that redraws every frame and always matches its box. */
export function Stage({ draw, className, label, still }: { draw: (c: Ctx, w: number, h: number, t: number) => void; className?: string; label?: string; still?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const fn = useRef(draw);
  useEffect(() => {
    fn.current = draw;
  });
  useEffect(() => {
    let frame = 0;
    const paint = () => {
      const el = ref.current;
      if (!el) return;
      const dpr = Math.min(2, devicePixelRatio || 1);
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (el.width !== Math.round(w * dpr)) el.width = Math.round(w * dpr);
      if (el.height !== Math.round(h * dpr)) el.height = Math.round(h * dpr);
      const c = el.getContext("2d")!;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, w, h);
      fn.current(c, w, h, still ? 1.2 : performance.now() / 1000);
    };
    const loop = () => {
      paint();
      if (!still) frame = requestAnimationFrame(loop);
    };
    loop();
    if (!still) return () => cancelAnimationFrame(frame);
    const seen = new ResizeObserver(paint);
    seen.observe(ref.current!);
    return () => seen.disconnect();
  }, [still]);
  return <canvas ref={ref} className={className} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} />;
}

export function PigPortrait({ pig, look, pose, className }: { pig: PigKind; look: Look; pose?: Partial<Pose>; className?: string }) {
  return (
    <Stage
      className={className}
      label={pig.name}
      draw={(c, w, h, t) => {
        const s = Math.min(w / 112, h / 112);
        if (look.trail !== "none") {
          c.globalAlpha = 0.9;
          c.save();
          c.beginPath();
          c.rect(0, 0, w, h);
          c.clip();
          if (look.trail === "rainbow") ["#ff5d73", "#ff9f45", "#ffd93b", "#5fd068", "#4db5ff", "#a77bff"].forEach((col, i) => {
            c.fillStyle = col;
            c.fillRect(0, h * 0.5 + i * 6 * s + Math.sin(t * 4 + i * 0.3) * 2, w * 0.4, 6.4 * s);
          });
          else drawTrailSample(c, look.trail, w, h, s, t);
          c.restore();
          c.globalAlpha = 1;
        }
        drawPig(c, w / 2, h * 0.9, pig, look, { ...STILL, t, ...pose }, s);
      }}
    />
  );
}
function drawTrailSample(c: Ctx, trail: string, w: number, h: number, s: number, t: number) {
  for (let i = 0; i < 5; i++) {
    const k = (t * 0.5 + i / 5) % 1;
    const x = w * 0.32 - k * w * 0.3;
    const y = h * (0.75 - ((i * 0.37) % 0.4)) - k * 12;
    c.globalAlpha = 1 - k;
    c.font = `${17 * s}px 'Baloo 2', sans-serif`;
    c.textAlign = "center";
    c.fillStyle = trail === "hearts" ? "#ff4f86" : trail === "stars" ? "#ffc21f" : "#5cc3f2";
    c.fillText(trail === "hearts" ? "♥" : trail === "stars" ? "★" : "●", x, y);
  }
}

const HILLS = Array.from({ length: 14 }, (_, r) => (r >= 12 ? "#" : ".").repeat(260));

/** Moving scenery behind the menus. */
export function Backdrop({ theme = "farm", confetti, children, still }: { theme?: ThemeId; confetti?: boolean; still?: boolean; children?: (c: Ctx, w: number, h: number, t: number) => void }) {
  return (
    <Stage
      className="backdrop"
      draw={(c, w, h, t) => {
        const k = h / 720;
        c.scale(k, k);
        const vw = w / k;
        const cam = still ? 300 : t * 26;
        drawBackground(c, theme, cam, 0, vw, 720, t, 1);
        c.save();
        const along = cam % (200 * 64);
        c.translate(-along, 720 - 14 * 64 + 40);
        drawGround(c, HILLS, theme, Math.floor(along / 64), Math.ceil((along + vw) / 64), t);
        c.restore();
        children?.(c, vw, 720, t);
        if (confetti) drawConfetti(c, vw, 720, t);
      }}
    />
  );
}
