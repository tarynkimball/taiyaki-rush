# Taiyaki Rush development

Keep this project isolated from Taiyaki Hop. Edit index.html, src and assets, then run `node build.mjs`. The HTML template is a build input. Open dist/taiyaki-rush.html to play.

- engine.js owns a 120 Hz round clock, normalized movement and collision timing. Drop kinds 0, 1, 2 and 3 represent regular taiyaki, soda, the crushed can and koi taiyaki. Drops crossing the top once cannot be caught from the side. A reach limit on soda positions leaves time to steer from the edges.
- Horizontal contact uses separate tolerances for fish (13%), soda (8.1%) and cans (5.5%) relative to the playable span. Each is the maximum distance from the plate center at the top crossing.
- renderer.js maps that world into a responsive canvas capped near 1.5 million pixels, caches the background and draws the walking poses, stack and transient effects. The sprite sheet has three columns and two rows, one per cat.
- The playfield is always 600 × 900 logical units. Scale uniformly with the shorter available dimension. Wide desktop frames (at least 768 × 480, width at least height, fine pointer) get decorative sidebars. All other frames extend the scenery beyond the playfield.
- game.js owns the animation loop, menu transitions, focus and inputs. audio.js prepares local WAV cues on the first play gesture. The supplied Sunny Shopping Street MP3 plays once per two-minute round.
- scores.js ranks local results. arcade.js handles the initials prompt and board. storage.js uses rush.* keys and falls back to memory on errors. All three-letter combinations are valid. Moderation will be handled manually by the site owner in Wix CMS. Web Locks serialize writes where available. Other browsers may overwrite simultaneous submissions.
- The art adapts the supplied mascot and product references. Generated effects were trimmed and converted to mono. Fredoka is distributed under assets/OFL.txt.

## Verification

After building, run `node --test tests/rules.cjs`. With Playwright available, run `node tests/browser.cjs` and `node tests/performance.cjs`. Set CHROME_PATH for an installed Chrome executable. The browser test advances the round clock to test completion and uses a temporary browser profile. The benchmark samples 150 frame intervals in a soda burst. It measures animation callbacks on the test machine.

Check the resizable demo on real phones for touch latency, audio, portrait and landscape rotation, the seven-fish stack, edge turns and fullscreen behavior. Compare both cats and check that the lone hazard remains readable at 344 × 172.

Run `python3 package.py` after building to recreate Taiyaki-Rush.zip.

## Wix

Run `node build.mjs --wix` separately to bundle wix-scores.js in place of local-scores.js. Run `node tests/wix.cjs` with the same Playwright environment as the offline suite. The test intercepts requests and loads the handler with simulated Wix Data. Build both versions before running `python3 package.py`. Give the owner Taiyaki-Rush-Wix.zip and follow [WIX.md](WIX.md) for published checks.

## GitHub Pages demo

Push source changes to main. GitHub Actions builds both editions, runs rule tests, checks the score adapters and commits changed outputs. No local build is required to publish. Pull the bot commit before your next push (`git pull --ff-only` on a clean main).

Only the offline HTML becomes index.html on gh-pages. The [demo](https://tarynkimball.github.io/taiyaki-rush/) redeploys when that file changes. To rebuild and redeploy manually, choose Actions → Build both editions and publish offline demo → Run workflow on main. Wix updates still require the owner to replace the Rush embed after the workflow finishes.
