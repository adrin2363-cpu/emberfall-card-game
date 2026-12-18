# EMBERFALL — Duels of the Ashen Isles
[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) [![rank](https://make.fun/badge/best-card-game-20261218-0000/adrin2363-cpu/emberfall-card-game/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) [![reward](https://make.fun/badge/best-card-game-20261218-0000/adrin2363-cpu/emberfall-card-game/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**Three lanes. Four suits. One drowned isle.** EMBERFALL is an original offline card duel: lead the Tidecaller against the Ashen Warden, using wide creature plaques to read each lane at a glance and choosing where to guard, strike, or leave open. The public repository will be [adrin2363-cpu/emberfall-card-game](https://github.com/adrin2363-cpu/emberfall-card-game), for the [Make the best card game bounty](https://make.fun/bounty/best-card-game-20261218-0000).

![EMBERFALL title screen](screenshots/1-title.jpg)

## Play

Open [`game/index.html`](game/index.html) in a desktop browser, or serve the `game/` folder with a local static file server. The fixed stage scales to fit the window. Choose Squire, Knight, or Warlord before beginning.

| Action | Mouse | Keyboard |
| --- | --- | --- |
| Select a hand card | Click its parchment | `1`–`7` (key caps are printed on cards) |
| Play a creature or aim a spell | Click a glowing lane | `Q` / `W` / `E` (keys appear on lane plaques) |
| End your turn | End Turn | `Enter` or `Space` |
| Cancel a selection | Click elsewhere | `Esc` |
| Open the field guide / mute | Help / Mute | `H` / `M` |
| Restart after a duel | Play Again / Try Again | `R` |

Self-targeting spells resolve when selected. A one-time opening redraw is available before your first play.

## Rules, briefly

Both heroes start at 24 life (Squire's Warden starts at 20; Warlord's at 28). Each round refills energy—starting at 3 and increasing to a cap of 8—and draws two cards. Play creatures into one of three lanes or cast spells, then end the turn. The Warden answers before creatures clash. Opposing creatures strike simultaneously; an unopposed creature hits the enemy hero. The Ashen Bridge favours Ember, the Sunken Court favours Tide, and Thornspire favours Thorn; matching creatures gain +1 attack. Storm is wild. Reduce the Warden to zero, or finish round 10 with more life; ties favour the Warden.

Guard reduces creature damage by one (minimum one); Drain heals your hero for damage dealt to the enemy hero; Blast deals two to the opposing hero when it dies; Rally gives other allies +1 attack this round; Pierce sends excess damage past a slain blocker to the hero; Ward blocks the first damage.

![Mid-duel table with wide creature plaques and lane medallions](screenshots/2-table.jpg)

## Screens

| Victory at dawn | Defeat in ash |
| --- | --- |
| ![Victory screen](screenshots/3-win.jpg) | ![Defeat screen](screenshots/4-loss.jpg) |

## `node main.ts`

On Node 22+, this runs the deterministic assertions and 240-seed Knight balance simulation, prints the results, and always writes `output/report.txt`. If `MAKEFUN_OUTPUT_DIR` is set to a non-empty path, it also writes `report.txt` there. Otherwise it writes `/output/report.txt` only when `/output` already exists as a directory. A refused applicable write is accepted only when an existing report matches the expected bytes.

## Files

- `game/index.html` — static page shell and classic local scripts
- `game/style.css` — stage, scenes, parchment cards, wide lane plaques, and motion
- `game/logic.js` — roster, seeded rules state, spells, AI, combat, and demo states
- `game/ui.js` — inline SVG art, rendering, input, help, and sound
- `main.ts` — assertions, deterministic balance report, report writer
- `screenshots/` — title, table, win, and loss renders

The game is fully offline: all visuals are generated with CSS and inline SVG, with no external assets, libraries, CDNs, web fonts, or network requests.
