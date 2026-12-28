"use client";
import dynamic from "next/dynamic";

// It draws to a canvas and reads saved settings, so it only runs in the browser.
const Game = dynamic(() => import("@/games/fold-and-fly/Game"), { ssr: false });

export default function Page() {
  return <Game />;
}
