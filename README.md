# Taiyaki Rush

**[Play Taiyaki Rush in your browser](https://tarynkimball.github.io/taiyaki-rush/)** · The demo saves your Top 10 in this browser and never submits scores to Wix.

A two-minute Local Konbini festival game. The standalone release runs offline and keeps a local Top 10.

## Site owner handoff

1. On GitHub, select **Code → Download ZIP** and extract the entire archive.
2. Open [WIX.md](WIX.md) and follow the setup steps in order. Keep Taiyaki Hop’s existing files and scoreboard intact.
3. Use [dist/taiyaki-rush-wix.html](dist/taiyaki-rush-wix.html) for the Wix embed. Open it in a text editor and copy the entire file. The guide covers the separate Rush backend, testing, and enabling saves.

## Quick offline play

[Download the standalone HTML](https://raw.githubusercontent.com/tarynkimball/taiyaki-rush/main/dist/taiyaki-rush.html) and open it locally. If your browser shows source code, save the page as taiyaki-rush.html. In the extracted archive, double-click **dist/taiyaki-rush.html**. No installation or server is required.

## Play

Use the on-screen arrows or ← and → to choose Tuxedo or Orange Tabby, then press **Start**. Both cats play identically.

- Press **A / D** or **← / →**, swipe left or right, or click the playfield to reverse. The cat keeps walking, even at a wall.
- Aim the top of the plate stack under falling fish. Golden fish earn 10 points. Watch for 8 sparkling orange-and-black koi taiyaki each round. Each earns 30 points, or 60 during a soda burst. Every catch looks like a regular taiyaki on the plate and during spills. After seven visible fish, catches still count.
- Avoid the crushed blue **BOSS Coffee can**. It clears a full or partial stack and deducts 10% of the score, rounded to the nearest whole point. An empty plate is safe.
- Catch a melon soda for 20 seconds of faster movement, faster drops and double points. The two sodas appear with **1:30** and **0:40** left. A spill doesn't cancel the boost.
- Press **P**, **Escape** or the pause button to pause. Select **Resume** after turning your phone. Pause to change sound or enter fullscreen.
- “Sunny Shopping Street” plays once per round and fades over the last three seconds. Toggle the music note for music alone or the speaker for all sound.

Use the trophy to view the local board. Enter any three A–Z letters by typing, tapping the arrows or swiping a letter. Use the left and right keys to select a slot and the up and down keys to change it. Choose Save Score to submit. Earlier scores win ties. Play Again restarts with the same cat.

Preferences and scores stay in this browser at this address. Direct file storage varies by browser. When storage is blocked, scores last for the current page only. Scores are never sent to a server.

On wide desktop screens the playfield sits between decorative arcade sidebars. The timer, centered score, pause button and soda gauge stay inside the game screen. Phones use the same playfield with festival scenery filling the remaining space. For the largest view on a phone, play upright.

## Local server and embed preview

From the extracted folder, run `python3 -m http.server 5183 --bind 127.0.0.1`. From the source repository add `--directory dist`. Visit [the game](http://127.0.0.1:5183/taiyaki-rush.html) or [the resizable test page](http://127.0.0.1:5183/demo.html). Stop with Ctrl+C.

Fullscreen depends on browser permissions. If unavailable the game opens a separate tab or offers a link. A separate tab starts a new session.

## Source and tests

Use Node.js 22 or newer. Run `node build.mjs` to generate both HTML files. No package install is needed for the build or for `node --test tests/rules.cjs`. The build inlines local assets and the Fredoka license. The supplied music is bundled from `assets/audio/music.mp3`. Technical notes and optional browser checks are in DEVELOPMENT.md in the source repository.
