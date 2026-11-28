# gobble-gambit

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/0xb3e689/gobble-gambit/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/0xb3e689/gobble-gambit/reward.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

**Gobble Gambit — The Great Thanksgiving Escape** is an original offline 2D storybook stealth-action escape game built in pure ES modules, HTML5 Canvas 2D, and procedural Web Audio API (zero external libraries, zero network requests). Play as a plucky turkey sprinting across three escalating stages — **Autumn Farmyard → Smokehouse Porch → Harvest Kitchen** — outsmarting Farmer Jeb's patrol/suspicion/chase/cornering AI, ducking behind hay bales and banquet tables, fluttering over blazing 450°F roasting ovens, dodging swinging and thrown carving knives, and choosing mid-run risk/reward shortcuts on the dash to the Freedom Door.

## Controls

- **A / D** or **← / →**: Move left and right
- **W / Space / ↑**: Jump & hold to Flutter Glide
- **S / Shift / ↓**: Duck & Hide behind hay bales or under kitchen tables
- **E / F / Left-Click**: Feather Dash
- **1 / 2** or **Click**: Mid-run route decision (`2× Score Shortcut` vs `Safe Cover +1 Heart`)
- **M**: Toggle procedural sound & music

## Run it

```sh
node serve.ts
# Then open http://127.0.0.1:8080 in Chrome (works 100% offline)

# Package dossier.json + game/ + screenshots/ into out/
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=93p1fwth&utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
