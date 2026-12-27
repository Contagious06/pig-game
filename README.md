# Pig Splash: Jump in a Muddle Puddle

A cheerful 2D platform game for children aged 5 and up, for one to four players on one screen. Nobody gets hurt, and there is no game over.

## Run it

```
npm install
npm run dev
```

Then open http://localhost:3000. For the finished version, use `npm run build` and then `npm start`.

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

| Path | What it does |
| --- | --- |
| `src/game/level.ts` | Level format, the list of pieces and the friendly checks |
| `src/game/levels.ts` | The ten official levels and Surprise me |
| `src/game/world.ts` | All the rules and movement, with no drawing or sound |
| `src/game/view.ts`, `scenery.ts`, `sprites.ts`, `animals.ts` | Drawing; all the art is code |
| `src/game/audio.ts` | Music and sounds, made in the browser |
| `src/game/input.ts` | Keyboard, mouse, touch and controllers |
| `src/components/` | Menus, the play screen and the level designer |

Progress and home-made levels are saved in the browser on that device.

## Tests

`npm test` plays every level from start to finish with a simple robot player, with one, two and four pigs.
