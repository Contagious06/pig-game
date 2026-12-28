"use client";
import { useState } from "react";
import { sound } from "../game/audio";
import { owns, updateSave, useSave } from "../game/save";
import { PIGS, WARDROBE, type Look, type Wearable } from "../game/sprites";
import type { Seat } from "./Game";
import { Backdrop, Btn, PigPortrait, useMenuNav } from "./ui";

const TABS: [keyof Look, string][] = [["hat", "Hats"], ["outfit", "Outfits"], ["trail", "Trails"]];

export default function Wardrobe({ seats, onBack }: { seats: Seat[]; onBack: () => void }) {
  useMenuNav(true);
  const save = useSave();
  const [id, setId] = useState(seats[0]?.pig ?? "pip");
  const [tab, setTab] = useState<keyof Look>("hat");
  const [spun, setSpun] = useState(0);
  const pig = PIGS.find((p) => p.id === id)!;
  const look = save.looks[id];
  const choose = (w: Wearable) => {
    sound.unlock();
    const have = owns(save, tab, w.id);
    if (!have && save.hearts < w.price) {
      sound.bump();
      sound.say(`You need ${w.price - save.hearts} more hearts`, true);
      return;
    }
    updateSave((s) => ({
      hearts: have ? s.hearts : s.hearts - w.price,
      owned: have ? s.owned : [...s.owned, `${tab}:${w.id}`],
      looks: { ...s.looks, [id]: { ...s.looks[id], [tab]: w.id } },
    }));
    if (have) sound.pop();
    else sound.jingle([0, 2, 4, 7, 9], 0.08);
    sound.say(w.name, true);
    setSpun((n) => n + 1);
  };
  return (
    <main className="screen wardrobe" data-menu>
      <Backdrop theme="forest" still />
      <header className="bar">
        <Btn tone="white" back onClick={onBack}>Back</Btn>
        <h2 className="heading">Dress-up box</h2>
        <span className="purse">♥ {save.hearts}</span>
      </header>
      <div className="closet">
        <div className="card mirror">
          <PigPortrait key={spun} pig={pig} look={look} pose={{ mood: "happy", moving: look.trail !== "none", run: 0 }} className="big-pig" />
          <div className="row">
            {PIGS.map((p) => (
              <button key={p.id} type="button" className={`chip ${p.id === id ? "on" : ""}`} aria-pressed={p.id === id} onClick={() => { setId(p.id); sound.unlock(); sound.oink(p.pitch); }}>{p.name}</button>
            ))}
          </div>
        </div>
        <div className="card shelf">
          <div className="row tabs">
            {TABS.map(([k, name], i) => (
              <button key={k} type="button" autoFocus={i === 0} data-first={i === 0 || undefined} className={`chip ${tab === k ? "on" : ""}`} aria-pressed={tab === k} onClick={() => { setTab(k); sound.click(); }}>{name}</button>
            ))}
          </div>
          <div className="wares">
            {WARDROBE[tab].map((w) => {
              const have = owns(save, tab, w.id);
              return (
                <button key={w.id} type="button" className={`ware ${look[tab] === w.id ? "on" : ""} ${!have && save.hearts < w.price ? "dear" : ""}`} aria-pressed={look[tab] === w.id} onClick={() => choose(w)}>
                  <PigPortrait pig={pig} look={{ ...look, [tab]: w.id }} />
                  <span>{w.name}</span>
                  <small>{look[tab] === w.id ? "Wearing" : have ? "Yours" : `♥ ${w.price}`}</small>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </main>
  );
}
