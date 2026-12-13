# Ripplecall Angler: answer each school's 3-note ripple call to hook its rarest fish — 30 species, 6 waters, 5 lures, 12 upgrades, 20 feats, day log & shop

[![make.fun competition](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/c/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/agetity/ripplecall-angler/rank.svg)](https://make.fun/c/best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/agetity/ripplecall-angler/reward.svg)](https://make.fun/c/best-fishing-game-20261213-1200)

A fishing game for the
[make.fun best fishing game competition](https://make.fun/c/best-fishing-game-20261213-1200).

**The one rule:** every school of fish sings a **3-note ripple call** — the
call of its rarest member, shown as note icons on the water. Answer the same
three notes with your lure (keys **1-2-3** or the note buttons) and that
rarest fish comes to your hook. One wrong note and the school scatters.
Cast without calling and you take your chances with the whole school.

Then the fight: strike when the bobber plunges, hold to reel, and keep the
line tension in the green zone to tire the fish — red snaps the line, slack
lets it run, and every fish telegraphs its surge before it lunges. Every
catch is counted, weighed and valued in the day log; beat the market's day
target in 12 casts, spend the coins in the shop, and work through
**30 species, 6 waters, 5 lures, 12 upgrades and 20 feats**.

## Play

Open `game/index.html` in a desktop browser (or serve `game/` with any
static file server, e.g. `node serve.ts`). No build step, no network,
no dependencies.

- **1 / 2 / 3** or click — answer the ripple call (Low / Mid / High)
- **Hold & release Space** — cast with power · **Space / click** — strike
- **Hold Space / mouse** — reel; keep tension in the green, ease off on surges
- **S** — catch log & shop · **W** — waters, lures & feats · **H** — help
- **M** — mute · **R** — restart

## Layout

- `game/index.html` + `game/styles.css` — the 1280×720 stage, HUD, day log strip, panels
- `game/js/species-catalog.js` — the 30 named species: rarity, value, weight, colours, ripple calls
- `game/js/waters-and-lures.js` — the 6 waters and 5 lures, unlocks and effects
- `game/js/ripple-call-engine.js` — DOM-free core: schools, the 3-note call, casting, the bite
- `game/js/reel-tension.js` — the fight: tension zones, stamina, surges, snap/escape
- `game/js/catch-log.js` — counting the catch, the day ledger, day cycle and targets
- `game/js/shop-upgrades.js` — the 12 shop upgrades and derived gear stats
- `game/js/feats.js` — the 20 feats and their coin rewards
- `game/js/renderer.js` — canvas water scene plus every DOM panel (log, shop, waters, ledger)
- `game/js/audio.js` — WebAudio synth: call notes, splashes, reel clicks, catch jingle
- `game/js/main.js` — frame loop, input, panel routing, seeded screenshot states
- `main.ts` — hand-in program: copies `game/` + `screenshots/` to the output
  directory and writes `dossier.json` via `vendor/makefun-game.ts`
- `screenshots/` — real renders of the game in a browser (`shots.json` lists the states)

## License

MIT — see `LICENSE`.
