# Saltglass — Keeper of the Drowned Light

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/foraiag/saltglass-roguelike-deckbuilder/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/foraiag/saltglass-roguelike-deckbuilder/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

Entry for the make.fun bounty: https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600

The Hollow Tide is climbing your lighthouse to put out the lamp. **Saltglass**
is a complete roguelike deckbuilder in the browser: climb **eight branching
floors** of battles, elites, rests, shops, events and treasure, draft a deck
of flares, bells and brine after every fight, and face **The Hollow Tide** in
the lamp room.

Every enemy shows its **intent** before it acts — ⚔ damage, 🛡 block, ▲ buff,
≋ Weak, ◎ Exposed, 📄 a Soggy Page into your discard — so every turn is a
plan: block the big hit, kill the buffer first, or spend the turn setting up
a combo. **32 cards** (attacks, skills, powers), **12 relics**, tonics,
upgrades, card removal, a moth-merchant, and seeded runs: the same seed is
the same tower, for racing friends or retrying the climb that killed you.

Combos to hunt: Salt Hook (Exposed) into Anchor Drop · Oil Slick + Flare
behind a Tidewall · cheap cards feeding Glass Shards · Turn the Tide, which
blocks for whatever the largest intent threatens · The Ninth Bell, +1 Flame
every turn for the rest of the fight.

## Play

```sh
node serve.ts        # then open http://localhost:8080
```

Or serve `game/` with any static server and open `game/index.html` in a
desktop browser — no network, no build step, no assets. Add `?seed=word`
for a specific tower.

- **Click** a card to play it; attack cards then ask you to click an enemy
- **1–9** select/play hand cards · **Enter** ends the turn · **Esc** cancels
- **D** views your deck · **M** mutes · tonics live in the top bar
- Sound is synthesised live with WebAudio — card snaps, bell tolls, spray,
  shell-coins. Art is original layered SVG, drawn in code.

## Layout

- `game/` — the static browser game, one clear job per file:
  `src/config.js` (tuning), `rng.js` (seeded runs), `cards.js` (the 32-card
  pool, relics, tonics), `enemies.js` (10 storm-things and their intents),
  `mapgen.js` (the branching tower), `combat.js` (the pure turn engine),
  `run.js` (deck, rewards, shop, events), `art.js` (SVG portraits),
  `render.js` (every screen), `fx.js` (damage numbers, shake, bursts),
  `audio.js` (procedural sound), `input.js` (keyboard), `shots.js`
  (screenshot scenes), `main.js` (the state machine)
- `main.ts` — hands the entry in: copies `game/` + `screenshots/` to
  `/output` and writes `dossier.json` with the vendored make.fun library
- `screenshots/` — cover (two intents, a combo in hand, tower map at the
  side), the branching map with deck list, a 4-card draft with a relic,
  the Hollow Tide telegraphing its Breaker
- `tests/run.mjs` — `node tests/run.mjs`: a greedy bot climbs 400 seeded
  towers through the real engine (map, combat, drafts, shops, rests,
  events, boss); asserts termination, map reachability, determinism and a
  sane win-rate band

Original idea, art, names and code. No external assets or libraries.
MIT licensed.
