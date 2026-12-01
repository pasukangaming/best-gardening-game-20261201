# Sunpatch Garden

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/pasukangaming/best-gardening-game-20261201/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/pasukangaming/best-gardening-game-20261201/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

A cozy little gardening game that runs offline in a desktop browser from
static files — no network, no account, no build step. Plant seeds in your
garden beds, water them so they grow, harvest the ripe crops, sell your
basket in the seed shop, and grow through all four seasons of the year.

## How to play

- **Plant**: pick a seed from the seed inventory, then click an empty bed.
- **Water**: choose the watering can and click a planted bed. Watered beds
  grow overnight; dry beds stall.
- **Harvest**: choose the harvest tool and click a ripe (gold-outlined) crop.
- **Sell**: sell your harvest basket in the seed shop, then buy more seeds.
- **End the day**: press Space or the End Day button. Each day the season
  calendar advances; after 28 days the year ends with a summary screen.
- **Seasons matter**: every crop has a favourite season — it grows a day
  faster and sells for 50% more while that season lasts. Slow, valuable
  crops (like the Goldpumpkin) pay off best if you time them right.

## Crops

| Crop | Grow time | Seed | Sells for | Loves |
| --- | --- | --- | --- | --- |
| Sunberry | 2 days | 3¢ | 9¢ | Summer |
| Moonmelon | 3 days | 5¢ | 16¢ | Spring |
| Firepepper | 3 days | 8¢ | 26¢ | Summer |
| Starcarrot | 4 days | 6¢ | 20¢ | Spring |
| Goldpumpkin | 5 days | 12¢ | 45¢ | Autumn |

## Controls

- **Mouse**: click beds, tools, seeds and shop buttons.
- **1 / 2 / 3**: plant / water / harvest tools.
- **Space**: end the day.
- **S**: sell the whole harvest basket.
- **P**: pause. **M**: mute. **R**: play again after the year ends.
- **Enter**: start from the title screen.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. Or open
`game/index.html` through any static file server — the game loads only its
own files and makes no network requests. Sound is synthesized with WebAudio;
there are no audio files.

## Screenshots

Deterministic presets render the same garden every time:

- `?shot=start&seed=1` — title screen over a fresh spring garden
- `?shot=play&seed=1` — mid-game: crops at several stages, watering can in hand
- `?shot=harvest&seed=1` — harvesting ripe crops
- `?shot=end&seed=1` — the year-end summary screen

## Layout

- `game/index.html` — the page, canvas and styles
- `game/src/config.js` — crops, seasons, prices and layout numbers
- `game/src/random.js` — the seeded random-number generator
- `game/src/world.js` — garden state and rules (plant, water, harvest, shop, days)
- `game/src/render.js` — everything drawn on the canvas
- `game/src/input.js` — mouse and keyboard input
- `game/src/audio.js` — synthesized WebAudio sounds
- `game/src/shots.js` — deterministic screenshot presets
- `game/src/main.js` — bootstrap and game loop
- `main.ts` — the make.fun hand-in program (Node 22, stdlib only)
- `serve.ts` — a tiny static server for local play-testing

## License

MIT — see [LICENSE](LICENSE).
