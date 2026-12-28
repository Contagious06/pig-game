"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { GAMES } from "@/games";
import { GAME_TYPES } from "@/games/types";
import { NO_FILTER, filterGames, readFilter, writeFilter, type Filter } from "./filter";

// Only offer choices that lead somewhere.
const TYPES = GAME_TYPES.filter((t) => GAMES.some((g) => g.types.includes(t)));
const MOST = Math.max(...GAMES.map((g) => g.players.max));

export default function GamePicker() {
  const [filter, setFilter] = useState<Filter>(NO_FILTER);
  useEffect(() => setFilter(readFilter(window.location.search)), []);

  const change = (part: Partial<Filter>) => {
    const next = { ...filter, ...part };
    setFilter(next);
    window.history.replaceState(null, "", window.location.pathname + writeFilter(next));
  };
  const shown = filterGames(GAMES, filter);

  return (
    <>
      <div className="filters">
        <div className="types" role="group" aria-label="Type of game">
          {(["", ...TYPES] as const).map((t) => (
            <button key={t} type="button" aria-pressed={filter.type === t} onClick={() => change({ type: t })}>{t || "All"}</button>
          ))}
        </div>
        <select aria-label="Number of players" value={filter.players} onChange={(e) => change({ players: Number(e.target.value) })}>
          <option value={0}>Any players</option>
          {Array.from({ length: MOST }, (_, i) => <option key={i} value={i + 1}>{i ? `${i + 1} players` : "1 player"}</option>)}
        </select>
        <input type="search" aria-label="Search games" placeholder="Search games" value={filter.text} onChange={(e) => change({ text: e.target.value })} />
      </div>
      <ul className="games">
        {shown.map((g) => (
          <li key={g.slug}>
            <Link href={`/${g.slug}`} className="game">
              <Image src={g.cover} alt="" sizes="(max-width: 700px) 100vw, 420px" loading="eager" />
              <h2>{g.title}</h2>
              <p>{g.about}</p>
              <p className="facts">
                {g.types.join(", ")} · {g.players.min === g.players.max ? g.players.max : `${g.players.min}–${g.players.max}`} {g.players.max === 1 ? "player" : "players"} · Ages {g.age}+
              </p>
            </Link>
          </li>
        ))}
      </ul>
      <div role="status">
        {shown.length === 0 && (
          <div className="none">
            <p>No games match.</p>
            <button type="button" onClick={() => change(NO_FILTER)}>Show all games</button>
          </div>
        )}
      </div>
    </>
  );
}
