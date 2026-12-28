"use client";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { Controls, pads, type Device } from "./controls";
import { LEVELS } from "./rules/levels";
import type { Tip } from "./rules/room";
import { loadSave, storeSave, type Save } from "./save";
import { Session, type Hud } from "./session";
import { Sound, readAloud, voices } from "./sound";
import { CRUMB, GEM, TOOLS, WORMS, pictureOf } from "./view/sprites";
import { VIEW_H, VIEW_W } from "./view/view";

type Move = "any" | "sideways" | "down" | "up" | "jump" | "use" | "build";
const TIPS: Record<Tip | "enter", [Move, string]> = {
  enter: ["use", "Go in"], move: ["sideways", "Move"], jump: ["jump", "Jump"], dig: ["down", "Dig"], climb: ["up", "Climb"], leaf: ["build", "Grow a leaf"],
  chop: ["use", "Chop"], swing: ["use", "Throw rope"], fly: ["jump", "Hold to fly"], dash: ["use", "Dash"],
  swim: ["any", "Swim"], ring: ["jump", "Ring a bell"],
};
const LEFT: Record<Move, string[]> = { any: ["W", "A", "S", "D"], sideways: ["A", "D"], down: ["S"], up: ["W"], jump: ["Space"], use: ["E"], build: ["Q"] };
const RIGHT: Record<Move, string[]> = { any: ["↑", "←", "↓", "→"], sideways: ["←", "→"], down: ["↓"], up: ["↑"], jump: ["Shift"], use: ["Enter"], build: ["/"] };
const PAD: Record<Move, string[]> = { any: ["Stick"], sideways: ["Stick"], down: ["Stick down"], up: ["Stick up"], jump: ["A"], use: ["X"], build: ["Y"] };
const TOUCH: Record<Move, string[]> = { any: ["▲", "◀", "▼", "▶"], sideways: ["◀ ▶"], down: ["▼"], up: ["▲"], jump: ["Jump"], use: ["Use"], build: ["Leaf"] };
const keysFor = (d: Device, m: Move) =>
  d === "touch" ? TOUCH[m] : d.startsWith("pad") ? PAD[m] : d === "left" ? LEFT[m] : d === "right" ? RIGHT[m] : m === "jump" || m === "any" ? LEFT[m] : [...LEFT[m], ...RIGHT[m]];

const icon = (url: string): CSSProperties => ({ backgroundImage: `url(${url})` });

