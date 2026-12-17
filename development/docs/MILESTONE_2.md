# Milestone 2 verification report

**17 December 2026 · Sheep and flock**

[Early flock](screenshots/flock.png) · [Full flock](screenshots/full-flock.png) · [First breeze](screenshots/current.png)

## Changes

Fourteen rescue opportunities per lap include two along the first breeze. Rescued sheep bounce into a staggered formation. Each contact awards 10 Dream Points once, with a star burst, score animation and an original two-note chime after audio unlock. The pause dialog includes a rescue sound toggle. A directional label explains the lateral and vertical wind push. Forward speed, camera, pickup radius and steering response remain unchanged.

The session and flock simulation drive one instanced batch for all followers. The closest seven on each side remain visible while older sheep move out of view. Total rescues and points continue across laps. The temporary models and chime are replaceable. Restart or reload clears both totals. Saving and spending points are later features.

## Verification

- TypeScript, 16 unit tests, production build and 7 Playwright checks passed.
- A keyboard replay rescued all 14 sheep for 140 points. Inspected full formation, right bank and reversal at desktop sizes including 1024×768. The original outer sheep clipped the narrow viewport before the formation was staggered and narrowed.
- Checked near misses, individual rewards, pausing and restart. A 1,000-arrival simulation checked bounded storage and spacing. Across 72 browser samples spanning two course wraps, Three.js held at nine geometries, one texture and six programs after the first rescue. Peak sampled draw calls were 129.
- Real-time Chrome and Edge 159 checks served the production build at a subpath. Both measured about 60 FPS over the first three seconds at 1280×720 on an NVIDIA GeForce RTX 4070 Ti SUPER. This short opening sample does not measure large-flock frame rates. Chime verification counted scheduled Web Audio notes with sound enabled and muted. Perceived volume and tone still need player review.

## Next review

Press R, let the first breeze carry you and watch the first three followers settle. Bank left and right to review spacing. Milestone 3 will introduce distinct speed boosts and cloud surfing.
