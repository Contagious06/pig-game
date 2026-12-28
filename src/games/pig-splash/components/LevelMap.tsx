"use client";
import { sound } from "../game/audio";
import type { Level } from "../game/level";
import { LEVELS } from "../game/levels";
import { useSave } from "../game/save";
import { drawWelly, type Ctx } from "../game/sprites";
import { drawBackground } from "../game/scenery";
import { drawScene } from "../game/view";
import { World } from "../game/world";
import type { Screen } from "./Game";
import { Backdrop, Btn, Stage, useMenuNav } from "./ui";
import { useMemo } from "react";

export function LevelPicture({ level, col = 6 }: { level: Level; col?: number }) {
  const world = useMemo(() => new World(level), [level]);
  return (
    <Stage
      still
      className="picture"
      draw={(c: Ctx, w, h, t) => {
        const k = h / 560;
        c.scale(k, k);
        const vw = w / k;
        const x = col * 64;
        drawBackground(c, level.theme, x, 0, vw, 560, t, 1);
        c.translate(-x, 560 - world.height + 40);
        drawScene(c, world, t, x, x + vw);
      }}
    />
  );
}

export default function LevelMap({ onPlay, onBack, go }: { onPlay: (l: Level) => void; onBack: () => void; go: (s: Screen) => void }) {
  useMenuNav(true);
  const save = useSave();
  const nextUp = LEVELS.find((l) => !save.levels[l.id]) ?? LEVELS[0];
  const tile = (level: Level, n?: number) => {
    const done = save.levels[level.id];
    return (
      <button
        key={level.id}
        type="button"
        className={`level ${done ? "done" : ""}`}
        data-first={level === nextUp || undefined}
        autoFocus={level === nextUp}
        onFocus={() => sound.say(level.name)}
        onClick={() => {
          sound.unlock();
          sound.jingle([0, 4, 7], 0.06);
          onPlay(level);
        }}
      >
        <LevelPicture level={level} col={n === undefined ? 1 : 5} />
        <span className="level-name">{n ? `${n}. ` : ""}{level.name}</span>
        {done && n !== undefined && (
          <span className="badges" role="img" aria-label={`${done.wellies} of 3 golden wellies found`}>
            <Stage still draw={(c, w, h) => { for (let i = 0; i < 3; i++) drawWelly(c, w * (0.18 + i * 0.32), h * 0.95, h / 36, i < done.wellies); }} />
          </span>
        )}
        {done && done.rainbow > 0.99 && <span className="ribbon">Full rainbow!</span>}
      </button>
    );
  };
  return (
    <main className="screen map" data-menu>
      <Backdrop theme="clouds" still />
      <header className="bar">
        <Btn tone="white" back onClick={onBack}>Back</Btn>
        <h2 className="heading">Choose a level</h2>
        <Btn tone="yellow" onClick={() => go("wardrobe")}>Dress up <b className="hearts">♥ {save.hearts}</b></Btn>
      </header>
      <div className="scroll">
        <div className="levels">{LEVELS.map((l, i) => tile(l, i + 1))}</div>
        {save.custom.length > 0 && (
          <>
            <h3 className="heading small">Levels you made</h3>
            <div className="levels">{save.custom.map((l) => tile(l))}</div>
          </>
        )}
      </div>
    </main>
  );
}