export default function Game() {
  const save = useRef<Save>(null!);
  save.current ??= loadSave();
  const [hud, setHud] = useState<Hud | null>(null);
  const [paused, setPaused] = useState(false);
  const [options, setOptions] = useState({ sound: save.current.sound, read: save.current.read, voice: save.current.voice });
  const [size, setSize] = useState({ w: VIEW_W, h: VIEW_H });
  const [touchy] = useState(() => window.matchMedia("(pointer: coarse)").matches);
  const [art] = useState(() => ({
    gem: pictureOf(GEM), crumb: pictureOf(CRUMB), axe: pictureOf(TOOLS.axe), rope: pictureOf(TOOLS.rope), rocket: pictureOf(TOOLS.rocket), lamp: pictureOf(TOOLS.lamp), snorkel: pictureOf(TOOLS.snorkel),
  }));
  const canvas = useRef<HTMLCanvasElement>(null);
  const bubble = useRef<HTMLDivElement>(null);
  const session = useRef<Session | null>(null);
  const sound = useRef<Sound | null>(null);
  const controls = useRef<Controls | null>(null);
  const isPaused = useRef(false);
  useEffect(() => {
    isPaused.current = paused;
  }, [paused]);

  // Fill the window, keeping the shape.
  useEffect(() => {
    const fit = () => {
      const k = Math.min(window.innerWidth / VIEW_W, window.innerHeight / VIEW_H);
      const sharp = Math.max(1, Math.ceil(k * (window.devicePixelRatio || 1)));
      canvas.current!.width = VIEW_W * sharp;
      canvas.current!.height = VIEW_H * sharp;
      setSize({ w: Math.floor(VIEW_W * k), h: Math.floor(VIEW_H * k) });
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  useEffect(() => {
    const s = (sound.current = new Sound(save.current.sound));
    const k = (controls.current = new Controls());
    const play = (session.current = new Session(canvas.current!, k, s, save.current));
    k.onPause = () => setPaused((p) => !p);
    k.onShare = () => !isPaused.current && play.share();
    const off = new AbortController();
    const wake = () => s.wake();
    window.addEventListener("keydown", wake, { signal: off.signal });
    window.addEventListener("pointerdown", wake, { signal: off.signal });
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) return s.wake();
      s.rest();
      setPaused(true);
    }, { signal: off.signal });

    let before = performance.now();
    let shown = "";
    let frame = requestAnimationFrame(function loop(now) {
      frame = requestAnimationFrame(loop);
      const dt = Math.min(0.05, Math.max(0, (now - before) / 1000));
      before = now;
      k.watchPause();
      play.tick(dt, isPaused.current);
      const at = play.bubble();
      if (at && bubble.current) {
        bubble.current.style.left = `${at.left * 100}%`;
        bubble.current.style.top = `${at.top * 100}%`;
        bubble.current.style.setProperty("--tip", `${at.tip * 30}em`);
      }
      const next = play.hud();
      const key = JSON.stringify(next);
      if (key !== shown) {
        shown = key;
        setHud(next);
      }
    });
    return () => {
      cancelAnimationFrame(frame);
      off.abort();
      k.close();
      s.close();
    };
  }, []);

  const change = (part: Partial<typeof options>) => {
    setOptions({ ...options, ...part });
    Object.assign(save.current, part);
    storeSave(save.current);
    sound.current?.setOn(save.current.sound);
    if (part.read || part.voice !== undefined) readAloud(session.current!.world.room.goal, save.current.voice);
    else if (part.read === false && typeof speechSynthesis !== "undefined") speechSynthesis.cancel();
  };
  const go = (place: Session["place"]) => {
    setPaused(false);
    session.current!.go(place);
  };

  const place = hud?.place ?? null;
  const level = place && LEVELS[place.level];
  const saved = place ? place.room + (hud!.won ? 1 : 0) : 0;
  const tip = hud?.tip;
  const last = place?.level === LEVELS.length - 1;
  return (
    <main>
      <div className="stage" style={{ width: size.w, height: size.h, fontSize: size.h / 30 }}>
        <canvas ref={canvas} role="img" aria-label={level ? `${level.name}, room ${place.room + 1}` : "The worms' burrow"} />
        {hud && (
          <div className="tally">
            {place ? (
              <>
                <span aria-label={`${saved} of 3 babies saved`}>{[0, 1, 2].map((i) => <i key={i} className={i < saved ? "baby got" : "baby"} />)}</span>
                <span aria-label={hud.gem ? "Gem found" : "Gem not found yet"}><i className={hud.gem ? "art" : "art none"} style={icon(art.gem)} /></span>
              </>
            ) : <span aria-label={`${hud.gems} of ${LEVELS.length * 3} gems`}><i className="art" style={icon(art.gem)} />{hud.gems}/{LEVELS.length * 3}</span>}
            <span aria-label={`${hud.crumbs} crumbs`}><i className="art" style={icon(art.crumb)} />{hud.crumbs}</span>
            {hud.players.map((p) => (
              <span key={p.slot} className="player" style={{ "--worm": WORMS[p.slot].skin } as CSSProperties} aria-label={`Worm ${p.slot + 1}${p.sprout ? `: ${p.leaves} leaves` : ""}${p.tool ? `, ${p.tool}` : ""}`}>
                <i className="face" />
                {p.sprout && <><i className={p.leaves ? "leaf got" : "leaf"} />{p.leaves}</>}
                {p.tool && <i className="art" style={icon(art[p.tool])} />}
                {p.tool === "rocket" && <i className="fuel"><b style={{ height: `${p.fuel * 20}%` }} /></i>}
                {p.lamp && <i className="art" style={icon(art.lamp)} />}
                {p.snorkel && <i className="art" style={icon(art.snorkel)} />}
              </span>
            ))}
          </div>
        )}
        {!paused && !hud?.finished && <button type="button" className="pause" aria-label="Pause" onClick={(e) => { e.currentTarget.blur(); setPaused(true); }}><i /><i /></button>}

        {!paused && hud && !hud.players.length && (
          <div className="title">
            <h1>Worm Digger</h1>
            <p>A storm has scattered the baby worms. Bring them home!</p>
            <p className="press">{touchy ? "Tap a button to start" : "Press any key, or A on a controller"}</p>
          </div>
        )}
        {!paused && tip && hud.players.length > 0 && (
          <div className="lesson" ref={bubble}>
            {keysFor(tip.device, TIPS[tip.what][0]).map((k) => <kbd key={k}>{k}</kbd>)}
            <b>{TIPS[tip.what][1]}</b>
          </div>
        )}
        {!paused && hud && hud.players.length > 0 && !hud.won && (hud.fresh || !place) && (
          <p className="goal" role="status">
            {place && level && <small>{level.name} {place.room + 1}</small>}
            {hud.goal}
            {!place && hud.players.length < 4 && !touchy && <small>{hud.players.some((p) => p.device === "keys") ? "Friends: press 2 to share the keyboard, or A on a controller" : "Friends: press A on a controller"}</small>}
          </p>
        )}
        {!paused && hud?.won && !hud.finished && <p className="won" role="status">You saved the baby!</p>}

        {touchy && !paused && !hud?.finished && <TouchPad controls={controls} />}
        {!paused && hud?.finished && place && (
          <Menu title={last ? "Everyone is home!" : `${level!.name} done!`} words={last ? "You saved all the baby worms. Thank you!" : "Three baby worms are safe at home."}>
            {!last && <button type="button" onClick={() => go({ level: place.level + 1, room: 0 })}>Next level</button>}
            <button type="button" onClick={() => go(null)}>{last ? "Join the party" : "Go to the burrow"}</button>
          </Menu>
        )}
        {paused && hud && (
          <Menu title="Worm Digger" words={hud.goal}>
            <button type="button" onClick={() => setPaused(false)}>Keep playing</button>
            {place && <button type="button" onClick={() => go({ ...place })}>Start this room again</button>}
            {place && hud.done > place.level && [0, 1, 2].filter((r) => r !== place.room).map((r) => (
              <button key={r} type="button" onClick={() => go({ level: place.level, room: r })}>Go to room {r + 1}</button>
            ))}
            {place && <button type="button" onClick={() => go(null)}>Go to the burrow</button>}
            <button type="button" onClick={() => change({ sound: !options.sound })}>Sound: {options.sound ? "on" : "off"}</button>
            <button type="button" onClick={() => change({ read: !options.read })}>Read aloud: {options.read ? "on" : "off"}</button>
            {options.read && <VoicePicker voice={options.voice} onPick={(voice) => change({ voice })} />}
            {hud.players.length > 1 && hud.players.map((p) => (
              <button key={p.slot} type="button" onClick={() => session.current!.leave(p.slot)}><i className="face" style={{ "--worm": WORMS[p.slot].skin } as CSSProperties} /> Worm {p.slot + 1} stops playing</button>
            ))}
            <button type="button" onClick={() => window.location.assign("/")}>All games</button>
          </Menu>
        )}
      </div>
    </main>
  );
}

