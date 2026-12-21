# The Clockmaker's Vault

[![make.fun bounty](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/redpanda95730/clockmakers-vault/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/redpanda95730/clockmakers-vault/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)

An original point-and-click escape room for make.fun's "best escape room
game" bounty. No build step, no external assets, no network access — it runs
fully offline in any modern desktop browser. Every surface is painted in
code on a canvas; every sound is synthesized with WebAudio.

You wake in clockmaker A. Wren's study at 7:24 — the minute the house
stopped. Three single-frame rooms (study, library, vault antechamber) and
three locks stand between you and the vault:

1. **The keypad drawer** — its four-digit code is hidden in plain sight on
   the stopped wall clock.
2. **The celestial books** — a poem pinned by the shelves gives the order
   (Moon, Comet, Star, Sun) that opens a secret compartment; the crank
   inside winds a music box that surrenders the brass key.
3. **The vault itself** — three brass dials set to the numbers scratched
   into the study plaster (revealed when you restore the house's power),
   plus the brass key turned in its keyhole.

Along the way: a fuse hidden in a vent, an electric door lock, a telescope
aimed at a tower clock, an orrery, three collectible golden gears, a
journal that records every clue, contextual hints that always point at the
next unsolved link, a timer, and a letter waiting inside the vault.

## Controls

- Mouse: click anything that glows; hover shows what it is
- H hint · J journal · M mute · Esc close a panel
- Keypad accepts typed digits too

## Layout

- `game/index.html` — page shell; loads the classic scripts in `game/src/`
  (audio, art, rooms, main), each with one job.
- `main.ts` — entry hand-in: copies `game/` and `screenshots/` to `/output`
  (or `$MAKEFUN_OUTPUT_DIR`) and writes `dossier.json` via the vendored
  make.fun library in `vendor/makefun-game.ts` (kit copy, unchanged).
- `screenshots/` — four real renders of the game (cover first);
  `shots.json` lists the `?shot=` staging each was taken with.
- `serve.ts` — tiny local static server: `node serve.ts`, then open
  http://localhost:8080.

## Run locally

```sh
node serve.ts                       # play at http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # build the dossier
```
