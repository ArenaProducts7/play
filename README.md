# 360 Arena

26 free browser games: https://arenaproducts7.github.io/play/
Each one installs to a phone home screen and plays offline. There is also a one-file download of each for computers.
Folder names are the games' old names, kept so shared links still work. Public names are in the project's `offline-games/tools/names.py`.
Built by `offline-games/tools/build.py`; do not edit these files by hand.

Password screen: a small script at the top of each page plus `gate.js`. Leaderboards: `board.js` (the Scores button), `parents.html` (note for parents). `dashboard.html` is the owner's page: who is playing, visits, problems and a lock for each game (`dashboard.html?sample=1` shows it with made-up numbers). `games.json` lists the games and is written by add_gate.py. They stay off until `board-config.js` is filled in.
`board-config.js` holds the live settings and exists only here: edit it by hand and never overwrite it when publishing a new build. It is public, so only the publishable key goes in it.

`chamelingo/` and `word-games/` only send people on to app.hiyalingo.com and words.hiyalingo.com, with their progress and links. Never build an app into them. Hiyalingo's full source copy is the branch `hiyalingo-app`. Its card is the `APPS` list in `index.html`: keep that list when publishing a new build. Its source, scripts and rebuild guide are in `chamelingo-source/`.

`overhead/` (a password-locked tool: phone camera, photos and videos on a big screen) and `tv/` (the page the big screen opens) are built here by hand, not by `build.py`. When publishing a new build, keep both folders, `img/overhead.webp`, the Overhead card at the bottom of `index.html` and its line in `games.json`. Its password is set in the dashboard.

`compass/` (a password-locked compass) is also built here by hand. When publishing a new build, keep the folder, `img/compass.webp`, its card beside Overhead's and its line in `games.json`. After any change in `compass/`, run `node compass/tests/stamp.mjs`, or phones keep the old copy, then `node --test compass/tests/heading.test.mjs`. Its magnetic map (WMM2025) runs out at the end of 2029: replace it with WMM2030.