/** Browsers often load their voices late, so keep listening. */
function VoicePicker({ voice, onPick }: { voice: string; onPick: (v: string) => void }) {
  const [all, setAll] = useState(voices);
  useEffect(() => {
    const read = () => setAll(voices());
    speechSynthesis.addEventListener?.("voiceschanged", read);
    return () => speechSynthesis.removeEventListener?.("voiceschanged", read);
  }, []);
  return (
    <select aria-label="Voice" value={all.some((v) => v.voiceURI === voice) ? voice : ""} onChange={(e) => onPick(e.target.value)}>
      <option value="">Voice: automatic</option>
      {all.map((v) => <option key={v.voiceURI} value={v.voiceURI}>{v.name}</option>)}
    </select>
  );
}

/** Slide a thumb on the left pad to move; tap on the right to jump, use a tool or grow a leaf. */
function TouchPad({ controls }: { controls: { current: Controls | null } }) {
  const steer = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 2 - 1;
    const y = ((e.clientY - r.top) / r.height) * 2 - 1;
    const far = Math.hypot(x, y) > 0.22;
    Object.assign(controls.current!.touch, {
      x: far && Math.abs(x) > Math.abs(y) * 0.6 ? Math.sign(x) : 0,
      y: far && Math.abs(y) > Math.abs(x) * 0.8 ? Math.sign(y) : 0,
    });
  };
  const stop = () => Object.assign(controls.current!.touch, { x: 0, y: 0 });
  const press = (key: "jump" | "use" | "build") => ({
    onPointerDown: (e: PointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.currentTarget.setPointerCapture(e.pointerId);
      controls.current!.poke(key);
    },
    onPointerUp: () => void (controls.current!.touch[key] = false),
    onPointerCancel: () => void (controls.current!.touch[key] = false),
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  });
  return (
    <div className="touch">
      <div
        className="steer"
        onPointerDown={(e) => { e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); steer(e); }}
        onPointerMove={(e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) steer(e); }}
        onPointerUp={stop}
        onPointerCancel={stop}
      ><i>▲</i><i>◀</i><i>▶</i><i>▼</i></div>
      <div className="buttons">
        <button type="button" {...press("build")}>Leaf</button>
        <button type="button" {...press("use")}>Use</button>
        <button type="button" className="big" {...press("jump")}>Jump</button>
      </div>
    </div>
  );
}

