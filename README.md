# Games

A collection of browser games. The root page lists them all, with filters for type and number of players. Each game has its own address and is independent of the others.

| Game | Address | More about it |
| --- | --- | --- |
| Pig Splash | `/pig-splash` | [README](src/games/pig-splash/README.md) |
| Worm Digger | `/worm-digger` | [README](src/games/worm-digger/README.md) |
| Fold & Fly | `/fold-and-fly` | [README](src/games/fold-and-fly/README.md) |
| Monster Café | `/monster-cafe` | [README](src/games/monster-cafe/README.md) |

## Run it

```
npm install
npm run dev
```

Then open http://localhost:3000. For the finished version, use `npm run build` and then `npm start`.

`npm test` runs every game's tests, and checks that each game is listed and shares no code with another.

## Where things are

| Path | What it does |
| --- | --- |
| `src/app/(hub)/` | The root page: game list and filters |
| `src/app/(<game>)/` | A game's route: its own root layout, icon and page |
| `src/games/<game>/` | Everything else in a game: code, styles, cover picture and tests |
| `src/games/index.ts` | The list of games |
| `src/games/types.ts` | What each game tells the root page, and the types to filter by |

Every route group has its own root layout, so moving between games is a full page load. Styles, sound and memory never carry over. There is deliberately no `src/app/layout.tsx`.

## Add a game

For a game called `my-game`:

1. Put its code in `src/games/my-game/`, with a 16:10 cover picture and an `info.ts` like Pig Splash's.
2. Add `src/app/(my-game)/layout.tsx`, containing `<html>` and `<body>` and importing the game's styles.
3. Add `src/app/(my-game)/my-game/page.tsx`, which shows the game.
4. Add its `info` to `src/games/index.ts`.

All games share one browser storage area, so save under a key named after the game, such as `my-game`.
