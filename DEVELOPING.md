# Building Jago Sound

Use Windows x64 and Microsoft Edge WebView2 Runtime. Install Node.js for the browser build and the .NET Framework C# compiler for the Windows host.

From this repository, run **Build.ps1** in PowerShell. The wrapper uses the included WebView2 SDK. Edit the files under **Source**, then rebuild; generated HTML is build output.

Keep licence notices with redistributed code and binaries.

## Refinement checks

With Playwright and Microsoft Edge installed, run `node Source/Tests/sound-refresher.cjs` after building. It verifies the preserved original fixture, new generation/performance, locks, scoped edits, mixer state/Undo, ingredient families, loop joins and project reopening.

`node Source/Tests/sound-audio-integration.cjs` expects Jago-World-Studio, Jago-Library-Studio and Jago-Pulse-Studio beside this checkout. It renders varied compositions, uses real receiving adapters, imports the WAV into Pulse and round-trips MIDI through Library. It writes evidence and WAVs to the output folder in the script. It does not prove musical quality by automated measurements.

For Windows checks, copy Source/Native-probes/sound-refresher.js to a new isolated folder as probe.js and launch Jago-Sound.exe with `--test` followed by that folder. Supplying window.soundOriginalFixture from Source/Tests/0.9/original-bank-fixture.json additionally enables the original-bank comparison. Keep test profiles separate from working profiles. No installer maintenance is exercised by this app probe.

## Crafted instruments, chords and sharing (0.16)

`crafted-voices.js` draws each instrument into memory (struck strings and bars, bowed and blown loops, drums) and plays it like a sampler. New projects carry `voicing: 3` (steadier held instruments and longer-ringing struck and plucked ones, from 0.20). Projects saved with `voicing: 2` keep the 0.16 to 0.19 drawings. A project without it keeps the original oscillators, room and levels, so old work sounds the same. One drawing covers three neighbouring notes, and `prepare` draws what a track needs before it plays. Instruments listed under `named` exist only as crafted ones.

`arranging.js` holds `SongChords` (`project.chords`, four scale steps, absent when the mood decides), sections that build or fade (`section.growth`), and `SmallAudio`, which packs the browser's AAC into an M4A. `PartEffects.balance` sets part levels from measured loudness.

Run `node Source/Tests/crafted-browser.cjs`. Levels and tone were set by measurement and spectrograms, not by ear.

## Interface (0.15)

`Source/Web/index.html` holds the bar, the desk (lanes, notes, sound making and saved sounds), the bottom strip and the panel. The music and sound modules still own their controls; `shell.js` runs last, puts those controls in their task, draws the mixer rows and handles Find. `sound.css` holds this studio's colours and parts, including one colour for each musical role.

`look.css`, `look.js` and `fonts` are copies of the look shared by every studio. Edit them in `Jago-Suite/Suite/Look` and run `sync.cjs` there. Run `node Source/Tests/shell-browser.cjs` after interface changes.

## Effects, loudness and playing in

`part-effects.js` holds the per-part effects (`track.fx`, absent when nothing is on) and the loudness measure and limiter used on export (`project.finish`). A project without either sounds the same as in earlier versions. The pump listens for kick notes in any rhythm part, including when one part is exported alone. `play-in.js` holds the Effects and Loudness controls, and records notes from the computer keyboard, the on-screen keys or a MIDI keyboard.

Run `node --test Source/Tests/part-effects.test.cjs` and `node Source/Tests/play-in-browser.cjs [an earlier index.html]`. The second one also compares old projects when given an earlier build. MIDI is tested with simulated messages, not a real keyboard.

The master compressor starts closed, so `AudioEngine.render`, `play` and `hold` give it a short silent run-up (`run(p)`) before the first note. Only projects with `voicing: 2` or later have it; older ones render exactly as before. `render` cuts the run-up off again.

`tune-writer.js` writes the Written tune approach: a theme bar, its answer and a close, then chords and bass around it. `trace` finds the cheapest path through all the notes of a phrase at once. Each mood names a manner (gentle, flowing, bouncy, driving, laid, dark). `Composer.generate` without `approach:'written'` still gives the original recipe note for note, because saved seeds and tests rely on it.

## Making sounds (0.21)

`sound-matter.js` draws thirteen kinds of thing (struck objects, strings, creaks, footsteps, voices, chirps, water, wind, crackle, electricity, engines, metal tones, grain clouds) straight into samples. `custom-sound.js` layers them with the earlier tone, noise, impact and recording ingredients; wobble, repeats, echo, resonance and the filter curve are absent from a recipe until used, so earlier sounds stay as they were. `sound-starters.js` holds the ready-made sounds and quick curve shapes, `ingredient-families.js` invents new ones, and `own-voice.js` lets a part play any sound as its instrument (`track.instrument==='own'`, `track.own={recipe,root,tune,ring}`).

Checks: `node Source/Tests/sound-matter.test.cjs` and `node Source/Tests/sound-maker.cjs [earlier index.html]`; the second compares earlier custom sounds with the build given. The scripts in `Source/Tests/0.9` open the old copy in `Studios` and are kept as history.

## Lines over the song and chord ideas

`part-rides.js` holds `track.rides`: up to 96 points each for level, brightness, room and pan. A point names its section and how far through it sits, so it survives reordering and new lengths. `audio.js` adds nodes only for parts that have a line; `graph().move(start)` must be called at the start of every loop. `song-lines.js` is the editor. `SongChords.suggest` weighs the tune's notes over each bar against how well one chord follows another; it needs no network or model. Check both with `Tests/song-lines.cjs`, which also measures the rendered sound.
