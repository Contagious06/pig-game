# Worm Digger

A pixel-art puzzle platformer for 1 to 4 players, for children aged 6 and up. A storm has scattered the baby worms. Reach the baby in each room to save it: there are 10 levels of 3 rooms, and everyone you save comes home to the burrow.

Play it at `/worm-digger`. To run the site, see the [main README](../../../README.md).

## Controls

| | One keyboard, left | One keyboard, right | Controller | Touch |
| --- | --- | --- | --- | --- |
| Move, dig and climb | W A S D | Arrow keys | Stick or D-pad | Round pad |
| Jump, or hold to fly | Space | Right Shift | A | Jump |
| Use a tool | E | Enter | X | Use |
| Grow a leaf | Q | / | Y | Leaf |
| Pause | Esc | Esc | Menu | Pause button |

- **Joining:** press any key, or A on a controller, at any time. One person has the whole keyboard until somebody presses 2 to share it.
- **Leaving:** use the pause menu.
- **Tunnels:** stand in front of one and press the use button to go in. Finishing a level opens the next.

## Good to know

- Nobody can lose. A ladybird carries worms out of the water, and jumping up to ring a bell brings a lost boulder back.
- Every room can be finished alone.
- If nothing changes for about 18 seconds, a firefly shows what to try next.
- Worms start each room with no leaves. A sprout gives three. Touching it again takes back the leaves already grown and gives three new ones.
- Each room hides one gem. Every 3 gems win a hat, which hangs in the burrow. Each hat changes what a worm can do, such as jumping higher or skipping across water. Touch the hook to wear it, and touch it again to put it back.
- Once a level is finished, the pause menu can go straight to any of its rooms.
- Reading the goals aloud is off until it is turned on in the pause menu, where the voice can be chosen.
- Progress is kept in the browser, under `worm-digger` in local storage.

## Adding or changing a room

Rooms are text maps in `rules/levels.ts`, 40 letters wide and 22 tall. The letters are explained in `rules/room.ts`, along with moving parts such as cannons, bubble jets, timed levers and tunes. Add the way through to `WAYS` in `tests/levels.test.ts`, and a robot checks that the room can be finished. If the gem is out in the open, add the way to it to `GEMS`.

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
