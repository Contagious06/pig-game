# Worm Digger

A pixel-art puzzle platformer for 1 to 4 players, for children aged 6 and up. A storm has scattered the baby worms. Reach the baby in each room to save it: there are three burrows, each with 10 levels of 3 rooms, and everyone you save comes home.

Play it at `/worm-digger`. To run the site, see the [main README](../../../README.md).

## Controls

| | One keyboard, left | One keyboard, right | Controller | Touch |
| --- | --- | --- | --- | --- |
| Move, dig and climb | W A S D | Arrow keys | Stick or D-pad | Round pad |
| Jump, or hold to fly | Space | Right Shift | A | Jump |
| Use a tool, or pick up and throw | E | Enter | X | Use |
| Start the room again | R | R | View | Round arrow |
| World map | M | M | In the pause menu | Map button |
| Pause | Esc | Esc | Menu | Pause button |

- **Joining:** press any key, or A on a controller, at any time. One person has the whole keyboard until somebody presses 2 to share it.
- **Leaving:** use the pause menu.
- **Tunnels:** stand in front of one and press the use button to go in. Finishing a level opens the next.
- **More burrows:** finishing level 10 opens the second, and finishing level 20 opens the third. Star doors join them.
- **World map:** go straight to any open level or burrow. The pause menu also has buttons for one world back and one forward.
- **Pumpkins:** hold up to throw one high, or down to set it down.

## Good to know

- Nobody can lose. A ladybird carries worms out of the water, and jumping up to ring a bell brings a lost boulder back.
- Dirt does not grow back, so a room can be started again at any time.
- Every room can be finished alone.
- If nothing changes for about 18 seconds, a firefly shows what to try next.
- Each room hides one gem. Every 3 gems win a hat, up to 10 hats. After that there are 5 more, one for every 6 gems, which hang in the second burrow, and then 3 more, one for every 10 gems, in the third. Each hat changes what a worm can do, such as jumping higher or skipping across water. Touch the hook to wear it, and touch it again to put it back.
- Once a level is finished, the pause menu can go straight to any of its rooms.
- Reading the goals aloud is off until it is turned on in the pause menu, where the voice can be chosen.
- Progress is kept in the browser, under `worm-digger` in local storage.

## The second burrow

Each level brings something new, a little harder than before:

| Level | New here |
| --- | --- |
| 11 Toy Factory | Moving belts, which a lever can turn around |
| 12 Cookie Canyon | Cookies that crumble underfoot and grow back |
| 13 Honey Hollow | Honey walls to climb |
| 14 Kite Hill | Wind that carries a jump, or blocks the way |
| 15 Flip-Flop Town | Bells that swap pink and blue blocks |
| 16 Geyser Gulch | Geysers that come and go |
| 17 Pumpkin Patch | Pumpkins to carry, throw and stand on |
| 18 Seesaw Circus | Scales: one pan sinks and the other rises |
| 19 Mirror Lake | A mirror worm that copies the first player backwards |
| 20 Rainbow Castle | A mix of them all, and a stuck dragon |

## The third burrow

In The Deep, digging is the puzzle:

| Level | New here |
| --- | --- |
| 21 Rumble Rocks | Boulders buried in dirt, which fall where you dig |
| 22 Singing Dunes | Sand that pours into holes, fills water and lifts worms |
| 23 Bean Springs | Water that follows your tunnels to beans and a water wheel |
| 24 Boom Canyon | Boom berries that break cracked rock |
| 25 Mossy Maze | Moss that grows back |
| 26 Digger Mole | A mole who falls down your holes, chews clay and sits on buttons |
| 27 Sunbeam Caves | Tunnels for light, and mirrors that turn it |
| 28 Feather Rocks | Rocks that fall up, and can be ridden |
| 29 Treasure Hunt | Buried keys to find by nose |
| 30 The Big Dig | A mix of them all, and a stuck badger |

## Adding or changing a room

Rooms are text maps in `rules/levels.ts` (levels 1 to 10, and the burrows), `rules/den-levels.ts` (11 to 20) and `rules/deep-levels.ts` (21 to 30), 40 letters wide and 22 tall. The letters are explained in `rules/room.ts`, along with moving parts such as cannons, bubble jets, timed levers and tunes. Add the way through to `WAYS` in `tests/levels.test.ts`, and a robot checks that the room can be finished. If the gem is out in the open, add the way to it to `GEMS`. If a worm could drop past a key or lever, give it a way back and add that to `BACK`.

Hats and what they do are listed in `rules/hats.ts`.

The constants at the top of `rules/world.ts` set speeds, jump strength and gravity.

## Where things are

Paths are inside `src/games/worm-digger/`.

| Path | What it does |
| --- | --- |
| `rules/` | Rooms, hats, and everything that moves in them, with no drawing or sound |
| `session.ts` | Who is playing, moving between the burrow and rooms, saving and hints |
| `view/` | Pixel art: scenery, ground, worms, puzzle pieces and effects |
| `sound.ts` | Music, sounds and reading aloud |
| `controls.ts` | Keyboard, controllers and touch |
| `save.ts` | What is remembered between visits |
| `Game.tsx` | The page: picture, goals, hints, counters and menus |
| `tests/` | The rules, and a robot that finishes every room |
