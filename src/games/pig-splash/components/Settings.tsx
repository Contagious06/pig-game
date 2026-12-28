"use client";
import { useEffect, useState } from "react";
import { englishVoices, sound } from "../game/audio";
import { updateSave, useSave, type Settings } from "../game/save";
import { Backdrop, Btn, useMenuNav } from "./ui";

const SLIDERS: [keyof Settings & ("music" | "sound" | "voice"), string][] = [["music", "Music"], ["sound", "Sounds"], ["voice", "Voice volume"]];
const SWITCHES: [keyof Settings & ("easy" | "autoRun" | "calm" | "rumble"), string, string][] = [
  ["easy", "Easy mode", "Clouds fill the gaps and jumps go higher"],
  ["autoRun", "Auto-run", "The pig runs by itself, so you only jump"],
  ["calm", "Calm mode", "No flashes or shaking, and fewer sparkles"],
  ["rumble", "Controller rumble", "Controllers buzz on big splashes"],
];
const CONTROLS: [string, string, string, string, string][] = [
  ["Move", "A and D", "← and →", "Stick, D-pad or triggers", "Hold left button; the pig follows"],
  ["Jump, hold to float", "W or Space", "↑", "A or B", "Right button, or point above the pig"],
  ["Get in or out", "S or E", "↓ or Enter", "X", "Middle button, or the round button"],
  ["Spin, oink or honk", "Q", "/", "Y", "–"],
  ["Pause", "Esc or P", "Esc or P", "Menu button", "Pause button"],
];

/** Browsers often load their voices late, so keep listening. */
function useVoices() {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  useEffect(() => {
    if (typeof speechSynthesis === "undefined") return;
    const read = () => setVoices(englishVoices(speechSynthesis.getVoices()));
    read();
    speechSynthesis.addEventListener?.("voiceschanged", read);
    return () => speechSynthesis.removeEventListener?.("voiceschanged", read);
  }, []);
  return voices;
}

export function SettingsPanel() {
  const voices = useVoices();
  const { settings } = useSave();
  const set = (change: Partial<Settings>) => updateSave((s) => ({ settings: { ...s.settings, ...change } }));
  const setVoice = (change: Partial<Settings>) => {
    set(change);
    sound.unlock();
    sound.setVolumes({ ...settings, ...change });
    sound.say("Hello!", true);
  };
  return (
    <>
      <div className="sliders">
        {SLIDERS.filter(([k]) => k !== "voice" || settings.speak).map(([k, name]) => (
          <label key={k} className="slider">
            <span>{name}</span>
            <input type="range" min={0} max={1} step={0.1} value={settings[k]} onChange={(e) => {
              const v = Number(e.target.value);
              if (k === "voice") return setVoice({ voice: v });
              set({ [k]: v });
              sound.unlock();
              sound.setVolumes({ ...settings, [k]: v });
              if (k === "sound") sound.pop();
            }} />
          </label>
        ))}
        {settings.speak && (
          <label className="slider">
            <span>Voice</span>
            <select data-row value={voices.some((v) => v.voiceURI === settings.speaker) ? settings.speaker : ""} onChange={(e) => setVoice({ speaker: e.target.value })}>
              <option value="">Automatic</option>
              {voices.map((v) => <option key={v.voiceURI} value={v.voiceURI}>{v.name}</option>)}
            </select>
          </label>
        )}
      </div>
      <div className="switches">
        <button type="button" role="switch" aria-checked={settings.speak} className="switch" onClick={() => {
          sound.click();
          // Turning it on should always be heard, even if the volume was left at zero.
          setVoice(settings.speak ? { speak: false } : { speak: true, voice: settings.voice || 0.8 });
        }}>
          <i aria-hidden /><span><b>Voice-over</b><small>Names and cheers are read aloud</small></span>
        </button>
        {SWITCHES.map(([k, name, about]) => (
          <button key={k} type="button" role="switch" aria-checked={settings[k]} className="switch" onClick={() => { set({ [k]: !settings[k] }); sound.unlock(); sound.click(); }}>
            <i aria-hidden /><span><b>{name}</b><small>{about}</small></span>
          </button>
        ))}
      </div>
    </>
  );
}

export default function SettingsScreen({ onBack }: { onBack: () => void }) {
  useMenuNav(true);
  return (
    <main className="screen settings" data-menu>
      <Backdrop theme="beach" still />
      <header className="bar">
        <Btn tone="white" back first onClick={onBack}>Back</Btn>
        <h2 className="heading">Settings</h2>
        <span />
      </header>
      <div className="scroll">
        <section className="card panel"><SettingsPanel /></section>
        <section className="card panel">
          <h3>Controls</h3>
          <div className="table">
            <table>
              <thead><tr><th /><th>Keyboard, left hand</th><th>Keyboard, right hand</th><th>Xbox controller</th><th>Mouse</th></tr></thead>
              <tbody>{CONTROLS.map((r) => <tr key={r[0]}><th scope="row">{r[0]}</th>{r.slice(1).map((x, i) => <td key={i}>{x}</td>)}</tr>)}</tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}
