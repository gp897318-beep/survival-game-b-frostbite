# ❄️ FROSTBITE RIDGE

[![Node](https://img.shields.io/badge/node-%3E%3D22.18-brightgreen)](https://nodejs.org)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Playable](https://img.shields.io/badge/playable-in--browser-blue)](https://github.com/gp897318-beep/survival-game-b-frostbite)

A 2D alpine winter survival game, built for the make.fun **best survival game** bounty. No build step, no network requests — just static files under `game/`.

## The game

**Ilya the trail guide** is snowed in on **Frostbite Ridge**. Survive **7 days**, then light the **SIGNAL FIRE** on the summit cairn and get rescued.

- **Gather** firewood (pines), stone (rocks), fibre (bushes), snow (Frozen Lake), hares (snares at dawn)
- **Craft** hatchet → hare snare → cabin walls → stone hearth → pine torch → SIGNAL FIRE
- **Survive** three meters — health, hunger, **warmth** — while **blizzards** roll in on a timer, cut visibility and drain your warmth
- **Threats**: the white-wolf pack led by the alpha **Ghostfang** (STALKING / CLOSING IN / LUNGING, with distance in the enemy-intel panel), and the blizzard itself
- **Win**: survive 7 days and light the signal fire — rescue, score breakdown, grade, next-run perk
- **Lose**: health, hunger or warmth hits 0, or the wolves bring you down

## Play

```sh
node serve.ts
# open http://localhost:8080
```

WASD / arrows move · **E** chop / gather · **F** build at cabin / hearth / cairn · **C** crafting panel · **1–6** craft · **Space** swing hatchet · **R** eat hare · **P** pause · **M** mute. Sound is synthesised WebAudio — no audio files.

## Screenshots

Staged deterministically with `?shot=<name>&seed=1` — each resets the world and runs the real rules forward, so every frame is real play:

| shot | frame |
| --- | --- |
| `cover` | golden-hour day, cabin + hearth, Ghostfang stalking, blizzard timer |
| `night` | night blizzard, hearth glow, wolves closing in |
| `craft` | crafting panel open, cabin progress, full inventory |
| `win` | win screen — RESCUED, score breakdown, grade |

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` + `screenshots/` to the output dir and writes `dossier.json` with the vendored make.fun library.

## License

MIT — see [LICENSE](LICENSE).
