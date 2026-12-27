"use client";
import dynamic from "next/dynamic";

// The game draws to a canvas and reads saved progress, so it only runs in the browser.
const Game = dynamic(() => import("../components/Game"), { ssr: false, loading: () => <div className="loading" /> });

export default function Page() {
  return <Game />;
}
