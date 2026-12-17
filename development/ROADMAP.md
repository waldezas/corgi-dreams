# Dreamy Corgi roadmap

Each milestone depends on technical verification of its predecessor. The flight review is an additional gate before milestone 2. Keep the game playable at every step.

| Milestone | Status | Acceptance gate |
| --- | --- | --- |
| 1. Foundation and flight | Verified and reviewed | [Browser and build checks passed](docs/MILESTONE_1.md). Preserve the reviewed controls and centered camera. |
| 2. Sheep and flock | Verified | [Full course, flock, sound and scoring checks passed](docs/MILESTONE_2.md). |
| 3. Cloud surfing | Verified in browsers | [Guided elevation, ramps, boosts, route choices, contact animations and touch emulation](docs/MILESTONE_3.md). Physical phone testing remains open. |
| 4. Dream sanctuary | Verified in browsers | Launch from home, deliver the flock, see sleep improve and place an initial decoration. |
| 5. Interface | Verified in browsers | [Nine views, keyboard and touch navigation, settings and sample Lithuanian labels](docs/MILESTONE_5.md). |
| 6. Environment system | Verified in browsers | Four long independent courses share one engine and are selectable at home. |
| 7. Original visual assets | Procedural rigs verified | Articulated original meshes, costumes and animations run within the measured draw budget. GLB conversion deferred. |
| 8. Audio | Verified in browsers | Four dedicated loops switch immediately. Music, effects, ambience and master controls work. |
| 9. Progression and content | Verified | Unlocks, rare sheep, objectives and sanctuary choices persist across reloads locally and tolerate invalid saves. |
| 10. Release | Static candidate verified in Chrome and Edge | Profile multiple quality levels, check supported browsers and accessibility, then verify the static release under a subpath. |

Milestone 3 simplifies input to left and right on keyboard and touch. The course controls elevation. Milestone 4 adds one-time delivery, local saves, sleep and three decorations. Type checking, 22 unit tests, the production build and 10 browser checks passed. Chrome and Edge measured about 60 FPS on a desktop test system.

The main menu selects Cotton Candy Sky, Sea of Pines, Winter Wonderland or Neon Night Ride. Each flight repeats its own course. The chosen level, sanctuary rewards, settings and optional rare sheep objective persist locally. See [checks](docs/TESTING.md).

Physical phone, controller and assistive technology reviews remain open. No public deployment has been made.
