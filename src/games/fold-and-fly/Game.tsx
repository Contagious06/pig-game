"use client";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Controls, type Device, type Press } from "./controls";
import { PLACES } from "./rules/course";
import { DYE_NAMES, EXTRAS, newKit, PAPERS, partOf, TRAILS, type Craft } from "./rules/craft";
import { goalsNow } from "./rules/goals";
import { PLANES } from "./rules/planes";
import { isOpen, loadSave, points, starsIn, storeSave, type Save } from "./save";
import { dailyPlace, NAMES, ROUNDS, Session, today, type Landing, type Mode, type Screen } from "./session";
import { readAloud, Sound, voices } from "./sound";
import { COLOURS, skin } from "./view/paper";
import { drawPlane } from "./view/plane";
import { View } from "./view/view";

/** What the page needs to know. The canvas shows everything else. */
interface Shown {
  screen: Screen;
  mode: Mode;
  place: number;
  round: number;
  seats: { slot: number; device: Device; easy: boolean; ready: boolean; rounds: number[]; craft: Craft }[];
  chooser: number | null;
  landing: Landing | null;
}
const show = (s: Session): Shown => ({
  screen: s.screen, mode: s.mode, place: s.place, round: s.round, landing: s.landing, chooser: s.chooser?.slot ?? null,
  seats: s.seats.map(({ slot, device, easy, ready, rounds, craft }) => ({ slot, device, easy, ready, rounds: [...rounds], craft: craft ?? { ...newKit(slot), plane: slot * 2 } })),
});
const DEVICE: Record<Device, string> = { left: "W A S D and Space", right: "Arrows and Enter", any: "", pad0: "Controller 1", pad1: "Controller 2", pad2: "Controller 3", pad3: "Controller 4" };
const metres = (n: number) => `${Math.floor(n)} m`;

