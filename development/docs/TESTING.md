# Verification

Use Node.js 26, npm 11 and a desktop browser with WebGL 2. Install dependencies with `npm ci`. Use installed Chrome and Edge on Windows or install Chromium with `npx playwright install chromium`.

1. Run `npm run typecheck` and `npm test`. Cover frame schedules, steering, coast, limits, wind, collection, wrap, pause and reset.
2. Run `npm run build`, then `npm run test:e2e`. Verify development and built pages with Playwright, fail on broken resources or browser errors and inspect the saved screenshots.
3. Check 1280×720, 1920×1080 and 1024×768. Look for an unobscured silhouette, readable HUD, a stable horizon and continuous clouds. Compare the projected character bounds with the composition target.
4. Fly through two course boundaries. Check pickup resets and geometry, texture and program counts for growth. Record the WebGL renderer and measured frame times. Software rendering does not establish hardware performance.
5. For subjective review, hold a turn, reverse, coast through a climb and descent and try to catch a sheep. Watch for overshoot, uncomfortable camera lag or difficult depth judgement. Repeat against the same course after each tuning change.
6. Verify focus loss pauses, resume starts without stuck keys and restart clears all effects and counters.

Playwright starts Vite on loopback ports 5317 and 5318, using a project subpath for the production preview. It selects standard Windows Chrome and Edge installations automatically. If only Playwright Chromium is present, the Edge project is omitted. Screenshots are written under `test-results/` and are replaced on the next run.

Development checks use a controlled clock, real keyboard events and a development-only fixed-step advance function. Production checks use the browser clock with no debug bridge. GPU resource samples count renderer objects, not total browser memory. See the [milestone report](MILESTONE_1.md) for measurements and review limitations.

## Flock checks

- Fly straight through the first current. Verify the direction cue and three active followers by 20 seconds. The blue ribbons drift sideways and add forward speed.
- Verify a near miss, airborne join, 10-point increment, alternating formation, drift on reversal, pause and restart. The browser test replays steering through every target and captures both banks at 1024×768.
- Check the rescue chime after an input gesture. Test the mute button in the pause dialog. Production checks count scheduled notes in each browser, which does not assess perceived sound quality.
- Compare resource counts after the first rescue over two loops. The unit test separately simulates 1,000 arrivals to check the bounded pool.

## Cloud surfing and mobile

- Check left/right-only input on both forks. Verify elevation, downhill pitch, ring acceleration and expiry, tailwind speed, high-speed grazes, single scoring, cuddles and missed-sheep puffs. Check that release, restart and loop wrap stay smooth.
- Mobile emulation runs in Chromium at 390×844 and 844×390. Exercise touch hold, slide, cancellation, orientation change, pause and restart. Check the production preview with touch enabled.
- For real hardware use the phone preview steps in README.md. Check audio unlock, frame pacing, address bar resizing, notches, orientation changes and scroll prevention on Android Chrome and iOS Safari.

## Sanctuary

Check the first current for about 2× cruise after a ring. Confirm the face, tongue and ears read at cruise, and a rescue shows both faces. Launch, rescue three sheep, return via pause, watch the corgi settle, buy decorations and reload. Confirm sleep and ownership persist. Check a second empty return using the house. Exercise malformed saves and unavailable storage in unit tests.

## Interface

- Visit the map, credits, sanctuary, shop, flight, pause, nested settings and welcome-home screens from the main menu. Escape from nested settings should leave the trip paused.
- Check fullscreen entry and exit, graphics resolution, all five sliders, steering presets and reduced motion after reload. Reduced motion holds the FOV at 70° through a tailwind.
- Test touch navigation at 320×568, 390×844 and 844×390. Insert Lithuanian labels to exercise extended Latin text and check bounds. A full localization and physical phone review remain open.

## Corgi and music update

- Check the wave and wink near the start, then the wind pose, sleepy yawn and somersault. Inspect the island face and tuck-in. Verify reduced motion blocks flourishes and steering remains unchanged.
- The production music test starts the decoded song 250 ms before its end and samples the audio signal after the wrap. It checks pause attenuation, mute persistence, a single music source across restart and two independent rescue notes. Listen separately to assess the mix.
- On Windows, run `Play Corgi Dreams.bat` from Explorer. The optional `--no-browser` flag tests server startup or reuse without creating a tab.

The update passed type checking, production build, 25 unit cases and 14 browser checks. Chrome and Edge both averaged 60 FPS over the three-second production flight sample on a desktop test system. Two laps held steady at 30 geometries, one texture and 13 programs, with up to 186 sampled calls. The launcher reused the running server and a separate cold-start check served the game on port 5174 with the usual port treated as occupied.

## Continuous course

The show browser test exercises a standard gamepad stub, keyboard and button triggers, 13 distinct performances, ignored overlapping requests, restart, pause, stick movement and the menu noise source. Inspect act screenshots under test-results. Check real Xbox hardware separately, including controller reconnection, dead zone and browser audio activation. Watch two course wraps for sudden lighting changes or lost progress.

Check the pan handle through the toss during reversals and confirm normal paw positions after every trick with tests/unit/performance.test.ts. Inspect the guitar, wand, fork and sticks in motion as well as headwear during tilts.

