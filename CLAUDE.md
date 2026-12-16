# Swing the Rock

Daily NBA trivia game. Start from a well-known modern player, use four link tiles once each to connect five players into a lineup, then see how many of four playoff rounds the lineup wins.

## Run it
- `npm start` builds and serves http://localhost:3000. No packages to install.
- `npm test` checks known link facts.

## Files
- `src/engine.js`: link tiles, ratings, best-team search, board maker, rerolls. No page code.
- `src/ui.js`: page behavior, drag and drop, saved progress.
- `src/head.html`: markup and styles.
- `data/players.json`: 2,528 players. `data/meta.json`: team names and franchise map.
- `tools/make.js`: joins src and data into `dist/`. Edit `src/`, never `dist/`.
- `tools/build_players.py`: rebuilds the data (see below).

## Current rules
- 35 links in three levels. Daily and random boards use two easy and two medium. Hard ones appear only on boards the player builds.
- Starters are modern and recognizable. Any player from any era can be added.
- Two helps per board, each used to reroll an unused link, reroll the starter before a second player is added, or show five players who fit.
- First two wrong guesses are free, then each costs 0.5 power. Removing players is free.
- Power is the average peak rating plus a bonus for covering five positions.
- Opponent strength is set below the best team the search finds (`OFF` in engine.js). Rerolls don't change opponents.
- Everyone gets the same daily board, and the same rerolls in the same order.

## Player fields
n name, f/l first and last season (2015 means 2014-15), p positions 0-4 (PG to C), h height in inches, b birth date, s stints [from, to, team], v mid-season team order with share of games, r peak rating, k fame rank (also the array index, so keep the order), c colleges, d draft [year, pick, team], u jersey numbers by franchise, w titles, x Finals losses, a All-Star picks, t All-NBA, o All-Rookie season, m awards, g career points per game.

## Known limits
- Awards, All-NBA and All-Rookie stop at 2024-25.
- Some recent players have no jersey number.
- Teammate checks for mid-season trades estimate overlap from games played.
- Ratings are a custom formula, not an official stat.

## Ideas discussed, not built or agreed yet
1. Salary cap: players cost $1 to $5, $15 for the four added, so superstars don't win every day.
2. Passing theme: the ball moves on each correct link, a wrong guess is a turnover, links become "passes", helps become "timeouts".
3. Reveal the playoffs one round at a time.
4. Bonus for unusual picks, called a "no-look pass".
5. Streaks, rings won, best team, themed days.
6. Comparison with other players (needs a server).
7. Short first-visit tutorial.

## Rebuilding the data
Needs Python with pandas and numpy. Clone these into `sources/`, then run `python3 tools/build_players.py` from the project root:
- https://github.com/sumitrodatta/bball-reference-datasets
- https://github.com/caidendowney/caidendowney.github.io

Check both sources' terms before a public or paid launch.
