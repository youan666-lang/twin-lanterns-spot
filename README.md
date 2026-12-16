# twin-lanterns-spot

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/youan666-lang/twin-lanterns-spot/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/youan666-lang/twin-lanterns-spot/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

**Twin Lanterns — a spot-the-difference hunt in six pictures.** Two near-identical hand-painted scenes sit side by side: a night market with a cat who owns the tea stall, a lighthouse cove, an alpine bakery in first snow, a botanical glasshouse, a harbor festival, and a desert observatory under ten thousand stars. Each pair hides 7 to 12 small, fair differences — a lantern repainted, a croissant missing from the tray, a moon thinned to a crescent, one jar too many on the counter. Click either picture where they disagree and a ring lands on both; a big counter always says how many remain.

- **Find:** click either panel (or arrow keys + Enter, Tab switches panel)
- **Streaks:** back-to-back finds pay +25 more each; wrong clicks cost 5 seconds
- **Hints:** 3 lantern hints per picture glow near a hiding difference (−40 score)
- **Clock:** a shrinking bar, ticks in the last ten seconds, time bonus for finishing early
- **Pause:** P · **Restart:** R · **Mute:** M
- Canvas-drawn scenes and synthesized WebAudio chimes — no files, no network, no library

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Hand in / grade locally:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots are real renders of the game's own code in its deterministic `?shot=play|hint|start|end&seed=7` states (see `shots.json`): mid-hunt with three rings found and four still hiding, a hint glowing over the harbor festival, the title, and the final desert observatory solved.

---

<sub>Entered on [make.fun](https://make.fun/?ref=75k23xv8&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