/** Arrow keys, W and S, or a controller move between the buttons. */
function Menu({ title, words, children }: { title: string; words: string; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const all = () => [...box.current!.querySelectorAll<HTMLElement>("button, select")];
    const move = (d: number) => {
      const list = all();
      const at = list.indexOf(document.activeElement as HTMLElement);
      list[at < 0 ? 0 : (at + d + list.length) % list.length].focus();
    };
    all()[0].focus();
    const key = (e: KeyboardEvent) => {
      const d = { ArrowUp: -1, KeyW: -1, ArrowDown: 1, KeyS: 1 }[e.code];
      if (!d || document.activeElement instanceof HTMLSelectElement) return;
      e.preventDefault();
      move(d);
    };
    window.addEventListener("keydown", key);
    // Start as if everything is held, so the press that opened the menu does nothing here.
    let last = { y: 9, a: true };
    let frame = requestAnimationFrame(function loop() {
      frame = requestAnimationFrame(loop);
      const y = pads().some((p) => p.buttons[13].pressed || p.axes[1] > 0.5) ? 1 : pads().some((p) => p.buttons[12].pressed || p.axes[1] < -0.5) ? -1 : 0;
      const a = pads().some((p) => p.buttons[0].pressed);
      const was = last;
      last = { y, a };
      if (y && y !== was.y && was.y !== 9) move(y);
      if (a && !was.a) (document.activeElement as HTMLElement | null)?.click();
    });
    return () => {
      window.removeEventListener("keydown", key);
      cancelAnimationFrame(frame);
    };
  }, []);
  return (
    <div className="menu" role="dialog" aria-modal="true" aria-label={title}>
      <h1>{title}</h1>
      <p>{words}</p>
      <div ref={box}>{children}</div>
    </div>
  );
}
