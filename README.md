# gobble-gambit

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/0xb3e689/gobble-gambit/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/0xb3e689/gobble-gambit/reward.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

**Gobble Gambit: Feathers & Fire** is an original offline 2.5D painterly Thanksgiving stealth-action escape game built in 20 clean ES modules, HTML5 Canvas 2D with dynamic volumetric oven firelight, and procedural Web Audio API (zero external libraries, zero network requests). Play as **Tom the Turkey** racing the **Dinner Bell** across three escalating stages — **Autumn Farmyard → Smokehouse Porch → Harvest Kitchen → Freedom Door** — outsmarting **Farmer Jeb** (4-state patrol/search/chase/cornering AI + hurled **Rope Nets**) and his sniffing sidekick **Biscuit the Barn Hound**, ducking behind 2.5D hay bales and banquet tables, building **Narrow-Escape Chains** (`PLUCKY ×1 → NIMBLE ×2 → GREASED ×4 → UNCARVABLE ×8`) over blazing 450°F roasting ovens and swinging carving knives, and making live **Your Call** route choices along the way.

## Controls

- **A / D** or **← / →**: Move left and right
- **W / Space / ↑**: Jump & hold to Flutter Glide
- **S / Shift / ↓**: Duck & Hide behind hay bales or under banquet tables (move before Biscuit sniffs you out!)
- **E / F / Left-Click**: Feather Dash (with golden afterimages & invulnerability frames)
- **1 / 2** or **Click**: Live **Your Call** route choices (`Hearth Alley` / `Vault the Stove` vs `Hayloft Detour` / `Under the Table`)
- **P / Esc**: Pause · **M**: Toggle procedural sound & music

## Run it

```sh
node serve.ts
# Then open http://127.0.0.1:8080 in Chrome (works 100% offline)

# Package dossier.json + game/ + screenshots/ into out/
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=93p1fwth&utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
