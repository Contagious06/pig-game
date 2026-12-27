"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { sound } from "../game/audio";
import { DEVICES, Input, getPad, merge, padPause, rumble, type DeviceId } from "../game/input";
import type { Level } from "../game/level";
import { getSave } from "../game/save";
import { PIGS, drawWelly, rainbowArc } from "../game/sprites";
import { GameView, type Cast } from "../game/view";
import { NO_INPUT, World, type GameEvent, type PlayerInput } from "../game/world";
import type { Seat } from "./Game";
import { SettingsPanel } from "./Settings";
import { Btn, Stage, useMenuNav } from "./ui";

export interface Result {
  hearts: number;
  wellies: number;
  totalWellies: number;
  rainbow: number;
}
interface Props {
  level: Level;
  seats: Seat[];
  onSeats?: (s: Seat[]) => void;
  onFinish: (r: Result) => void;
  onAgain: () => void;
  onNext?: () => void;
  onLeave: () => void;
  /** What leaving goes back to. */
  leaveLabel?: string;
}

const HINTS: Record<string, Cast["hint"]> = {
  keys1: { move: "A D", jump: "W", action: "S" },
  keys2: { move: "← →", jump: "↑", action: "↓" },
  pad: { move: "◀ ▶", jump: "(A)", action: "(X)" },
};
const CHEERS = ["Big splash!", "Hooray!", "So muddy!", "Wonderful!", "Splashtastic!"];
const pickOne = (l: string[]) => l[Math.floor(Math.random() * l.length)];

