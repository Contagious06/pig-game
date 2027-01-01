"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { Kitchen, Room, Speaker, type Host } from "./Kitchen";
import { dropClip, loadClips, record, storeClip } from "./recordings";
import { learn, makeShift, type Customer } from "./rules/shift";
import { ALL_SOUNDS, DISHES, MENUS, SOUND_HELP, soundsUpTo, type Unit } from "./rules/words";
import { loadSave, storeSave, type Save } from "./save";
import { Sound, quiet, speak, voices } from "./sound";
import { DECOR, Decor } from "./view/decor";
import { MONSTERS, Monster } from "./view/Monster";
import { Picture } from "./view/pictures";

type Screen =
  | { on: "home" | "silly" | "book" | "grown" }
  | { on: "shift"; menu: number; shift: Customer[] }
  | { on: "party"; shift: Customer[]; gifts: string[]; opened: number };

export default function Game() {
  const [save, setSave] = useState(loadSave);
  const [screen, setScreen] = useState<Screen>({ on: "home" });
  const latest = useRef(save);
  const [sound] = useState(() => new Sound(save.sound, save.music));

  const change = (part: Partial<Save>) => {
    latest.current = { ...latest.current, ...part };
    storeSave(latest.current);
    setSave(latest.current);
    sound.set(latest.current.sound, latest.current.music);
    if (part.voice === false) quiet();
  };
  useEffect(() => {
    void loadClips().then((c) => { sound.clips = c; });
    voices();
    const wake = () => sound.wake();
    const hide = () => { if (document.hidden) { sound.rest(); quiet(); } else if (sound.ctx) sound.wake(); };
    window.addEventListener("pointerdown", wake);
    window.addEventListener("keydown", wake);
    document.addEventListener("visibilitychange", hide);
    return () => {
      window.removeEventListener("pointerdown", wake);
      window.removeEventListener("keydown", wake);
      document.removeEventListener("visibilitychange", hide);
      sound.close();
      quiet();
    };
  }, [sound]);

  const say = async (text: string, pitch?: number, rate?: number) => {
    if (!latest.current.voice) return;
    sound.hush(true);
    await speak(text, latest.current.voiceName, pitch, rate);
    sound.hush(false);
  };
  const host: Host = {
    hear: (n) => sound.hear(n),
    say,
    letter: (u) => (latest.current.voice ? sound.letter(u) : Promise.resolve(false)),
    speaking: save.voice,
    hush: () => { quiet(); sound.hush(false); },
    found: (word) => { if (!latest.current.found.includes(word)) change({ found: [...latest.current.found, word] }); },
    tried: (d, units) => change({ tricky: learn(latest.current.tricky, d, units) }),
    decor: save.decor,
    chefs: save.chefs,
  };

  const open = Math.min(save.done, MENUS.length - 1);
  const begin = (menu: number) => setScreen({ on: "shift", menu, shift: makeShift(menu, menu >= save.done, save.tricky, MONSTERS.length) });
  const finish = (menu: number, shift: Customer[]) => {
    const left = Object.keys(DECOR).filter((d) => !latest.current.decor.includes(d)).sort(() => Math.random() - 0.5);
    const opened = menu === latest.current.done && menu + 1 < MENUS.length ? menu + 1 : -1;
    change({ done: Math.max(latest.current.done, menu + 1) });
    sound.hear("party");
    void say("Hooray! Everybody is full!");
    setScreen({ on: "party", shift, gifts: left.slice(0, 3), opened });
  };
  const home = () => { quiet(); setScreen({ on: "home" }); };

  switch (screen.on) {
    case "shift":
      return <Kitchen key={screen.menu} shift={screen.shift} sounds={[]} host={host} onLeave={home} onDone={() => finish(screen.menu, screen.shift)} />;
    case "silly":
      return <Kitchen sounds={soundsUpTo(open)} host={host} onLeave={home} />;
    case "party":
      return (
        <main className="cafe party">
          <Room decor={save.decor}>
            <h1>Everybody is full!</h1>
            <div className="dancers">{screen.shift.map((c, i) => <div key={i} style={{ "--n": i } as React.CSSProperties}><Monster look={c.monster} /></div>)}</div>
          </Room>
          <div className="counter">
            {screen.opened > 0 && <p className="news">New menu: {MENUS[screen.opened].name}!</p>}
            {screen.gifts.length > 0 ? (
              <>
                <p>Pick a present for your café</p>
                <div className="shelf">{screen.gifts.map((g) => <button key={g} type="button" onClick={() => { sound.hear("yay"); void say(DECOR[g].name); change({ decor: [...latest.current.decor, g] }); setScreen({ ...screen, gifts: [] }); }}><Decor id={g} /><span>{DECOR[g].name}</span></button>)}</div>
              </>
            ) : (
              <div className="row">
                <button type="button" className="big" onClick={() => begin(Math.min(latest.current.done, MENUS.length - 1))}>Feed more monsters</button>
                <button type="button" onClick={home}>Go home</button>
              </div>
            )}
          </div>
        </main>
      );
    case "book":
      return <Book found={save.found} say={say} onBack={home} />;
    case "grown":
      return <GrownUps save={save} change={change} sound={sound} say={say} onBack={home} />;
    default:
      return (
        <main className="cafe home">
          <Room decor={save.decor}>
            <h1><span>Monster</span> Café</h1>
            <div className="dancers">{[0, 3, 1, 4].map((m, i) => <div key={m} style={{ "--n": i } as React.CSSProperties}><Monster look={m} /></div>)}</div>
            <div className="top"><button type="button" className="round" aria-label={save.voice ? "Turn the voice off" : "Turn the voice on"} aria-pressed={save.voice} onClick={() => { change({ voice: !save.voice }); if (latest.current.voice) void say("Hello! I'm hungry!"); }}><Speaker /></button></div>
          </Room>
          <div className="counter">
            <button type="button" className="big" onClick={() => begin(open)}><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6 3v18l15-9z" /></svg>Play</button>
            <div className="menus" role="group" aria-label="Menus">
              {MENUS.map((m, i) => (
                <button key={m.name} type="button" disabled={i > save.done} aria-label={i > save.done ? `${m.name}, locked` : m.name} className={i < save.done ? "done" : i === open ? "now" : ""} onClick={() => begin(i)}>
                  {i > save.done ? <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11V8a5 5 0 0 1 10 0v3" /><rect x="4" y="11" width="16" height="10" rx="2" fill="currentColor" /></svg> : <Picture name={m.dishes[0].word} />}
                  <span>{m.name}</span>
                </button>
              ))}
            </div>
            <div className="row">
              <button type="button" onClick={() => setScreen({ on: "silly" })}><Picture name="goo" />Silly kitchen</button>
              <button type="button" onClick={() => setScreen({ on: "book" })}><Picture name="jam" />Cookbook</button>
              <button type="button" aria-pressed={save.chefs === 2} onClick={() => change({ chefs: save.chefs === 2 ? 1 : 2 })}>{save.chefs === 2 ? "2 chefs" : "1 chef"}</button>
              <button type="button" onClick={() => setScreen({ on: "grown" })}>Grown-ups</button>
            </div>
          </div>
        </main>
      );
  }
}

function Book({ found, say, onBack }: { found: string[]; say: Host["say"]; onBack: () => void }) {
  return (
    <main className="page">
      <header><button type="button" onClick={onBack}>Back</button><h1>Cookbook</h1><p>{found.length} of {DISHES.length} cooked</p></header>
      <ul className="book">
        {DISHES.map((d) => (
          <li key={d.word}>
            {found.includes(d.word)
              ? <button type="button" onClick={() => void say(d.word, 1.1, 0.8)}><Picture name={d.word} /><b className="word">{d.word}</b></button>
              : <div className="secret" aria-label="Not cooked yet"><Picture name={d.word} /><b>?</b></div>}
          </li>
        ))}
      </ul>
    </main>
  );
}

function GrownUps({ save, change, sound, say, onBack }: { save: Save; change: (p: Partial<Save>) => void; sound: Sound; say: Host["say"]; onBack: () => void }) {
  const [all, setAll] = useState(voices);
  const [have, setHave] = useState(() => new Set(sound.clips.keys()));
  const [busy, setBusy] = useState<Unit>("");
  const [live, setLive] = useState(false);
  const [problem, setProblem] = useState("");
  useEffect(() => {
    if (typeof speechSynthesis === "undefined") return;
    // Browsers often load their voices late.
    const read = () => setAll(voices());
    speechSynthesis.addEventListener?.("voiceschanged", read);
    return () => speechSynthesis.removeEventListener?.("voiceschanged", read);
  }, []);
  const tricky = useMemo(() => Object.entries(save.tricky).filter(([, n]) => n >= 1).sort((a, b) => b[1] - a[1]).map(([u]) => u), [save.tricky]);

  const take = async (u: Unit) => {
    setProblem("");
    setBusy(u);
    quiet();
    sound.wake();
    sound.set(false, false);
    try {
      const clip = await record(1600, sound.ctx!, () => setLive(true));
      setLive(false);
      if (!clip) return setProblem("Nothing was heard. Check the microphone, then try again.");
      sound.clips.set(u, clip);
      setHave(new Set(sound.clips.keys()));
      await sound.letter(u);
      await storeClip(u, clip).catch(() => setProblem("That works for now, but this browser could not save it."));
    } catch {
      setProblem("The microphone is not available. Allow it for this page in your browser, then try again.");
    } finally {
      setLive(false);
      setBusy("");
      sound.set(save.sound, save.music);
    }
  };
  const drop = (u: Unit) => {
    sound.clips.delete(u);
    setHave(new Set(sound.clips.keys()));
    void dropClip(u).catch(() => {});
  };
  const flick = (k: "voice" | "music" | "sound", name: string) => <label><input type="checkbox" checked={save[k]} onChange={(e) => change({ [k]: e.target.checked })} />{name}</label>;
  return (
    <main className="page">
      <header><button type="button" onClick={onBack}>Back</button><h1>Grown-ups</h1></header>
      <section className="settings">
        {flick("voice", "Voice")}{flick("sound", "Sounds")}{flick("music", "Music")}
        {all.length > 0 && (
          <label>Voice to use
            <select value={all.some((v) => v.voiceURI === save.voiceName) ? save.voiceName : all[0].voiceURI} onChange={(e) => { change({ voiceName: e.target.value }); void say("I want some ham!"); }}>
              {all.map((v) => <option key={v.voiceURI} value={v.voiceURI}>{v.name}</option>)}
            </select>
          </label>
        )}
      </section>
      <section>
        <h2>Sounds to practise</h2>
        <p>{tricky.length ? <>These have gone wrong lately, and come up more often: <b className="word">{tricky.join("  ")}</b></> : "Nothing is causing trouble at the moment."}</p>
      </section>
      <section>
        <h2>Record the letter sounds</h2>
        <p>Computer voices can&rsquo;t say letter sounds properly, so until you record one, the game says a word that has it instead. Press Record and say the sound, not the letter&rsquo;s name. Recordings stay in this browser.</p>
        <p role="alert" className="problem">{problem}</p>
        <ul className="record">
          {ALL_SOUNDS.map((u) => (
            <li key={u} className={have.has(u) ? "has" : ""}>
              <b className="word">{u}</b><Picture name={SOUND_HELP[u].as} />
              <span>{SOUND_HELP[u].tip}</span>
              <div>
                <button type="button" disabled={!!busy} className={busy === u && live ? "live" : ""} aria-label={`Record ${u}`} onClick={() => void take(u)}>{busy === u ? (live ? "Say it!" : "Wait") : "Record"}</button>
                {have.has(u) && <><button type="button" disabled={!!busy} aria-label={`Play ${u}`} onClick={() => void sound.letter(u)}>Play</button><button type="button" disabled={!!busy} aria-label={`Delete ${u}`} onClick={() => drop(u)}>Delete</button></>}
              </div>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
