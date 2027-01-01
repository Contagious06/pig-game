"use client";
import dynamic from "next/dynamic";

// It reads saved settings and makes sound, so it only runs in the browser.
const Game = dynamic(() => import("@/games/monster-cafe/Game"), { ssr: false, loading: () => <div className="loading" /> });

export default function Page() {
  return <Game />;
}
