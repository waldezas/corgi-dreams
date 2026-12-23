# Corgi Dreams

[![Play Now — Corgi Dreams](development/docs/play-now-cloud.svg)](https://waldezas.github.io/corgi-dreams/)

Guide a little corgi through Cotton Candy Sky on a flight toward a good night's sleep. Rescue sheep to build a following flock. Each rescue earns 10 Dream Points for this flight. There's no timer or penalty for missing a sheep.

[![Corgi Dreams — Play Now in your browser, phone browser or with Xbox controller steering](development/docs/corgi-dreams-poster.jpg)](https://waldezas.github.io/corgi-dreams/)

[Side view](development/docs/screenshots/glance.png) · [Tailwind](development/docs/screenshots/tailwind.png) · [Sanctuary](development/docs/screenshots/nap.png)

[Phone view](development/docs/screenshots/mobile.png) · [Cloud surfing report](development/docs/MILESTONE_3.md) · [Flight report](development/docs/MILESTONE_1.md) · [Flock report](development/docs/MILESTONE_2.md)

## Four separate levels

[Level selection on the main menu](development/docs/screenshots/level-menu.png)

Select a level under **Fly now** or use the adventure map. The sanctuary remembers the selection. Neon Night Ride adds an energetic retro-futuristic course and soundtrack. Each 1,764-unit lap has its own hills, gate layout and flock. The flight loops within that level until you come home. Visit [Sea of Pines](development/docs/screenshots/sea.png) and [Winter Wonderland](development/docs/screenshots/winter.png). Their scores are [Tidal Lullaby](development/public/assets/tidal-lullaby.mp3) and [Snow Pillow](development/public/assets/snow-pillow.mp3).

Rescue 3–5 sheep for a [rainbow](development/docs/screenshots/rainbow.png). Find the gold, lavender and teal sheep for the optional map goal. Bring them home to keep progress. The [Cloud nap](development/docs/screenshots/cloud-nap.png) trick is part of the random rotation. Return home after a flight for [the fence dream](development/docs/screenshots/winter-home.png).

## Windows launcher

Double-click [Play Corgi Dreams.bat](Play%20Corgi%20Dreams.bat) in the project root. Node.js is required. The launcher serves the prebuilt game using Node built-in modules, with no npm install or network connection. Keep its window open during play. Press Ctrl+C to stop the server. Use [Create Corgi Dreams Shortcut.bat](Create%20Corgi%20Dreams%20Shortcut.bat) to create a Desktop shortcut. It asks before writing outside the project. The 256×256 [PNG icon](development/public/assets/corgi-dreams.png) and multi-size [Windows icon](development/public/assets/corgi-dreams.ico) are included in the game assets.

## Run locally

Use Node.js 26 and npm 11 (development versions used here). Run these commands inside the `development` folder. The source, tests, asset originals, documentation and npm tooling all live there. The game folder at the project root contains the built runtime.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite in a WebGL 2 browser. Choose **Fly now** on the island or use the map to see the available adventure and best flight. The gear opens settings. Use **Sanctuary** to decorate.

![Corgi Dreams main menu](development/docs/screenshots/menu.png)

| Key | Action |
| --- | --- |
| A / ←, D / → | Fly left, right |
| M or ✦ Trick | Play a random four-second performance |
| Esc or P | Pause or resume |
| R | Restart and clear the count |
| F3 | Toggle statistics in development |

For Xbox controllers, press A to start from home and again to perform a trick. When the browser detects a standard controller, the steering and Trick hints switch to Xbox-style left-stick and A mappings. Disconnecting restores keyboard or touch hints. Press a controller button if the browser has not detected it yet. Steer with the left stick, use B for pause or resume and Menu (☰) to restart the flight. Click or tap the page once for audio if the browser blocks it. Use keyboard or touch for settings and decoration.

Choose Cotton Candy Sky, Sea of Pines, Winter Wonderland or Neon Night Ride. Each course loops in its own environment until you return home. Tricks shuffle through all 13 acts. Inputs during an act are ignored. Release steering to coast. The course raises and lowers the corgi automatically. Steer between the high and low cloud paths. Blue ribbons push sideways and roughly double cruising speed in their center. Golden rings add a temporary boost. Watch for a [paw wave](development/docs/screenshots/wave.png), winks, yawns, head shakes, hops, rolls and [forward flips](development/docs/screenshots/flip.png) between sheep. The scarf and ears respond to wind. Leaving the window pauses the flight.

In Settings, select A/D, J/L or Z/X alongside arrows. Adjust flying speed, steering sensitivity, master, music, ambience and effect volumes, rendering quality or fullscreen where supported. Reduced motion skips the tricks, camera zooms and button animations. Preferences are stored locally.

**Infinite Levels** is checked by default, so each level keeps looping. Uncheck it to finish after one lap. The results show the sheep collected and Dream Points earned during that run, with options to restart the level, go to the menu or select another level to try. Completed runs save their rewards automatically.

Your first click, tap or key enables the selected level’s music. Cotton Candy Sky uses [Cotton Candy Skies](development/public/assets/cotton-candy-skies.mp3). Choosing another level switches music immediately. Music softens at home and during pause. Adjust Music volume in Settings. The rescue sound toggle in Settings controls chimes independently. Restart clears the flock and Dream Points. Use the house or **Bring flock home** in the pause menu to finish a trip and save your sheep and points locally. Choose **Decorate** to spend points. Restart and closing the tab discard only the current unfinished trip.

## Play on a phone

Hold either side of the screen or the arrow buttons to steer. Slide across the middle to change direction. Release to coast. Use pause for resume and restart. Rescue sounds are in Settings. Portrait and landscape are supported.

For a local test on a trusted network, connect the phone and computer to the same Wi-Fi and run `npm run preview:mobile` on the computer. Open the **Network** URL printed by Vite on the phone. This serves the production build on all network interfaces until you press Ctrl+C. A localhost link on a phone points to the phone itself.

## Verify and serve

Run `npm run typecheck`, `npm test`, `npm run build` and `npm run test:e2e`. See [testing](development/docs/TESTING.md) for browser setup. Use `npm run preview` to serve the build. Builds update `../game/`. Deploy the contents of `../game/` under any static site path, including a GitHub Pages project subdirectory. No runtime server logic is needed.

### GitHub Pages

Upload this project, including `.github/workflows/deploy-pages.yml`, to a GitHub repository. In the repository's **Settings → Pages**, select **GitHub Actions** as the build and deployment source. The workflow builds and publishes the game when changes are pushed to `master`; it can also be started manually from the Actions tab. If your default branch has a different name, change the branch in the workflow. The game will normally be available at `https://<username>.github.io/<repository>/` after the workflow succeeds.

The workflow builds from the tracked source; `game/` is excluded from Git. Run the verification steps above before pushing changes. Progress and settings are stored in each player's browser.

[Roadmap](development/ROADMAP.md) · [Architecture](development/docs/ARCHITECTURE.md) · [Design](development/docs/GAME_DESIGN.md) · [Assets](development/docs/ASSETS.md)


## Files

The root contains the two Windows BAT launchers and AGENTS.md. The game folder contains only generated runtime assets. Keep development when you want to edit or rebuild the game. Documentation links remain relative within development. Existing local save keys are preserved.

Neon Night Ride uses the full music setting. Changing levels refreshes the music immediately. Flying speed can be adjusted up to 200%.
