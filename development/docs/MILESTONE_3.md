# Milestone 3 · Cloud surfing and mobile controls

**17 December 2026** · [Desktop hug](screenshots/hug.png) · [Missed sheep](screenshots/poof.png) · [Phone](screenshots/mobile.png) · [Ramp](screenshots/ramp.png)

## What changed

- Hold left or right to steer. Height follows an authored, looping profile with eight cloud ramps and two high/low forks. The centered camera tilts gently and follows the slope. Horizontal steering response and coast are unchanged.
- Five blue currents now add a tailwind to their sideways drift. Twelve golden rings offer optional boosts. Descents pick up speed gradually. There are no penalties for missing a gate.
- The previous spherical contact test could exclude visible edge contact and counted decorative height offsets. The new simulation tests overlapping widths throughout each pass. Each encounter awards 10 points and a hug or dissolves into a puff. A heart appears as the sheep nuzzles the corgi and moves into formation.
- Touch controls accept either screen half, arrow holds and sliding between sides. Pause, sound and restart work in both orientations. Narrow screens show fewer followers while preserving full rescue counts and scoring.

## Verification

Type checking, production build, 18 unit tests and nine Playwright checks passed. The keyboard replay rescued all 14 sheep using horizontal input alone. Tests cover a high-speed graze, a clean miss, boost expiry, course wrap, close contact, pause and restart. GPU resource samples stabilized after all effects appeared at 15 geometries, one texture and nine programs. Peak sampled draw calls were 150.

Chrome and Edge production previews averaged about 60 FPS over the opening three seconds at 1280×720 on a GeForce RTX 4070 Ti SUPER. Chrome mobile emulation checked 390×844 and 844×390 layouts, touch steering and cancellation, orientation changes, pause, restart, a rescue and ring activation. No physical phone, Safari or cellular network was tested. Use the [phone preview instructions](../README.md#play-on-a-phone) for a local hardware check.

## Review

Fly straight to see the first hug, ring and tailwind. Try both routes at the paired rings. Check how the automatic climbs feel on a phone and whether the timing of the hug reads clearly. The next milestone is the dream sanctuary.
