import { info as foldAndFly } from "./fold-and-fly/info";
import { info as monsterCafe } from "./monster-cafe/info";
import { info as pigSplash } from "./pig-splash/info";
import type { GameInfo } from "./types";
import { info as wormDigger } from "./worm-digger/info";

/** Every game on the root page, in the order shown. */
export const GAMES: GameInfo[] = [pigSplash, wormDigger, foldAndFly, monsterCafe];
