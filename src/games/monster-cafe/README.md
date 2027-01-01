# Monster Café

A spelling and reading game for children of about 4 to 7. Monsters order silly things, and the child spells the word to cook it. Whatever they spell comes out of the pot: ask for a ham, spell "hat", and the monster wears a hat.

Play it at `/monster-cafe`. To run the site, see the [main README](../../../README.md).

## How to play

Tap or drag letters into the pot, or type them, then press Cook (or Enter). Tap a letter in the pot to take it out. There are no lives or timers. Letters that were right stay in the pot, and after two misses, or a long pause, the next letter glows.

Each visit has five monsters:

| Order | What the child does |
| --- | --- |
| One letter missing | Fill the gap |
| Picture | Spell the whole word |
| Swap | Turn one word into another by changing one letter |
| Sign | Read a word and find the right thing |
| Feast | Spell three words for a very hungry monster |

Finishing a visit opens the next menu and gives a present for the café. The **silly kitchen** lets a child cook any word, with every letter they have unlocked. The **cookbook** collects everything cooked. With **2 chefs**, players take turns, one monster each.

## Voice and letter sounds

The voice is on from the start, because hearing words is the point. The button on the first screen turns it off.

Browser voices cannot say letter sounds properly. Until a grown-up records a sound on the Grown-ups page, tapping a letter says a word with that sound in it. Recordings are kept in the browser (IndexedDB), and never sent anywhere. The microphone needs `localhost` or an `https` address.

## Changing the words

Everything is in `rules/words.ts`:

- `PLAN` lists each menu: its name, new sounds, and dishes with what each does to a monster.
- `REAL` lists words that are real but cannot be cooked. `RUDE` lists words that only ever make goo and are not read out.
- `SOUND_HELP` gives each sound its example word and recording tip.

A new dish needs a picture of the same name in `view/pictures.tsx`. Then run `npm test -- src/games/monster-cafe`. The tests fail if a picture is missing, or a word uses a sound that has not been met yet.

Sounds that go wrong are remembered and come up more often until they go right. See `learn` and `pick` in `rules/shift.ts`.

## Where things are

Paths are inside `src/games/monster-cafe/`.

| Path | What it does |
| --- | --- |
| `rules/` | Words, orders and the pot, with no drawing or sound |
| `Kitchen.tsx` | The café at work: orders, cooking and what happens next |
| `Game.tsx` | The first screen, party, cookbook and Grown-ups page |
| `view/` | Monsters, pictures and café decorations |
| `sound.ts`, `recordings.ts` | Music, noises, speech and recorded letter sounds |
| `save.ts` | What is remembered between visits, under `monster-cafe` in local storage |
| `tests/` | The rules, and that every visit can be finished |
