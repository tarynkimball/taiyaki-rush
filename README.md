# Taiyaki Rush

A three-minute Local Konbini festival game. This release runs offline and keeps a local Top 10.

## Play

Extract the ZIP, then open **taiyaki-rush.html** in a browser. In the source repository, that file is under **dist**. Use the on-screen arrows or ← and → to choose Tuxedo or Orange Tabby, then press **Start**. Both cats play identically.

- Press **A / D** or **← / →**, swipe left or right, or click the playfield to reverse. The cat keeps walking, even at a wall.
- Aim the top of the plate stack under falling fish. Each catch earns 10 points. After seven visible fish, catches still count.
- Avoid the crushed blue **BOSS Coffee can**. It clears a full or partial stack and deducts 10% of the score, rounded to the nearest whole point. An empty plate is safe.
- Catch a melon soda for 30 seconds of faster movement, faster drops and double points. The two sodas appear with **2:15** and **1:00** left. A spill doesn't cancel the boost.
- Press **P**, **Escape** or the pause button to pause. Select **Resume** after turning your phone. On small screens, pause to change sound or enter fullscreen.
- The music button is disabled until a background track is supplied. The speaker controls the included sound effects.

Use the trophy to view the local board. Enter three letters by typing, tapping the arrows or swiping a letter. Use the left and right keys to select a slot and the up and down keys to change it. Choose Save Score to submit. Earlier scores win ties. Play Again restarts with the same cat.

Preferences and scores stay in this browser at this address. Direct file storage varies by browser. When storage is blocked, scores last for the current page only. Scores are never sent to a server.

## Local server and embed preview

From the extracted folder, run `python3 -m http.server 5183 --bind 127.0.0.1`. From the source repository add `--directory dist`. Visit [the game](http://127.0.0.1:5183/taiyaki-rush.html) or [the resizable test page](http://127.0.0.1:5183/demo.html). Stop with Ctrl+C.

Fullscreen depends on browser permissions. If unavailable the game opens a separate tab or offers a link. A separate tab starts a new session.

## Source and tests

Use Node.js 22 or newer. Run `node build.mjs` to generate both HTML files. No package install is needed for the build or for `node --test tests/rules.cjs`. The build inlines local assets and the Fredoka license. Add your supplied track as `assets/audio/music.mp3` and rebuild to enable looping music. Technical notes and optional browser checks are in DEVELOPMENT.md in the source repository.
