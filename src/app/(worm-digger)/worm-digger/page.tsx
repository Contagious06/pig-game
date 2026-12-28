"use client";
import dynamic from "next/dynamic";

// It draws to a canvas and reads saved settings, so it only runs in the browser.
const Game = dynamic(() => import("@/games/worm-digger/Game"), { ssr: false, loading: () => <div className="loading" /> });

export default function Page() {
  return <Game />;
}