export default function Game() {
  const save = useRef<Save>(null!);
  save.current ??= loadSave();
  const canvas = useRef<HTMLCanvasElement>(null);
  const session = useRef<Session | null>(null);
  const sound = useRef<Sound | null>(null);
  const isPaused = useRef(false);
  const menu = useRef<((p: Press) => void) | null>(null);
  const [shown, setShown] = useState<Shown | null>(null);
  const [paused, setPaused] = useState(false);
  const [options, setOptions] = useState({ sound: save.current.sound, read: save.current.read, voice: save.current.voice, easy: save.current.easy });
  useEffect(() => {
    isPaused.current = paused;
  }, [paused]);

  useEffect(() => {
    const s = (sound.current = new Sound(save.current.sound));
    const controls = new Controls();
    const game = (session.current = new Session(controls, s, save.current));
    const view = new View();
    const off = new AbortController();
    const { signal } = off;
    controls.onPause = () => {
      if (["join", "places", "wall"].includes(game.screen) && !isPaused.current) game.home();
      else setPaused((p) => !p);
    };
    for (const type of ["keydown", "pointerdown"]) window.addEventListener(type, () => s.wake(), { signal });
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) return s.wake();
      s.rest();
      if (game.screen === "play") setPaused(true);
    }, { signal });
    const fit = () => {
      const k = Math.min(2, window.devicePixelRatio || 1);
      canvas.current!.width = Math.round(window.innerWidth * k);
      canvas.current!.height = Math.round(window.innerHeight * k);
    };
    fit();
    window.addEventListener("resize", fit, { signal });

    let before = performance.now();
    let last = "";
    let frame = requestAnimationFrame(function loop(now) {
      frame = requestAnimationFrame(loop);
      const dt = Math.min(0.05, Math.max(0, (now - before) / 1000));
      before = now;
      for (const p of controls.frame()) {
        // A controller press can wake the sound too, once the page has been clicked or typed in.
        if (menu.current) menu.current(p);
        else if (!isPaused.current) game.press(p);
      }
      if (!isPaused.current) {
        game.tick(dt);
        const c = canvas.current!.getContext("2d")!;
        const k = canvas.current!.width / window.innerWidth;
        c.setTransform(k, 0, 0, k, 0, 0);
        view.draw(c, window.innerWidth, window.innerHeight, game, dt);
      } else s.setWind(0);
      const next = show(game);
      const key = JSON.stringify(next);
      if (key !== last) {
        last = key;
        setShown(next);
      }
    });
    return () => {
      cancelAnimationFrame(frame);
      off.abort();
      controls.close();
      s.close();
    };
  }, []);

  const say = (text: string) => save.current.read && readAloud(text, save.current.voice);
  const landing = shown?.landing;
  useEffect(() => {
    if (!landing) return;
    const met = landing.goals.filter((g) => g.met).map((g) => `Goal done: ${g.text}.`);
    say([`${Math.floor(landing.distance)} metres!`, landing.best && landing.before ? "A new best!" : "", ...met].join(" "));
  }, [landing]);

  const change = (part: Partial<typeof options>) => {
    setOptions({ ...options, ...part });
    Object.assign(save.current, part);
    storeSave(save.current);
    sound.current?.setOn(save.current.sound);
    if (part.easy !== undefined) for (const s of session.current!.seats) if (s.device === "any") s.easy = part.easy;
    if (part.read || part.voice !== undefined) readAloud("Ready for take-off!", save.current.voice);
    else if (part.read === false && typeof speechSynthesis !== "undefined") speechSynthesis.cancel();
  };
  const go = (act: (s: Session) => void) => () => {
    setPaused(false);
    act(session.current!);
  };
  const nextVoice = () => {
    const all = voices();
    const at = all.findIndex((v) => v.voiceURI === options.voice);
    change({ voice: at + 1 < all.length ? all[at + 1].voiceURI : "" });
  };

  const data = save.current;
  const screen = shown?.screen;
  const seats = shown?.seats ?? [];
  const ranked = [...seats].sort((a, b) => (shown?.screen === "winner" ? Math.max(...b.rounds) - Math.max(...a.rounds) : (b.rounds.at(-1) ?? 0) - (a.rounds.at(-1) ?? 0)));
  const chooser = seats.find((s) => s.slot === shown?.chooser);
  const have = points(data);
  const nextPart = [...PAPERS, ...EXTRAS, ...TRAILS].filter((p) => p.needs > have).sort((a, b) => a.needs - b.needs)[0];
  return (
    <main>
      <canvas ref={canvas} role="img" aria-label="Paper planes flying past paper scenery" />
      {screen === "play" && !paused && <button type="button" className="pause" aria-label="Pause" tabIndex={-1} onClick={() => setPaused(true)}><i /><i /></button>}

      {paused && (
        <Menu key="paused" hook={menu} className="card">
          <h2>{screen === "home" ? "Options" : "Paused"}</h2>
          <button type="button" onClick={() => setPaused(false)}>{screen === "home" ? "Back" : "Keep flying"}</button>
          {screen === "play" && shown?.mode !== "contest" && <button type="button" onClick={go((s) => s.again())} disabled={!session.current?.seats[0]?.craft}>Throw again</button>}
          <button type="button" onClick={() => change({ sound: !options.sound })}>Sound: {options.sound ? "on" : "off"}</button>
          {shown?.mode !== "contest" && <button type="button" onClick={() => change({ easy: !options.easy })}>Easy flying: {options.easy ? "on" : "off"}</button>}
          <button type="button" onClick={() => change({ read: !options.read })}>Read aloud: {options.read ? "on" : "off"}</button>
          {options.read && <button type="button" onClick={nextVoice}>Voice: {voices().find((v) => v.voiceURI === options.voice)?.name.replace(/^Microsoft |^Google | Online.*$| - .*$/g, "") ?? "automatic"}</button>}
          {screen !== "home" && <button type="button" onClick={go((s) => s.home())}>Main menu</button>}
          <button type="button" onClick={() => window.location.assign("/")}>All games</button>
        </Menu>
      )}

      {!paused && screen === "home" && (
        <Menu key="home" hook={menu} className="home">
          <h1 aria-label="Fold & Fly">{[..."Fold&Fly"].map((l, i) => <span key={i} aria-hidden="true" style={{ "--c": COLOURS[i % 4], "--r": `${[-5, 3, -2, 5, -4, 2, 6, -3][i]}deg` } as CSSProperties}>{l}</span>)}</h1>
          <p>Build a paper plane. Throw it. Fly it as far as you can!</p>
          <button type="button" className="main" onClick={go((s) => s.startSolo())}>Fly alone</button>
          <button type="button" className="main" onClick={go((s) => s.startContest())}>Play with friends</button>
          <button type="button" onClick={go((s) => s.startDaily())}>Throw of the day: {PLACES[dailyPlace(today())].name}{data.daily?.day === today() ? `, ${metres(data.daily.distance)}` : ""}</button>
          <div className="row">
            <button type="button" onClick={go((s) => s.show("wall"))}>Collection</button>
            <button type="button" onClick={() => setPaused(true)}>Options</button>
            <button type="button" onClick={() => window.location.assign("/")}>All games</button>
          </div>
        </Menu>
      )}

      {!paused && screen === "join" && (
        <div className="join">
          <h2>Who is playing?</h2>
          <div className="slots">
            {[0, 1, 2, 3].map((n) => {
              const s = seats.find((o) => o.slot === n);
              return (
                <div key={n} className={s ? "slot in" : "slot"} style={{ "--c": COLOURS[n] } as CSSProperties}>
                  <PlaneArt craft={{ ...newKit(n), plane: n * 2 }} />
                  <b>{NAMES[n]}</b>
                  {s ? <><span>{DEVICE[s.device]}</span><span>↕ Easy flying: {s.easy ? "on" : "off"}</span><strong>{s.ready ? "Ready!" : "Press again when ready"}</strong></> : <span>Press your button to join</span>}
                </div>
              );
            })}
          </div>
          <p>Space, Enter, or A on a controller. Push left to leave. {seats.length < 2 ? "You need at least two." : "It starts when everybody is ready."}</p>
          <button type="button" tabIndex={-1} onClick={go((s) => s.home())}>Back (Esc)</button>
        </div>
      )}

      {!paused && screen === "places" && shown && (
        <Menu key={`places${shown.round}`} hook={menu} className="places" only={chooser?.device}>
          <h2>{chooser ? <><em style={{ background: COLOURS[chooser.slot] }}>{NAMES[chooser.slot]}</em> picks the next place</> : shown.mode === "contest" ? "Where will you fly?" : "Pick a place"}</h2>
          <div className="grid">
            {PLACES.map((p, i) => {
              const open = shown.mode === "contest" || isOpen(data, i);
              const stars = starsIn(data, i);
              return (
                <button key={p.id} type="button" className={`place ${p.id}`} aria-disabled={!open} data-first={shown.mode === "solo" && i === lastOpen(data) ? "" : undefined} onFocus={() => session.current!.preview(i)} onClick={() => open && session.current!.play(i)}>
                  <b>{p.name}</b>
                  <span>{open ? p.fresh : "Get 2 stars or goals in the place before"}</span>
                  {shown.mode === "solo" && open && <span className="stars" aria-label={`${stars} of 3 stars`}>{[0, 1, 2].map((n) => <i key={n} className={n < stars ? "on" : ""}>★</i>)}{data.best[p.id] && <small>{metres(data.best[p.id].distance)}</small>}</span>}
                </button>
              );
            })}
          </div>
          <button type="button" onClick={go((s) => s.home())}>Main menu</button>
        </Menu>
      )}

      {!paused && screen === "wall" && (
        <Menu key="wall" hook={menu} className="wall">
          <h2>Collection</h2>
          <div className="pins">
            {PLANES.map((p, i) => {
              const kit = data.kits[i] ?? newKit();
              return <div key={p.name} className="pin"><PlaneArt craft={{ ...kit, plane: i }} /><b>{p.name}</b><span>{data.planes[i] ? metres(data.planes[i]) : "Not flown yet"}</span><small>{p.special}</small><small>{partOf(PAPERS, kit.paper).name} paper, {DYE_NAMES[kit.colour].toLowerCase()} {kit.pattern}</small></div>;
            })}
          </div>
          <p>{have} stars and goals so far. {nextPart ? `${nextPart.needs - have} more for: ${nextPart.name}.` : "You have unlocked everything!"}</p>
          <div className="papers">
            {PAPERS.map((p) => <div key={p.id} className={have < p.needs ? "locked" : ""}><PaperArt paper={p.id} /><b>{p.name}</b><small>{have < p.needs ? `${p.needs} ★` : p.note}</small></div>)}
          </div>
          <button type="button" data-first="" onClick={go((s) => s.home())}>Back</button>
        </Menu>
      )}

      {!paused && screen === "landed" && landing && shown && (
        <Menu key="landed" hook={menu} className="card landed">
          <h2>{metres(landing.distance)}</h2>
          <p className="big">{landing.best ? (landing.before ? `New best! ${metres(landing.distance - landing.before)} further` : "Your first flight here!") : `Your best is ${metres(landing.before)}`}</p>
          {shown.mode === "solo" && <p className="stars">{PLACES[shown.place].stars.map((n) => <span key={n}><i className={landing.distance >= n ? "on" : ""}>★</i><small>{n} m</small></span>)}</p>}
          {landing.goals.length > 0 && <ul>{landing.goals.map((g) => <li key={g.text} className={g.met ? "met" : ""}>{g.text}</li>)}</ul>}
          {landing.opened && <p className="news">New place: {landing.opened}!</p>}
          {landing.unlocked.length > 0 && <p className="news">Unlocked: {landing.unlocked.join(", ")}</p>}
          <button type="button" className="main" onClick={go((s) => s.again())}>Throw again</button>
          <div className="row">
            <button type="button" onClick={go((s) => s.play(s.place))}>Change plane</button>
            {shown.mode === "solo" && <button type="button" onClick={go((s) => s.show("places"))}>Places</button>}
            <button type="button" onClick={go((s) => s.home())}>Main menu</button>
          </div>
        </Menu>
      )}

      {!paused && (screen === "round" || screen === "winner") && shown && (
        <Menu key={screen + shown.round} hook={menu} className="card results">
          <h2>{screen === "winner" ? <><em style={{ background: COLOURS[ranked[0].slot] }}>{NAMES[ranked[0].slot]}</em> wins!</> : `Round ${shown.round} of ${ROUNDS}`}</h2>
          <ol>
            {ranked.map((s, i) => (
              <li key={s.slot} style={{ "--c": COLOURS[s.slot] } as CSSProperties}>
                <span>{i + 1}</span><PlaneArt craft={s.craft} /><b>{NAMES[s.slot]}</b>
                <strong>{metres(screen === "winner" ? Math.max(...s.rounds) : s.rounds.at(-1) ?? 0)}</strong>
                <small>{screen === "winner" ? s.rounds.map(metres).join(" · ") : `best ${metres(Math.max(...s.rounds))}`}</small>
              </li>
            ))}
          </ol>
          {screen === "round" ? <button type="button" className="main" onClick={go((s) => s.nextRound())}>{shown.round < ROUNDS ? "Next round" : "See who won"}</button> : (
            <><button type="button" className="main" onClick={go((s) => s.rematch())}>Play again</button><button type="button" onClick={go((s) => s.home())}>Main menu</button></>
          )}
        </Menu>
      )}

      {!paused && screen === "play" && shown?.mode === "solo" && <Goals key={shown.place} place={shown.place} done={data.goals} />}
    </main>
  );
}
const lastOpen = (save: Save) => PLACES.findLastIndex((_, i) => isOpen(save, i));

