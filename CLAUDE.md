# Swing the Rock

Daily NBA passing puzzle. Start with the ball in a well-known modern player's hands, use four passes (link tiles) once each to move it through five players, then watch how many of four playoff rounds the lineup wins. In the code and data, "link" and "help" are the internal names for what the page calls a pass and a timeout.

## Run it
- `npm start` builds and serves http://localhost:3000. No packages to install.
- `npm test` checks known link facts, scoring, and every planned daily board.
- `npm run days` re-plans the daily boards into `data/days.json` (about 2 minutes). Run it after changing links, ratings, `OFF`, `NL` or player data; `npm test` fails until you do.

## Files
- `src/engine.js`: link tiles, ratings, best-team search, board maker, rerolls. No page code.
- `src/ui.js`: page behavior, drag and drop, saved progress.
- `src/head.html`: markup and styles (night arena, hardwood court, chalk clipboard, LED scoreboard). `src/fonts/`: bundled OFL fonts.
- `data/players.json`: 2,528 players. `data/meta.json`: team names and franchise map.
- `data/days.json`: planned daily boards by day number (day 1 = 2026-12-15), so the page opens instantly. Falls back to building a board in the browser if a day is missing or the player file changed.
- `tools/make.js`: joins src and data into `dist/`. Edit `src/`, never `dist/`.
- `tools/days.js`: writes `data/days.json`.
- `.github/workflows/pages.yml`: publishes `dist/` to GitHub Pages, started by hand only. `test.yml` runs tests on every push.
- `tools/build_players.py`: rebuilds the data (see below).

## Current rules
- 35 links in three levels, set from measured answer counts (December 2026): easy links have 100+ well-known answers (any star fits), medium ones need real roster knowledge, hard ones are deep cuts. Seven hard links are marked `luck` (birthdays, heights, exact counts) and only appear on boards the player builds.
- Daily and random boards use one easy, two medium and one hard link (`MIX`). A daily board doesn't reuse a link from the three days before.
- Starters are modern and recognizable (162 of them). Any player from any era can be added.
- Two timeouts per board, each used to redraw an unused pass, swap the starter before the first pass, or show five players who fit. The five shown are the same for everyone.
- First two wrong guesses (turnovers) are free, then each costs 0.5 power. Removing players is free.
- Power is the average peak rating, plus a bonus for covering five positions, plus `NL` (2) for each no-look pass: a correct player outside the 150 most famous who isn't one of the 8 most famous answers for that pass.
- Opponent strength sits below the best team the search finds (`OFF` = 3, 1.5, 0.6, 0). Tuned by simulating an expert who knows the 150 best-known players and always picks the highest-rated fit: on 60 boards they won about two rounds on average and the ring on 8 (it was 38 of 40 before). Rerolls don't change opponents.
- The first playoff run of a daily board is the locked result: it goes into stats and sharing. Changes after that are exhibition only.
- Everyone gets the same daily board, and the same rerolls in the same order.

## Player fields
n name, f/l first and last season (2015 means 2014-15), p positions 0-4 (PG to C), h height in inches, b birth date, s stints [from, to, team], v mid-season team order with share of games, r peak rating, k fame rank (also the array index, so keep the order), c colleges, d draft [year, pick, team], u jersey numbers by franchise, w titles, x Finals losses, a All-Star picks, t All-NBA, o All-Rookie season, m awards, g career points per game.

## Known limits
- Awards, All-NBA and All-Rookie stop at 2024-25.
- Some recent players have no jersey number.
- Teammate checks for mid-season trades estimate overlap from games played.
- Ratings are a custom formula, not an official stat.

## Built
Passing theme with ball animation, turnovers and timeouts; playoffs revealed game by game; no-look pass bonus; streaks, rings and best team in a stats panel (saved in the browser only); first-visit tutorial; nickname search (`NICK` in ui.js). All motion is skipped when the system asks for reduced motion.

## Ideas discussed, not built or agreed yet
1. Salary cap: players cost $1 to $5, $15 for the four added, so superstars don't win every day.
2. Themed days.
3. Comparison with other players (needs a server).

## Rebuilding the data
Needs Python with pandas and numpy. Clone these into `sources/`, then run `python3 tools/build_players.py` from the project root:
- https://github.com/sumitrodatta/bball-reference-datasets
- https://github.com/caidendowney/caidendowney.github.io

Check both sources' terms before a public or paid launch.
