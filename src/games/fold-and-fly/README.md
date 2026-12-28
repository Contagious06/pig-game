# Fold & Fly

A paper plane game for 1 to 4 players, for children aged 5 and up. Pick a plane, make it your own, throw it, and steer it as far as you can. The furthest flight wins.

Play it at `/fold-and-fly`. To run the site, see the [main README](../../../README.md).

## Controls

| | One keyboard, left | One keyboard, right | Controller |
| --- | --- | --- | --- |
| Move in the workshop and menus | W A S D | Arrow keys | Stick or D-pad |
| Aim, or steer in the air | W and S | Up and Down | Stick or D-pad |
| Choose, throw and puff | Space | Enter | A |
| Pause | Esc | Esc | Menu |

Somebody playing alone can use any of these. There are no touch controls for flying.

## How to play

1. **Get ready:** pick one of 12 planes, then its paper, wings, wing tips, extra, colour, pattern and trail. The bars show how it will fly. Each plane remembers its own choices.
2. **Throw:** hold the button to pull back, and let go when the ring is gold.
3. **Fly:** dive to pick up speed, then pull up to turn it into height. That is a swoop, and it is how to go far.

- **Puffs:** most planes start with three pushes of speed. A loop, or three hoops in a row, gives one more.
- **Boosts:** catch a rocket for speed, a balloon for height, a bubble to survive a bump, or two more puffs. Orange arrows shoot you forward.
- **On a roll:** five tricks in a row, each within six seconds of the last, bring a burst of wind. Swoops, loops, hoops, skimming and catching things all count.
- **Skimming:** flying just above the ground keeps speed for longer.
- **Going too slowly** makes a plane stall and drop its nose. Easy flying, in the options, helps stop that.
- **The first dive into the ground** bounces. The next one lands, unless the plane or its extra gives more bounces.

## Ways to play

- **Fly alone:** six places. Any two stars or goals in one place open the next, and together they unlock papers, extras and trails. Each place keeps the same layout, so you can race a faint copy of your best flight.
- **Play with friends:** three rounds, all flying at once. The furthest single flight wins, and whoever is behind picks the next place. Everything is unlocked in a contest, and each player keeps their own colour. Layouts are new every round.
- **Throw of the day:** one place and layout that changes every day.

Progress is kept in the browser, under `fold-and-fly` in local storage. Reading results aloud is off until it is turned on in the options.

## Changing how it flies

| To change | Look in |
| --- | --- |
| The planes: their folds and how they fly | `PLANES` in `rules/planes.ts` |
| Papers, wings, wing tips, extras and trails | `rules/craft.ts` |
| Drag, swoops, stalls and puffs | `step` in `rules/flight.ts` |
| Places, what is in them, and star distances | `rules/course.ts` |
| Goals | `rules/goals.ts` |

Then run `npm test -- src/games/fold-and-fly`. Robots fly every plane in every place, and the tests fail if one plane or part is far better than the rest, if swooping stops paying off, or if a distance goal is out of reach.

A place's `layout` number sets what people get when they fly alone. Changing it, or the pieces in that place, moves everything there. Change the number whenever the pieces change, so that old ghosts are left out.

A plane is a list of folds on a sheet of A4, in millimetres. `rules/origami.ts` works out the folded shape, and `view/plane.ts` opens it into 3D, so a new entry in `PLANES` draws itself.

## Where things are

Paths are inside `src/games/fold-and-fly/`.

| Path | What it does |
| --- | --- |
| `rules/` | Planes, parts, throwing, flying, places and goals, with no drawing or sound |
| `rules/pilot.ts` | The robot that flies behind the menus and in the tests |
| `session.ts` | Who is playing, rounds, results and what gets saved |
| `view/` | Cut-paper art: scenery, planes, the workshop and the words on screen |
| `sound.ts` | Music, sounds and reading aloud |
| `controls.ts` | Keyboard and controllers |
| `save.ts` | What is remembered between visits |
| `Game.tsx` | The page and its menus |
| `tests/` | The rules, and whole games played by robots |
