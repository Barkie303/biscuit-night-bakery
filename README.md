# biscuit-night-bakery

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Barkie303/biscuit-night-bakery/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Barkie303/biscuit-night-bakery/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

## BISCUIT: The Baker Cat of Bramble Village

A point-and-click adventure about one small cat, three festival orders, and a pigeon who caused all of it.

The Postman Pigeon delivered the Dawn Festival orders to the wrong animals. Again. Now Biscuit — baker cat of Bramble Village — has one hour before dawn to:

- bake a **honey tea cake** for Professor Hoot, who grades poems better fed;
- get the **festival bell** polished and ringing for Mayor Pip & Squeak (two mayors, one coat);
- bake a **glowberry tart** for Madame Mole, who reads by tart-light.

Trade a shiny bottle cap for a smudge stick, calm the bees, dig up a worm for a frog, catch fireflies in a jam jar, and combine ingredients in your pockets — flour with honey, tea, glowberries, and three hidden sun petals. Find all three petals and bake the legendary **Golden Croissant** for the golden ending; or ring the bell for a cozy dawn.

### Features

- 8 hand-painted canvas scenes: Bakery, Market Square, Mill, Pond, Old Oak, Root Cave, Bell Tower, Festival Green — the sky itself brightens with every completed order.
- Multi-step puzzle chains with item combinations, trades, and a very patient cat. No dead ends: every puzzle is solvable with what the village gives you.
- A cast of nine: a dramatic pigeon, a goat who lost his spectacles, a hedgehog who collects shiny things, a frog of principles, a sleepy owl professor, a mole librarian, two mayors in one coat, and the bees.
- Order journal, three-tier hints, autosave with Continue, contextual verbs, keyboard support (J / H / M / Tab / Enter), optional WebAudio sound with mute.
- Two endings, end-of-night stats (time, hints, clicks), and a croissant that glows.

### Play

Open `game/index.html` in a desktop browser — it runs offline, no build step. Or serve it locally:

```sh
node serve.ts   # then open http://localhost:8080
```

### Build the entry dossier

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

This copies `game/` and `screenshots/` into `out/` and writes `dossier.json`.

### Layout

- `game/` — the game: `index.html` plus `src/` (`config.js`, `art.js`, `world.js`, `main.js`, `audio.js`). Plain canvas + WebAudio, standard library only, no assets to download.
- `main.ts` — the entry program that hands the game in (Node 22).
- `screenshots/` — cover, bakery, pond, and the golden ending.
- `vendor/makefun-game.ts` — the vendored make.fun dossier library from the kit.