## Seven skies (historical)

30 unit and 17 browser checks passed with the static build under /dreamy-corgi/. The regions test checks all seven audio sources, overlapping gains, the two seasonal start points, remembered region and the first rainbow at three rescues. Check the home thought bubble and the nap trick at two viewport sizes. Verify custom music levels including zero survive migration. Test actual speaker mix with headphones and physical mobile devices before broad release.

## Previous release candidate

Chrome 159 and Edge 159 on a desktop test system averaged approximately 60 FPS in the three-second production test. The additional winter check sampled 1.6 seconds each at 1024 and 1280 render widths with a 1280×720 viewport, both near 60 FPS. Draw calls in the initial camera check fell from 181 to 135. The two-loop sample peaked at 167 calls and stayed at 37 geometries, one texture and 17 shader programs at comparison checkpoints. These numbers characterize this desktop only.

The release check includes a production subpath, focus navigation, named home controls, dialogs, keyboard, reduced motion settings, touch emulation and a standard gamepad stub. Physical devices and screen readers still require manual review. Distribute the contents of dist via HTTP with index.html at the site root or under a subpath.

## Independent levels

Run the regions unit and Playwright suites. Each level must begin at zero, loop after 1,764 units, retain its HUD name and song across the seam and restart, and return to the correct home theme. Confirm four menu choices and four distinct MP3 requests. Check the selected track starts at full level and the previous source stops immediately. After rapid switching only the final source should remain playing. Check the selection persists after reload, and the level buttons fit on portrait phones. Use the map in compact landscape mode.

Verified on 2026-12-17 with type checking, production build, 31 unit tests and 17 browser tests passing. Chrome tracked the final playing source after fast reselection. Chrome and Edge passed the production subpath checks.

## Corgi Dreams and neon glow

Verified on 2026-12-18 with type checking, 33 unit tests and the production build. All 16 Chrome cases in the full run passed. Edge failed to launch in that run, then passed its production check on retry. The follow-up seven-case run passed in full, including a new neon bloom check at low and high quality, portrait resizing, main menu branding and the rescue sound toggle in Settings.

The neon bloom samples averaged approximately 120 FPS on a desktop test system at a 1280×720 viewport. This is a desktop measurement. Physical phones still need review. Inspect docs/screenshots/neon-glow.png for the Gaussian trail, blurred neon edges, moon and distant cloud banks.


Run verification from development. Builds are written to ../game. The runtime launcher must work with Node built-ins, reuse its own server, reject paths outside game and load every local asset. Test shortcut creation into a temporary project-local destination, verify its target, working directory and ICO, then delete the test shortcut. Verify the full synthwave music gain both on the menu and during flight, the 200% speed setting, and settings scrolling inside its rounded border.

Packaging verification on 2026-12-18 passed 33 unit tests, 19 Chrome/Edge browser tests, type checking and the production build. The built launcher loaded all local assets and reused its own server. A test shortcut inside the project had the correct BAT target, working directory and icon. The PNG and highest-resolution ICO entry are both 256×256. No Desktop shortcut was created during verification.

Settings update verification passed type checking, 34 unit tests, the production build and all 19 Chrome/Edge browser cases. A follow-up settings screenshot confirmed the rounded panel contains its scrolling content. Music defaults to 100%, Neon uses full track gain, and the flying-speed slider reaches 200%. Saved music choices are preserved. Edge required execution outside the sandbox to launch.

Optional finite flights passed type checking, 37 unit tests, the production build and all 20 Chrome/Edge browser cases. Fixed-step checks cover all four levels at 30, 60 and 120 frame schedules, single completion, frozen results and restart. Browser checks cover the default Infinite Levels checkbox, persistence after reload, finishing every level, one-time reward delivery, restart, selecting another level and returning to the main menu. The portrait results screenshot was visually reviewed. Disabling Infinite Levels during a paused flight applies to its next course boundary; the original infinite-loop checks still pass.

Rainbow draw-order verification passed type checking, 37 unit tests, the production build and all 21 Chrome/Edge browser cases. The new browser render check reads actual pixels to confirm the trail remains visible over opaque objects and transparent scenery with draw orders 1 and 2. Seasonal terrain and snow previously could draw over the depth-independent trail; the rainbow now draws after those layers.

Controller hints passed type checking, 37 unit tests, the production build and all 21 Chrome/Edge browser cases using a standard gamepad stub. Connection shows Xbox-style A and left-stick hints; disconnect restores keyboard or touch hints. A follow-up build and controller browser check verified the narrow-screen Trick button stays above the hint bar. The portrait screenshot was visually reviewed. Physical Xbox hardware still requires manual review.

Three-lane Neon platforms passed type checking, 38 unit tests, the production build and all 22 Chrome/Edge browser cases. Color checks exercise 40 random seeds, verifying three distinct colors per platform, unique ordered combinations and coverage of the full six-color palette including yellow. Screenshots of the first platforms and fork were visually reviewed for three continuous lanes and different color orders. Colors are generated once per world and stay stable during scrolling and loops.

Installed development dependencies and test outputs are removed from the delivered tree. Run npm ci in development before rebuilding or testing. Playing needs only Node.js and the two root BAT files with game/.