/** The three goals on the go, tucked in the corner. */
function Goals({ place, done }: { place: number; done: string[] }) {
  return <ul className="goals" aria-label="Goals">{goalsNow(PLACES[place].id, done).map((g) => <li key={g.id}>{g.text}</li>)}</ul>;
}
function PlaneArt({ craft }: { craft: Craft }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const key = JSON.stringify(craft);
  useEffect(() => {
    const c = ref.current!.getContext("2d")!;
    c.clearRect(0, 0, 220, 130);
    drawPlane(c, JSON.parse(key) as Craft, 108, 66, 80, { angle: 0.12, roll: 0.35, spin: -0.4 });
  }, [key]);
  return <canvas ref={ref} className="art" width={220} height={130} aria-hidden="true" />;
}
function PaperArt({ paper }: { paper: string }) {
  const [url] = useState(() => skin({ paper, colour: 0, pattern: "plain" }).toDataURL());
  return <i className="swatch" style={{ backgroundImage: `url(${url})` }} />;
}

/** Any stick or keys move to the nearest button that way, and any button presses it. */
function Menu({ hook, className, only, children }: { hook: { current: ((p: Press) => void) | null }; className: string; only?: Device; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const opened = performance.now();
    const all = () => [...box.current!.querySelectorAll<HTMLButtonElement>("button:not(:disabled)")];
    (box.current!.querySelector<HTMLElement>("[data-first]") ?? box.current!.querySelector<HTMLElement>(".main") ?? all()[0])?.focus();
    const press = ({ device, push }: Press) => {
      if (only && device !== only) return;
      const at = document.activeElement as HTMLElement;
      const here = box.current!.contains(at) ? at : null;
      if (push === "button") {
        // Somebody may still be tapping from the moment before.
        if (performance.now() - opened > 450) here?.click();
        return;
      }
      if (!here) return all()[0]?.focus();
      const a = here.getBoundingClientRect();
      const [dx, dy] = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[push];
      let best: HTMLElement | null = null;
      let least = Infinity;
      for (const el of all()) {
        if (el === here) continue;
        const b = el.getBoundingClientRect();
        const ox = b.left + b.width / 2 - a.left - a.width / 2;
        const oy = b.top + b.height / 2 - a.top - a.height / 2;
        const along = ox * dx + oy * dy;
        // It has to be clearly that way, past this button's own edge.
        if (along < (dx ? a.width : a.height) * 0.45) continue;
        const score = along + Math.abs(ox * dy + oy * dx) * 2;
        if (score < least) [best, least] = [el, score];
      }
      best?.focus();
      best?.scrollIntoView({ block: "nearest" });
    };
    hook.current = press;
    return () => {
      if (hook.current === press) hook.current = null;
    };
  }, [hook, only]);
  return <div ref={box} className={`menu ${className}`} role="dialog">{children}</div>;
}
