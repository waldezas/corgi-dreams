# Milestone 1 verification report

**17 December 2026 · Flight tuning verified · Player review in progress**

[Launch instructions](../README.md) · [Opening flight](screenshots/cotton-candy-sky.png) · [Rescue](screenshots/rescue.png) · [Breeze](screenshots/breeze.png)

## Delivered

Cotton Candy Sky is a roughly 90-second loop with four sections, twelve floating sheep and five wind volumes. The corgi glides, banks, wags and paddles. Collecting a sheep triggers a bounce, star burst and session counter. The HUD shows course position and keyboard hints. Pause, focus loss and restart work without a page reload.

The 60 Hz simulation is independent of Three.js. It interpolates for display and emits session events. Seeded scenery uses a frustum-culled instance buffer. The world reuses sheep, sparkle buffers and a single wind ribbon geometry. Relative build paths support static subdirectories.

## Verification

| Check | Result |
| --- | --- |
| Clean npm install, TypeScript and production build | Passed with Node 26.4.0 and npm 11.6.3 |
| Vitest | 12 of 12 passed, including frame schedules, steering, coast, bounds, wind, pickup, wrap and reset |
| Playwright | 6 of 6 passed, four development checks in Chrome and production subpath checks in Chrome and Edge |
| Camera | Center 68.0% down the screen. Height 14.4% at 1280×720 and 1920×1080, 13.9% at 1024×768 |
| Resource check | 72 samples across two accelerated cycles. Eight geometries, one texture and five shader programs throughout. Maximum sampled draw count 128 |
| Production performance | Chrome 120 FPS (8.33 ms) and Edge 120 FPS (8.33 ms) during a three-second 1280×720 sample after restart |
| Browser environment | Headless Chrome 159.0.8154.59 and Edge 159.0.4402.55 on Windows, NVIDIA GeForce RTX 4070 Ti SUPER via ANGLE Direct3D 11 |

No browser errors or failed resources were detected. The first camera pass measured 19.4% character height. Moving the camera back restored the intended scale. Early wind geometry counts rose as new zones appeared, so all zones now share a transformed ribbon mesh geometry. The test measures GPU object counts and does not establish a general memory or frame rate guarantee.

## Files and ownership

| Paths | Contents |
| --- | --- |
| AGENTS.md, README.md, ROADMAP.md, docs/ | Rules, design, architecture, testing, asset register, screenshots and report |
| .gitignore, .gitattributes, package.json, package-lock.json, tsconfig.json, vite.config.ts, playwright.config.ts | Git conventions, dependency lock, compiler, static bundling and browser runner |
| index.html, public/, src/main.ts, src/ui/ | Shell, sheep icon, font notice, startup, HUD and dialog |
| src/config/, src/core/, src/input/, src/flight/, src/camera/ | Parameters, course, state, fixed steps, controls, movement and framing |
| src/characters/, src/environment/, src/effects/ | Original procedural models, landscape, sky, currents and particles |
| tests/unit/, tests/browser/ | Simulation checks, browser controls, framing, resource sampling and production smoke tests |

## First flight review

Steering and banking respond sooner. At full horizontal speed the corgi coasts about 1.55 units after release, down from 3.08. The pickup radius is 1.15 units, down from 2.65. A brief sidestep now misses the first sheep while flying straight rescues it. Rescued sheep rise above the ears on contact.

## Character pose review

The camera now follows directly behind the corgi. His body and head face forward at rest and lean into turns. Browser tests check horizontal centering across three sizes and after releasing left or right steering. Flight physics and the rescue radius are unchanged.

## Limitations and review

Temporary models, simplified shadows and visual scaling of distant sheep can affect depth judgement. The desktop keyboard prototype requires WebGL 2. Touch controls, audio, persistent saves, flock following, sanctuary and progression are outside this milestone. Other GPUs, mobile devices, Firefox and Safari have not been benchmarked. Deployment to a live site was not performed.

For the next review, let the corgi drift into the first sheep. Then steer up and left toward the second, release before reaching it and try reversing direction into the first breeze. Assess whether stopping distance feels predictable, banking is comfortable and sheep are easy to line up. Tune response, coast and pickup radius first if needed. Keep milestone 2 on hold until review.
