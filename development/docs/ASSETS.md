# Asset register

All game art in this prototype is original procedural geometry, shader code, procedural effects and vector interface artwork in source. No downloaded character models, music or sound effects are required.

**Cotton Candy Skies** is an original 32-bar stereo loop made for this game. The score and sound synthesis are in `tools/compose.mjs`. No external recordings, samples or MIDI files were used. The runtime file is `public/assets/cotton-candy-skies.mp3` (48 kHz, LAME VBR V0). Regenerate with `node tools/compose.mjs` and FFmpeg with libmp3lame on PATH. VBR V0 replaced the earlier 160 kbps CBR encode, which added audible crackle and distortion to the synthesized tracks; the VBR files are smaller and measure 53–58 dB SNR against the lossless synthesis instead of about 25 dB. The game and build use the included MP3.

The corgi shares a procedural expression rig across home and flight. Its tapered blaze, cheek fur, eyes, freckles, star pins and fluttering ribbon meshes are all original.

The HUD uses Nunito Variable 5.3.1 from [Fontsource](https://www.npmjs.com/package/@fontsource-variable/nunito), copyright 2014 The Nunito Project Authors. Bundle the unmodified WOFF2 files locally with the [SIL Open Font License 1.1](../public/assets/Nunito-LICENSE.txt). The Latin Extended subset supports Lithuanian. The documentation images are captures of this prototype taken with Playwright.

| Placeholder | Replacement requirements |
| --- | --- |
| Grouped corgi primitives | Original GLB with distinct ears, short paws and tail. Include glide, paddle, bank, wag, yawn, celebrate, land and sleep clips. |
| Floating wool clusters | Original sheep rig with idle, bounce, rescue and sleep clips. Share a skeleton across varieties. |
| Cloud banks, islands and trees | Reusable optimized meshes and materials with distance detail levels. Preserve clear flight space. |
| Milestone 3 | Original procedural torus gates, cloud ramps, puff particles and heart geometry. No external files. |
| Island and character actions | Original instanced tufts, trees, bed, lanterns and petals. Side glance, snuggle, tricks and sleep use procedural pivots with shared contact targets. |
| Sparkles and wind trails | Bounded effects, readable direction and gentle motion. |
| Rescue bell | Original Web Audio oscillator pair in `src/audio/rescue.ts`. Preserve the input unlock and mute behavior when replacing it. |

Store future distributable files under `public/assets/`. Check scale, origin, facing direction, animation names, memory use and disposal in the browser. Record creator, source, permission or license, attribution, modifications and file path here before introducing external assets. Retain required license notices. Use original or explicitly licensed music and effects only.

Menu whooshes use a locally generated noise buffer, swept bandpass filter and gain envelope in Web Audio. Effects volume controls their level. All 13 performances use original geometry in `src/characters/show.ts` and `src/characters/encore.ts`. Wizard and chef hats inherit the head transform. Six regions share the landmark factory and winter has waving snowmen. Guitar strums, drum hits, landmark responses and snores are synthesized with Web Audio.

Run `node tools/compose.mjs` for Cotton Candy Skies or append a score ID from `tools/compose.mjs` for each additional MP3. The current three assignments live in `src/config/zones.ts`. The four unused scores are retained for future use. Original scores share synthesized harp, bell and bass voices. Node creates the samples and FFmpeg encodes the stereo loops. No sampled instruments, stock tracks or third-party performances.

The seasonal build ships the original articulated procedural models. Each lamb uses one instanced mesh, with separate animated eyes, ears and hooves. Followers use a single batch for the flock. The corgi uses a sculpted waist, ear and blaze geometry with local pivots. These keep paw grips, wardrobe and facial animation aligned during steering. The GLB conversion described above remains optional future asset work.

Neon Night Ride uses the user-provided “On Synthwave” by Janevo from an AudioJungle music pack. The user authorized its use. The loop in `public/assets/on-synthwave-loop.mp3` is an edited, re-encoded copy with a three-second blend at the seam. Distribution and licensing terms for the pack have not been independently verified. The unused synthesized preview track has been removed. Its source generator remains in tools. The grid, neon city buildings, signs, pixel clouds, sheep, slides, jacket and sunglasses are original procedural geometry.


The shortcut icon was generated specifically for Corgi Dreams with the OpenAI image generation tool and resized to 256×256. public/assets/corgi-dreams.png and corgi-dreams.ico are copied into game/assets by the build.

The README landscape poster `docs/corgi-dreams-poster.jpg` is a 1280×720 JPEG composite: a UI-free capture of the Cotton Candy Sky hug moment with the product title, tagline, README cloud Play Now button, browser/phone/Xbox notes and site URL overlaid in Nunito. The README button `docs/play-now-cloud.svg` embeds the icon and the Latin Nunito subset under their existing licenses.

The supplied synthwave loop was measured at -7.35 LUFS before balancing. A constant -11.85 dB trim brings its encoded loudness to approximately -19.46 LUFS, close to the other tracks (-16.5 to -20.4 LUFS). The game then applies the requested 0.85 gain.
