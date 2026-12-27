"use client";
import { useEffect, useState } from "react";
import { sound } from "../game/audio";
import type { DeviceId } from "../game/input";
import type { Level } from "../game/level";
import { LEVELS } from "../game/levels";
import { getSave, updateSave, useSave } from "../game/save";
import Designer from "./Designer";
import Lobby from "./Lobby";
import LevelMap from "./LevelMap";
import Play from "./Play";
import SettingsScreen from "./Settings";
import Title from "./Title";
import Wardrobe from "./Wardrobe";

export interface Seat {
  device: DeviceId;
  pig: string;
}
export type Screen = "title" | "lobby" | "map" | "wardrobe" | "settings" | "designer" | "play";

export default function Game() {
  const [screen, setScreen] = useState<Screen>("title");
  const [seats, setSeats] = useState<Seat[]>([]);
  const [level, setLevel] = useState<Level | null>(null);
  const [run, setRun] = useState(0);
  const { settings } = useSave();

  useEffect(() => sound.setVolumes(settings), [settings]);
  useEffect(() => {
    if (screen !== "play") sound.music(screen === "designer" ? "beach" : "menu");
  }, [screen]);
  useEffect(() => {
    const unlock = () => sound.unlock();
    window.addEventListener("pointerdown", unlock);
    window.addEventListener("keydown", unlock);
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, []);

  const start = (l: Level) => {
    setLevel(l);
    setRun((n) => n + 1);
    setScreen("play");
  };
  if (screen === "play" && level) {
    const at = LEVELS.findIndex((l) => l.id === level.id);
    const next = at >= 0 ? LEVELS[at + 1] : undefined;
    return (
      <Play
        key={`${level.id}-${run}`}
        level={level}
        seats={seats.length ? seats : [{ device: "keys1", pig: "pip" }]}
        onSeats={setSeats}
        onFinish={(r) => {
          const old = getSave().levels[level.id];
          updateSave((s) => ({
            hearts: s.hearts + r.hearts,
            levels: { ...s.levels, [level.id]: { wellies: Math.max(old?.wellies ?? 0, r.wellies), rainbow: Math.max(old?.rainbow ?? 0, r.rainbow) } },
          }));
        }}
        onAgain={() => start(level)}
        onNext={next ? () => start(next) : undefined}
        onLeave={() => setScreen("map")}
      />
    );
  }
  if (screen === "lobby") return <Lobby seats={seats} onBack={() => setScreen("title")} onReady={(s) => { setSeats(s); setScreen("map"); }} />;
  if (screen === "map") return <LevelMap onPlay={start} onBack={() => setScreen("lobby")} go={setScreen} />;
  if (screen === "wardrobe") return <Wardrobe seats={seats} onBack={() => setScreen(seats.length ? "map" : "title")} />;
  if (screen === "settings") return <SettingsScreen onBack={() => setScreen("title")} />;
  if (screen === "designer") return <Designer seats={seats} onBack={() => setScreen("title")} />;
  return <Title go={setScreen} />;
}