export default function Play({ level, seats, onSeats, onFinish, onAgain, onNext, onLeave, leaveLabel = "Choose a level" }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [paused, setPaused] = useState<null | "menu" | "pad" | "settings">(null);
  const [result, setResult] = useState<Result | null>(null);
  const [riding, setRiding] = useState(false);
  const [mouseUsed, setMouseUsed] = useState(false);
  const pausedRef = useRef(false);
  const input = useRef<Input | null>(null);
  const seatsRef = useRef<Seat[]>(seats.map((s) => ({ ...s })));
  const cb = useRef({ onFinish, onSeats });
  useEffect(() => {
    cb.current = { onFinish, onSeats };
  });
  useMenuNav(!!paused || !!result);
  const hasTouch = seats.some((s) => s.device === "touch");

  const pause = useCallback((why: "menu" | "pad" | "settings" | null) => {
    pausedRef.current = !!why;
    setPaused(why);
    input.current?.release();
    if (why) sound.motor(0);
  }, []);

  useEffect(() => {
    const el = canvas.current!;
    const { settings, looks } = getSave();
    const world = new World(level, { easy: settings.easy, autoRun: settings.autoRun });
    const view = new GameView(el, world, settings.calm);
    const inp = (input.current = new Input(el));
    const cast = new Map<number, Cast>();
    const devices = new Map<number, DeviceId>();
    const seat = (s: Seat) => {
      const id = seatsRef.current.indexOf(s);
      world.addPlayer(id);
      devices.set(id, s.device);
      cast.set(id, { pig: PIGS.find((p) => p.id === s.pig) ?? PIGS[0], look: looks[s.pig], hint: s.device === "touch" ? null : HINTS[s.device.startsWith("pad") ? "pad" : s.device] });
    };
    seatsRef.current.forEach(seat);

    const join = (device: DeviceId) => {
      if (seatsRef.current.length >= 4 || world.phase !== "play") return;
      const pig = PIGS.find((p) => !seatsRef.current.some((s) => s.pig === p.id)) ?? PIGS[0];
      const s = { device, pig: pig.id };
      seatsRef.current.push(s);
      seat(s);
      cb.current.onSeats?.(seatsRef.current.map((x) => ({ ...x })));
      sound.oink(pig.pitch);
      sound.say(`Hello ${pig.name}!`, true);
      rumble(device, 0.6, 180);
    };

    const baby = () => {
      const voice = { ice: "p", woods: "g", desert: "z", sea: "k" }[level.theme as "ice"];
      if (voice) sound.hello(voice);
      else sound.quack();
    };
    const heard = (e: GameEvent) => {
      const device = devices.get(e.player);
      const buzz = (k: number, ms: number) => settings.rumble && device && rumble(device, k, ms);
      switch (e.type) {
        case "splash":
          sound.splash(e.size, e.puddle, e.note);
          if (e.size > 0.45) buzz(Math.min(1, e.size * 0.7), 130);
          if (e.first && e.size > 0.9 && Math.random() < 0.3) sound.say(pickOne(CHEERS));
          break;
        case "giantSplash": sound.giant(); buzz(1, 600); break;
        case "finale": sound.jingle([0, 2, 4, 5, 7, 9, 11, 14], 0.1); sound.say("Muddle Puddle!", true); break;
        case "heart": sound.heart(); break;
        case "star": sound.jingle([4, 7, 11], 0.06); break;
        case "welly": sound.jingle([0, 4, 7, 9, 14], 0.09); sound.say("Golden welly!", true); break;
        case "cheer": sound.jingle([4, 5, 7], 0.08, "marimba", 0.3); sound.say("All better!"); break;
        case "greet": { const f = world.friends.find((q) => q.x === e.x && q.met); sound.hello(f?.type ?? "p"); sound.jingle([4, 7], 0.07, "bell", 0.1); sound.say("Hello!"); break; }
        case "swim": sound.swim(); break;
        case "duckling": baby(); break;
        case "home": baby(); sound.jingle([0, 4, 7, 11], 0.08); sound.say("Home safe!"); break;
        case "boing": sound.boing(); buzz(0.35, 90); break;
        case "jump": sound.jump(); break;
        case "land": sound.land(); break;
        case "bump": sound.bump(); buzz(0.4, 90); break;
        case "pop": sound.pop(); break;
        case "rescue": case "friendBubble": sound.jingle([7, 4, 5, 9], 0.1); break;
        case "honk": { const ride = world.vehicles.find((q) => Math.abs(q.x - e.x) < 80 && q.honk > 0)?.type ?? "C"; if (ride === "C" || ride === "H") sound.honk(); else sound.hello(ride === "V" ? "p" : ride); break; }
        case "fun": sound.oink(cast.get(e.player)?.pig.pitch); break;
        case "enter": sound.jingle([0, 2, 4], 0.06, "marimba", 0.3); break;
        case "exit": sound.pop(); break;
        case "bridge": case "return": sound.jingle([0, 2, 4, 7], 0.1); break;
      }
    };

    const pads = new Map<number, { here: boolean; pause: boolean; jump: boolean }>();
    let mouseJump = false;
    const readAll = (): Map<number, PlayerInput> => {
      const list = seatsRef.current;
      const used = new Set(list.map((s) => s.device));
      const keyboards = Number(used.has("keys1")) + Number(used.has("keys2"));
      const out = new Map<number, PlayerInput>();
      list.forEach((s, id) => {
        let i = inp.read(s.device);
        // One keyboard player can use whichever half of the keyboard they like.
        if (keyboards === 1 && s.device.startsWith("keys")) i = merge(i, inp.read(s.device === "keys1" ? "keys2" : "keys1"));
        out.set(id, { ...i });
      });
      const first = world.players[0];
      const m = inp.mouse;
      if (first && (m.left || m.right || m.middle)) {
        const at = view.toScreen(first.x, first.y - 40);
        const dx = (m.x - at.x) / at.z;
        const up = m.right || (m.left && m.y < at.y - (first.vehicle ? 20 : 105) * at.z);
        // Holding the button keeps hopping: let go for a moment after each landing.
        const body = first.vehicle ?? first;
        mouseJump = up && !(body.grounded && mouseJump);
        out.set(first.id, merge(out.get(first.id) ?? NO_INPUT, { x: m.left && Math.abs(dx) > 34 ? Math.max(-1, Math.min(1, dx / 130)) : 0, jump: mouseJump, action: m.middle, fun: false }));
      } else mouseJump = false;
      return out;
    };

    const checkPads = () => {
      for (let i = 0; i < 4; i++) {
        const p = getPad(i);
        const id = `pad${i}` as DeviceId;
        const last = pads.get(i);
        const state = { here: !!p, pause: padPause(i), jump: inp.read(id).jump };
        pads.set(i, state);
        if (!last) continue;
        const seated = seatsRef.current.some((s) => s.device === id);
        if (seated && last.here && !state.here && !pausedRef.current && world.phase === "play") pause("pad");
        if (state.pause && !last.pause && world.phase === "play") {
          if (seated) pause(pausedRef.current ? null : "menu");
          else join(id);
        } else if (!seated && state.jump && !last.jump && !pausedRef.current) join(id);
      }
    };
    const key = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if ((e.key === "Escape" || e.code === "KeyP") && world.phase === "play") {
        // The pause menu closes itself through its own back button.
        if (!pausedRef.current) {
          e.stopImmediatePropagation();
          pause("menu");
        } else if (e.code === "KeyP") pause(null);
        return;
      }
      if (pausedRef.current) return;
      const used = seatsRef.current.map((s) => s.device);
      const anyKeys = used.includes("keys1") || used.includes("keys2");
      if (!anyKeys && (e.code === "Space" || e.code === "KeyW")) join("keys1");
      else if (!anyKeys && e.code === "ArrowUp") join("keys2");
      else if (e.code === "Enter" && anyKeys) {
        if (!used.includes("keys2")) join("keys2");
        else if (!used.includes("keys1")) join("keys1");
      }
    };
    window.addEventListener("keydown", key);
    const mouse = (e: PointerEvent) => e.pointerType === "mouse" && setMouseUsed(true);
    el.addEventListener("pointerdown", mouse);
    const hide = () => document.hidden && world.phase === "play" && pause("menu");
    document.addEventListener("visibilitychange", hide);

    sound.music(level.theme);
    sound.layers = 0.3;
    sound.say(level.name, true);
    let frame = 0;
    let last = performance.now();
    let bank = 0;
    let told = false;
    const STEP = 1 / 60;
    const loop = (t: number) => {
      frame = requestAnimationFrame(loop);
      const dt = Math.min(0.1, (t - last) / 1000);
      last = t;
      checkPads();
      if (!pausedRef.current) {
        bank += dt;
        const inputs = readAll();
        // A screen that refreshes a touch off 60 Hz should not stutter.
        if (Math.abs(bank - STEP) < 0.0015) bank = STEP;
        if (bank >= STEP - 1e-6) inp.endFrame();
        while (bank >= STEP - 1e-6) {
          bank -= STEP;
          world.update(STEP, inputs);
          for (const e of world.events) {
            view.onEvent(e);
            heard(e);
          }
          world.events.length = 0;
        }
        const v = world.vehicles.find((x) => x.riders.length);
        sound.motor(v ? 0.15 + Math.min(1, Math.abs(v.vx) / 500) : 0, v?.type);
        const p1 = world.players[0];
        setRiding(!!p1 && (p1.state === "ride" || world.vehicles.some((x) => x.done && Math.abs(x.x - p1.x) < 90 && Math.abs(x.y - p1.y) < 100)));
        sound.layers = world.phase === "play" ? 0.3 + world.rainbow * 0.7 : 1;
        if (world.phase === "done" && !told) {
          told = true;
          const r = { hearts: world.hearts, wellies: world.wellies, totalWellies: world.totalWellies, rainbow: world.rainbow };
          cb.current.onFinish(r);
          setResult(r);
          sound.say("Well done!", true);
        }
      }
      view.resize();
      view.draw(pausedRef.current ? 0 : dt, cast);
    };
    frame = requestAnimationFrame(loop);
    if (process.env.NODE_ENV !== "production") Object.assign(window, { __game: { world, view } });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("keydown", key);
      el.removeEventListener("pointerdown", mouse);
      document.removeEventListener("visibilitychange", hide);
      inp.dispose();
      sound.motor(0);
    };
  }, [level, pause]);

  const hold = (change: Partial<PlayerInput>, off: Partial<PlayerInput>) => ({
    onPointerDown: (e: React.PointerEvent) => {
      e.preventDefault();
      e.currentTarget.setPointerCapture(e.pointerId);
      sound.unlock();
      Object.assign(input.current!.touch, change);
    },
    onPointerUp: () => Object.assign(input.current!.touch, off),
    onPointerCancel: () => Object.assign(input.current!.touch, off),
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  });
  const playing = !paused && !result;
  return (
    <main className="screen play">
      <canvas ref={canvas} className="game" role="img" aria-label={`${level.name}, a Pig Splash level`} />
      {playing && <button type="button" tabIndex={-1} className="round pause" aria-label="Pause" onClick={() => pause("menu")}><i /><i /></button>}
      {playing && hasTouch && (
        <div className="touch">
          <div>
            <button type="button" tabIndex={-1} className="round" aria-label="Left" {...hold({ x: -1 }, { x: 0 })}>◀</button>
            <button type="button" tabIndex={-1} className="round" aria-label="Right" {...hold({ x: 1 }, { x: 0 })}>▶</button>
          </div>
          <div>
            {riding && <button type="button" tabIndex={-1} className="round small" aria-label="Get in or out" {...hold({ action: true }, { action: false })}>⇅</button>}
            <button type="button" tabIndex={-1} className="round jump" aria-label="Jump" {...hold({ jump: true }, { jump: false })}>▲</button>
          </div>
        </div>
      )}
      {playing && !hasTouch && mouseUsed && riding && (
        <button
          type="button" tabIndex={-1} className="round small getout" aria-label="Get in or out"
          onPointerDown={() => { input.current!.mouse.middle = true; }}
          onPointerUp={() => { input.current!.mouse.middle = false; }}
          onPointerLeave={() => { input.current!.mouse.middle = false; }}
        >⇅</button>
      )}
      {paused && (
        <div className="overlay" data-menu role="dialog" aria-label="Paused">
          <div className="card dialog">
            <h2>{paused === "pad" ? "Controller asleep" : paused === "settings" ? "Settings" : "Paused"}</h2>
            {paused === "pad" && <p>Press a button on the controller to wake it, then keep playing.</p>}
            {paused === "settings" ? (
              <>
                <SettingsPanel />
                <p className="fine">Easy mode, auto-run, calm mode and rumble start with the next level.</p>
                <Btn first back tone="white" onClick={() => setPaused("menu")}>Back</Btn>
              </>
            ) : (
              <div className="stack">
                <Btn first back big tone="green" onClick={() => pause(null)}>Keep playing</Btn>
                <div className="row">
                  <Btn tone="yellow" onClick={onAgain}>Start again</Btn>
                  <Btn tone="white" onClick={() => setPaused("settings")}>Settings</Btn>
                  <Btn tone="blue" onClick={onLeave}>{leaveLabel}</Btn>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
      {result && (
        <div className="overlay end" data-menu role="dialog" aria-label="Level finished">
          <div className="card dialog">
            <h2>{result.rainbow > 0.99 ? "Full rainbow!" : "Splashtastic!"}</h2>
            <Stage className="trophy" label={`${result.wellies} of ${result.totalWellies} golden wellies found`} draw={(c, w, h, t) => {
              rainbowArc(c, w / 2, h * 0.96, Math.min(w * 0.4, h * 0.86), h * 0.072, Math.min(1, result.rainbow));
              const n = result.totalWellies;
              for (let i = 0; i < n; i++) {
                const got = i < result.wellies;
                drawWelly(c, w / 2 + (i - (n - 1) / 2) * h * 0.245 - 4, h * 0.95 - (got ? Math.abs(Math.sin(t * 3 + i * 0.5)) * 9 : 0), h / 138, got);
              }
            }} />
            <p className="won">♥ {result.hearts} hearts for the dress-up box</p>
            <div className="stack">
              {onNext ? <Btn first big tone="green" onClick={onNext}>Next level</Btn> : <Btn first big tone="green" onClick={onLeave}>{leaveLabel}</Btn>}
              <div className="row">
                <Btn tone="yellow" onClick={onAgain}>Play again</Btn>
                {onNext && <Btn tone="blue" back onClick={onLeave}>{leaveLabel}</Btn>}
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
