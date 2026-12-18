# Architecture

The browser owns a single game session. Vite resolves bundled assets relative to the build. TypeScript configuration modules are the source of truth for gameplay and rendering parameters.

## Ownership

- The game controller owns the renderer, clock, lifecycle, resize handling, input and HUD. It clears key state on pause, focus loss and restart. It releases listeners, GPU objects and animation callbacks on teardown.
- Input maps A/D, the left/right arrows and captured pointers to a single lateral axis. Release, cancellation, focus loss and pause clear input. The simulation owns motion, elapsed time, pickup state and course coordinates. It has no DOM or Three.js dependency.
- Accumulate real seconds into fixed 1/60 s steps and interpolate previous and current poses. Bound catch-up after long stalls. Pause freezes simulation and animation. Restart resets both poses and presentation state.
- Forward distance maps to negative Z. X points right and Y up. Wrap course distance, keeping the player at local Z zero. Project each landmark into a bounded range ahead or behind. Reuse models and instance buffers. Interpolate through the wrap in the forward direction.
- The camera follows the interpolated pose with damping independent of model banking. Procedural character factories own local animation pivots. Environment rendering owns the sky, scenery, currents and visible sheep.
- A typed event callback connects pickups, wind, pause and restart to effects and the DOM. Keep authoritative counters in the simulation. Quality and effect budgets must never affect pickup tests or steering.

## Course and surfing

A single elevation function positions the corgi, sheep, ribbon vertices, gates and ramp clouds. Course keyframes set height by distance. Smooth lateral offsets create forks. Only the simulation controls speed and evaluates crossing events. The camera dampens changes in pitch and field of view. Phone layouts adjust the visible flock and rendering detail independently of the simulation.

## Flock and rewards

Each fixed step clips the corgi’s horizontal sweep to the interval in which the sheep overlaps longitudinally. A missed encounter emits one cloud effect. Hit and miss flags rearm only once the encounter is far behind. A single contact marks the encounter as resolved, adds points, registers the follower and emits a pickup event. The event drives sparkles, the score display and an optional synthesized bell. The audio context starts on user input and closes with the game.

The flight simulation keeps a damped reference to the corgi's X and Y position. Followers use this reference to trail turns, with staggered slots and individual animation phases. Positions interpolate on the same clock as the flight. Local Z stays behind the corgi through every course wrap. The bounded pool stores the nearest members plus one transition per side. Session totals include every rescue.

The renderer reuses the encounter model's sphere transforms and colors in one instanced flock draw. This adapter assumes sphere-based procedural geometry. Replace it alongside a future animated sheep rig.

The rainbow reward trail is a depth-independent transparent effect. Its render order is 10, after transparent seasonal ground (1) and snow (2), so those layers cannot paint over the trail. Keep new scenery layers below the trail’s render order.

## Extension points

Replace character factories with glTF rigs behind the same pose interface. Extend the rescue sound consumer to support music and ambience. Game alternates between the island and flight scenes on one renderer. Entering home disables held controls and commits session totals once through Sanctuary. LocalStorage key `dreamy-corgi.home.v1` contains totals, best flight, owned and placed items. Invalid data falls back to defaults. Storage failure leaves the game playable in memory. Simultaneous tabs can overwrite each other. No account or service is required.

## Interface

The menu and sanctuary share an island scene. The completion view uses the same scene with a flight summary and a settling animation. Play and the adventure map both call the same launch path. Settings use a native modal dialog, including when nested in pause. The input handler ignores game keys while settings are open. Arrow steering stays available in every preset.

The settings adapter validates local preferences using `src/config/preferences.ts` and stores them under `dreamy-corgi.settings.v1`. Speed and sensitivity scale targets in the fixed step. Rendering resolution, reduced motion and volume affect presentation only. The rescue chime multiplies master and effect gain. The same Web Audio context decodes one local song after the first gesture. Music owns a looping buffer source and smooth gain automation for the master and music levels, pause, home and tab visibility. The rescue mute only controls the bell. Later worlds can replace the track at this boundary. Game disposal stops the source, aborts pending requests and releases the context.

The standard Gamepad API is polled on focused frames. Axis 0 uses a 17% dead zone. Buttons 0, 1 and 9 trigger on rising edges. Left/right keys or touch take priority over stick input. The world applies temporary performance poses over the normal corgi rig and reuses 13 prop groups. Sky, cloud palette, lighting and HUD follow the selected level.

The same gamepad poll reports whether a standard controller is connected. The HUD changes only its steering and Trick hints on connection changes: Xbox-style left stick and A while connected, keyboard or touch hints on disconnect. Narrow screens show these two controller hints in place of the touch arrows. Other control mappings remain available.

Performance props inherit the corgi's body transform. Face accessories use head-relative mounts. The grip solver in src/characters/rig.ts positions the paw pad at a contact point and spans the reach from shoulder to wrist. The normal pose must restore every modified transform before applying a performance each frame.

## Seasonal course

The level index selects route tables, light, fog, terrain, home souvenir and score. Only menu controls change it. Legacy region IDs 5 and 6 migrate to the sea and winter levels. Other old regions default to Cotton Candy Sky. Session sweeps markers and keeps 31 recent samples for the rainbow. A three-bit set tracks special sheep delivered into the v1 save. Absent flags default to zero. A version guard rejects stale music decodes. Each decoded track is cached for the session. Tracks preload after audio unlock. Selection stops the previous track and starts the chosen track at full level once decoded. The shared music volume control remains independent. Older settings with music at 48 and no ambience field migrate to 82. The nap and sanctuary share a miniature animated stage in characters/dream.ts.

The sheep template is shared by the follower batch and lambFactory. Dress changes instance colors only. Idle, blink, paddle and settle poses reuse local part matrices. Seasonal terrain and snowfall use fixed instance capacities. Shared geometries and materials are disposed by scene traversal.

Neon lighting uses a lazy EffectComposer with an HDR bloom pass and output conversion. The Gaussian trail has a bright center and smooth alpha edges. Bright rails and signs feed bloom while the corgi and sheep keep normal material values. Low graphics uses a reduced render size for this pass. It is resized with the canvas and disposed with Game. Other levels keep their direct render path.

Neon platform lane count and palette live in `src/config/game.ts`. The renderer chooses unique three-color orders once per world, then shares each platform’s order across all its geometry segments. Instance compaction uses three lanes per visible segment, preserving the colors as platforms enter and leave view.

The application is packaged into game/ at the repository root. Editable assets, source, tests, documentation and npm configuration live in development/. Vite copies the icon and the small Node HTTP server from public into game. The root Play BAT runs game/corgi-dreams-server.mjs without npm dependencies. Shortcut setup runs the built PowerShell helper and asks before creating a Desktop file.

## Optional course completion

The session owns the infinite preference and completed state. A finite run emits one completion event at the first course wrap during a fixed step and stops further simulation steps until restart. The game consumes that event after the simulation frame returns, delivers rewards through Sanctuary’s one-time guard, and opens the results dialog on the island. Restart and level selection each start a new delivery session. Completion UI never resets a session from inside its fixed-step callback.
