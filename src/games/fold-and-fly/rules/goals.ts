import { PLACES } from "./course";
import type { Tally } from "./flight";
import { PLANES } from "./planes";

export interface Goal {
  id: string;
  text: string;
  met: (t: Tally, distance: number, plane: number) => boolean;
}
const far = (n: number): Goal => ({ id: `far${n}`, text: `Fly ${n} metres`, met: (_, d) => d >= n });
const loops = (n: number): Goal => ({ id: `loop${n}`, text: n === 1 ? "Do a loop" : `Do ${n} loops in one flight`, met: (t) => t.loops >= n });
const skim = (n: number): Goal => ({ id: `skim${n}`, text: `Skim for ${n} metres`, met: (t) => t.skim >= n });
const hoops = (n: number): Goal => ({ id: `hoop${n}`, text: `Fly through ${n} tape hoops`, met: (t) => t.hoops >= n });
const swoops = (n: number): Goal => ({ id: `swoop${n}`, text: `Swoop ${n} times in one flight`, met: (t) => t.swoops >= n });
const using = (plane: number, n: number): Goal => ({ id: `use${plane}`, text: `Fly ${n} metres with ${/^[AEIOU]/.test(PLANES[plane].name) ? "an" : "a"} ${PLANES[plane].name}`, met: (_, d, p) => p === plane && d >= n });
const calm = (n: number): Goal => ({ id: `calm${n}`, text: `Fly ${n} metres without puffing`, met: (t, d) => d >= n && !t.puffs });
const clean = (n: number): Goal => ({ id: `clean${n}`, text: `Fly ${n} metres without a bump`, met: (t, d) => d >= n && !t.bumps });
const birds = (n: number): Goal => ({ id: `bird${n}`, text: n === 1 ? "Get a tow from a bird" : `Get ${n} tows from birds`, met: (t) => t.birds >= n });
const lanterns = (n: number): Goal => ({ id: `lamp${n}`, text: `Light ${n} lanterns`, met: (t) => t.lanterns >= n });
const high = (n: number): Goal => ({ id: `high${n}`, text: `Climb ${n} metres high`, met: (t) => t.high >= n });
const long = (n: number): Goal => ({ id: `long${n}`, text: `Stay up for ${n} seconds`, met: (t) => t.time >= n });

const gifts = (n: number): Goal => ({ id: `gift${n}`, text: n === 1 ? "Catch a present" : `Catch ${n} presents in one flight`, met: (t) => t.gifts >= n });
const rolls = (n: number): Goal => ({ id: `roll${n}`, text: n === 1 ? "Do 5 tricks in a row" : `Do 5 tricks in a row, ${n} times`, met: (t) => t.rolls >= n });

/** Each place works through its own list, three at a time. */
export const GOALS: Record<string, Goal[]> = {
  hallway: [swoops(2), gifts(1), hoops(3), loops(1), skim(20), using(1, 150), far(200), rolls(1), clean(150), using(4, 200), loops(3), far(450)],
  backyard: [birds(1), swoops(3), gifts(2), skim(25), using(6, 200), high(12), birds(3), rolls(2), calm(150), using(3, 250), clean(250), far(450)],
  rooftops: [swoops(4), skim(40), loops(1), using(8, 200), hoops(6), far(250), rolls(2), calm(180), using(2, 300), loops(4), skim(90), far(450)],
  harbour: [swoops(3), gifts(2), loops(2), using(9, 200), skim(40), far(220), clean(180), hoops(9), using(5, 200), long(50), rolls(3), far(400)],
  market: [lanterns(3), swoops(4), loops(1), using(10, 200), lanterns(8), high(13), gifts(4), skim(60), using(11, 250), loops(4), clean(300), far(500)],
  moon: [loops(2), high(13), swoops(3), far(250), hoops(6), using(0, 250), loops(6), long(60), using(7, 300), rolls(4), clean(350), far(650)],
};
export const goalsNow = (place: string, done: string[]) => GOALS[place].filter((g) => !done.includes(`${place}:${g.id}`)).slice(0, 3);
export const starsFor = (place: number, distance: number) => PLACES[place].stars.filter((s) => distance >= s).length;

