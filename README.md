# rungwright

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/udgraphiccs/rungwright/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/udgraphiccs/rungwright/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

RUNGWRIGHT is a word-ladder forge game: climb from a start word to a target word one rung at a time. Each rung is a real word reached by a single smithing move — change one letter (cost 1), swap two neighbouring letters (cost 2, from level 3), or stretch/trim a letter (cost 2, from level 5). Forge rungs by tapping tiles and tools with the mouse or by typing; letters already matching the target glow gold, a live preview judges every rung before you forge it, mistyped rungs offer "Did you mean" chips, and the Hint forge searches the 1,606-word wordbook for the cheapest way up. Rungs that bring letters home stoke the forge heat for bonus points, and a live meter always shows the cheapest finish from where you stand, so you can pace against par. Twelve climbs run from CAT → DOG to the final test, WORD → GAME, each scored against par with stars and a summit grade — then a seeded Daily Forge and an Endless Forge keep the anvil hot.

## Run it

```sh
python3 -m http.server 8080 --directory game
# then open http://localhost:8080
```

Hand the entry in locally with `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`, which writes `out/dossier.json`.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
