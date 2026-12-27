"use client";
import { sound } from "../game/audio";
import { updateSave, useSave, type Settings } from "../game/save";
import { Backdrop, Btn, useMenuNav } from "./ui";

const SLIDERS: [keyof Settings & ("music" | "sound" | "voice"), string][] = [["music", "Music"], ["sound", "Sounds"], ["voice", "Voice"]];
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

export function SettingsPanel() {
  const { settings } = useSave();
  const set = (change: Partial<Settings>) => updateSave((s) => ({ settings: { ...s.settings, ...change } }));
  return (
    <>
      <div className="sliders">
        {SLIDERS.map(([k, name]) => (
          <label key={k} className="slider">
            <span>{name}</span>
            <input type="range" min={0} max={1} step={0.1} value={settings[k]} onChange={(e) => {
              const v = Number(e.target.value);
              set({ [k]: v });
              sound.unlock();
              sound.setVolumes({ ...settings, [k]: v });
              if (k === "sound") sound.pop();
              if (k === "voice") sound.say("Hello!", true);
            }} />
          </label>
        ))}
      </div>
      <div className="switches">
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
