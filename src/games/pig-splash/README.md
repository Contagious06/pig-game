# Pig Splash: Jump in a Muddle Puddle

A cheerful 2D platform game for children aged 5 and up, for one to four players on one screen. Nobody gets hurt, and there is no game over.

Play it at `/pig-splash`. To run the site, see the [main README](../../../README.md).

## Controls

| | Keyboard, left | Keyboard, right | Xbox controller | Mouse |
| --- | --- | --- | --- | --- |
| Move | A / D | ← / → | Stick, D-pad or triggers | Hold left button; the pig follows |
| Jump, hold to float | W or Space | ↑ | A or B | Right button, or point above the pig |
| Get in or out | S or E | ↓ or Enter | X | Middle button |
| Spin, oink, honk | Q | / | Y | |
| Pause | Esc or P | Esc or P | Menu | Pause button |

In Mermaid Sea, hold jump to swim up and let go to sink gently.

To join during a level, press A on a spare controller, or Enter for the other half of the keyboard. A player on their own can use either half.

## Where things are

Paths are inside `src/games/pig-splash/`.

| Path | What it does |
| --- | --- |
| `game/level.ts` | Level format, the list of pieces and the friendly checks |
| `game/levels.ts` | The ten official levels and Surprise me |
| `game/world.ts` | All the rules and movement, with no drawing or sound |
| `game/view.ts`, `scenery.ts`, `sprites.ts`, `animals.ts` | Drawing; all the art is code |
| `game/audio.ts` | Music and sounds, made in the browser |
| `game/input.ts` | Keyboard, mouse, touch and controllers |
| `components/` | Menus, the play screen and the level designer |

Progress and home-made levels are saved in the browser on that device.

## Tests

`npm test` plays every level from start to finish with a simple robot player, with one, two and four pigs.
