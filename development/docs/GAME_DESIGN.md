# Game design

## First playable flight

The corgi flies forward automatically. Steer left and right while the course controls height, release to coast and stay at the new position. No recentering, damage, lanes, time limit or penalty for missing a sheep. Treat cloud scenery as intangible. A near miss should feel forgiving.

Use a 70° vertical field of view and a stable horizon. Aim for a corgi centered 68% down the screen, roughly 14% of its height. The camera can lag slightly during movement. Prioritize readable ears, paws and tail against the cloud deck.

Each 1,764-unit loop takes 126 seconds at base speed, less with boosts. Sunrise Clearing introduces steering. Cotton Candy Gardens draws the player sideways. Whispering Winds adds stronger currents. Dreamlight Passage offers more vertical variation. Each of twenty sheep can be rescued once per pass. The session count continues across loops, then clears on restart. A breeze fades near its edges and never takes away steering.

## Prototype tuning

See `src/config/game.ts` for motion, camera, visuals, pickup and keys, and `src/config/course.ts` for layout. Speed rises from 7 to 14 units/s with a 1.5 s time constant. Horizontal steering targets 9 units/s. The course interpolates between crests and valleys with a cosine curve. Two sections split into high and low paths that reunite smoothly. Input response is 0.125 s, coast decay is 0.18 s and lean response is 0.085 s. Travel softens over the last four units of the ±24 lateral range. A rescue tests the swept horizontal span of both models within 1.55 units of passing, with a combined half-width of 1.68 units. Decorative bobbing cannot prevent collection. Distant sheep are visually enlarged for readability without changing collision size.

The perspective camera follows directly behind the corgi at a distance of 12.9 units and a height of 5.42 units. A downward pitch of 9° keeps the course centered above him. Narrow windows add 0.4 units of pullback. The corgi banks up to 22° and pitches with the slope. The camera follows the slope by up to 4° without rolling. Breeze intensity gently widens the field of view by up to 6°. The HUD star shows position around the repeating course and returns to the start at the seam.

The corgi poses 55° toward the last steering direction. Reversals ease through a rear view. Periodic glances, tongue movements, blinks, waves, winks, yawns, head shakes, wiggles, hops, forward flips and barrel rolls play in course space. These are cosmetic. The horizon stays level and the flight path stays centered under the character.

## Following flock

Each sheep snuggles against the corgi for 1.04 seconds. The corgi turns to nuzzle it and three hearts float up before it joins the flock. A miss turns the sheep into a cloud puff for 0.72 seconds without penalty. Every rescue triggers stars, a short bell after sound is unlocked and 10 Dream Points. New arrivals alternate between the two sides. Desktop shows up to fourteen sheep. Phone layouts show fewer companions to keep the view clear. The count and Dream Points carry over between course loops, then clear when the flight restarts. Two sheep placed along the first breeze reward drifting with it. Blue currents add lateral drift and up to 16 units/s. Golden rings boost the target by 7 units/s for 2.45 seconds. The bonuses stack up to 19 units/s. The multiplier shows actual speed relative to cruise. Descents can contribute another 2 units/s.

## Dream Sanctuary

Return whenever you want with the house button. The dog settles into bed and up to eight sheep play nearby. The full flock is counted. Spend 10 points on star flowers, 20 on a berry bed or 30 on honey lanterns. Each can be removed or placed again for free. The first, third, seventh and fourteenth sheep improve sleep. Tune the prices, positions and stages in `src/config/home.ts`.

## Future game loop

Leave a personal floating island, rescue a following flock, explore and return home. Dream Points unlock beds, flowers, trees, lanterns, houses, accessories and lighting choices. Sheep rest or play nearby. End with the corgi drifting to sleep. Optional objectives and personal records encourage discovery without requiring completion.

Sleep stages are Wide Awake, Getting Sleepy, Sweet Dreams, Deep Sleep and Legendary Nap. Later sheep include sleepy, adventurous and rare golden varieties.

| World | Route and mood | Music direction |
| --- | --- | --- |
| Cotton Candy Sky | Warm pink banks, open introductory glides | Cotton Candy Skies, music box and bells |
| Sea of Pines | Low glides and broad turns along forested shores | Tidal Lullaby |
| Winter Wonderland | Snowbanks and winding river climbs | Snow Pillow |
| Neon Night Ride | Glowing grid and skyline with a neon jacket | On Synthwave by Janevo, looped edit |

The main menu offers quick flight and an adventure map with the best flight record. The island hosts sanctuary, completion and decoration views. Pause, settings and credits use keyboard-accessible dialogs. Settings support 75–200% forward speed, 70–135% steering, letter presets, graphics, fullscreen, reduced motion and independent master, music effects and ambience sliders.

## Continuous sky and performances

Select one of four independent levels from home. A lap repeats the same level with the flock and score intact. The house remains the voluntary finish. Changing level at home switches immediately to the dedicated music track.

Neon platforms have three continuous colored lanes. Each platform gets a distinct ordered trio from pink, orange, cyan, purple, blue and yellow; a trio never repeats a color. The course uses all six colors. Orders are randomized when the world is created and stay fixed across frames, restarts and loops until the game is reloaded. Platform colors do not affect gameplay.

The Trick button, M and gamepad A share a four-second lockout on the flight clock. Pause freezes the show. Restart cancels it. A shuffled bag contains a wave, cowboy guitar, Santa delivery, wand magic, crown juggling and a pancake flip, surfing, rocket rover, bubble bounce, cloud nap, puppy pounce, sausage snack and drum solo. The pose changes are cosmetic. Rescues still count while performing.

Each course has ten proximity landmarks. Steer alongside the candy pinwheels, meadow flowers, lavender lantern trees, moon owls or aurora crystals to wake them up. They shrink out of the way if approached head-on. Reduced motion suppresses their flourishes.

## Seasonal course update

The sea has floating boats, forest shores and glints. Winter freezes the channel, caps trees and brings falling snow. A random interval of 3 to 5 rescues earns six seconds of rainbow. Misses leave progress intact. Gold, lavender and teal wool identify the Golden, Sleepy and Adventurous sheep. The map tracks all three across deliveries. A return trip triggers a short bedtime dream even with zero rescues.

## Finite flights

Infinite Levels defaults to enabled and preserves the repeating flight. Disabling it ends the run at the next course boundary. Completion saves the run’s sheep, points and rare sheep once, then shows the island with a results dialog. Restart begins a fresh run in the same level; Go to menu returns to the main menu; selecting another level launches a fresh run there. The setting persists locally and can be changed while paused. Existing saves default to infinite flights.
