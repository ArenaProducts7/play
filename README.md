# 360 Arena

16 free browser games: https://arenaproducts7.github.io/play/
Each one installs to a phone home screen and plays offline. There is also a one-file download of each for computers.
Folder names are the games' old names, kept so shared links still work. Public names are in the project's `offline-games/tools/names.py`.
Built by `offline-games/tools/build.py`; do not edit these files by hand.

Password screen: a small script at the top of each page plus `gate.js`. Leaderboards: `board.js` (the Scores button), `parents.html` (note for parents). `dashboard.html` is the owner's page: who is playing, visits, problems and a lock for each game (`dashboard.html?sample=1` shows it with made-up numbers). `games.json` lists the games and is written by add_gate.py. They stay off until `board-config.js` is filled in.
`board-config.js` holds the live settings and exists only here: edit it by hand and never overwrite it when publishing a new build. It is public, so only the publishable key goes in it.

`chamelingo/` is a separate app (language lessons and translator), not built by `build.py`. Its card is the `APPS` list in `index.html`: keep that list when publishing a new build. Its source, scripts and rebuild guide are in `chamelingo-source/`.
