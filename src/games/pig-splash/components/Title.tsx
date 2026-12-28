"use client";
import { drawDuck, drawPig, drawPuddle, PIGS, STILL } from "../game/sprites";
import { useSave } from "../game/save";
import type { Screen } from "./Game";
import { Backdrop, Btn, useMenuNav } from "./ui";

export default function Title({ go }: { go: (s: Screen) => void }) {
  useMenuNav(true);
  const { looks } = useSave();
  return (
    <main className="screen title" data-menu>
      <Backdrop theme="farm" confetti>
        {(c, w, _h, t) => {
          const ground = 720 - 14 * 64 + 40 + 12 * 64;
          PIGS.forEach((pig, i) => {
            const side = i < 2 ? -1 : 1;
            const x = w / 2 + side * (Math.min(w * 0.42, 500) - (i % 2) * 135);
            const beat = (t * 0.75 + i * 0.27) % 1;
            const up = beat < 0.62 ? Math.sin((beat / 0.62) * Math.PI) : 0;
            drawPuddle(c, i % 2 ? "r" : "m", x - 66, x + 66, ground, t, beat > 0.62 ? 1 - (beat - 0.62) * 2.6 : 0, false);
            if (beat > 0.6 && beat < 0.86) {
              const k = (beat - 0.6) / 0.26;
              for (let j = 0; j < 12; j++) {
                const a = Math.PI * (0.08 + (j / 11) * 0.84);
                c.globalAlpha = 1 - k;
                c.fillStyle = i % 2 ? ["#ff5d73", "#ffd93b", "#4db5ff"][j % 3] : ["#9a6a42", "#c39468"][j % 2];
                c.beginPath();
                c.arc(x + Math.cos(a) * 96 * k, ground - Math.sin(a) * 110 * k + k * k * 44, 8 - k * 4, 0, 7);
                c.fill();
              }
              c.globalAlpha = 1;
            }
            drawPig(c, x, ground - up * 118, pig, looks[pig.id], { ...STILL, t: t + i, grounded: up < 0.02, vy: beat < 0.31 ? -400 : 400, squash: beat > 0.62 && beat < 0.76 ? 0.25 : 0, facing: side < 0 ? 1 : -1 }, 1.65);
          });
          const walk = ((t * 60) % (w + 300)) - 150;
          for (let i = 0; i < 4; i++) drawDuck(c, walk - i * 52 - (i ? 28 : 0), 712, t + i * 0.2, i === 0);
        }}
      </Backdrop>
      <h1 className="logo">
        <span className="logo-top">{[..."Pig Splash"].map((ch, i) => <i key={i} style={{ animationDelay: `${i * 0.09}s` }}>{ch === " " ? "\u00a0" : ch}</i>)}</span>
        <span className="logo-sub">Jump in a Muddle Puddle!</span>
      </h1>
      <nav className="stack">
        <Btn big first onClick={() => go("lobby")} say="Let's play!">Play</Btn>
        <div className="row">
          <Btn tone="blue" onClick={() => go("designer")} say="Make a level">Make a level</Btn>
          <Btn tone="yellow" onClick={() => go("wardrobe")} say="Dress up">Dress up</Btn>
          <Btn tone="white" onClick={() => go("settings")}>Settings</Btn>
          <Btn tone="white" onClick={() => window.location.assign("/")}>All games</Btn>
        </div>
      </nav>
    </main>
  );
}
