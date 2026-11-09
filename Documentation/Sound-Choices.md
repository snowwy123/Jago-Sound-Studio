# Sound choices and musical fit

Jago Sound 0.11.0 · development preview

## Choose an outcome

**Create a complete song** is near the top of Compose. Its everyday controls are grouped into **Feeling & sound**, **Movement**, and **Length & ending**. The feeling explains the musical intention; the instrument palette changes the sound character. Pace, drum strength and note activity describe what changes without requiring a genre label.

**Explore three alternatives** offers related ideas using the chosen controls. Listen before **Use this idea** replaces your arrangement. **Create song** uses the displayed seed/settings; **Surprise me** varies unlocked choices. Keep checkboxes protect those choices when surprising. Ending and included parts stay as selected; length only varies when enabled. Undo restores the previous arrangement.

Generation-method names live under **Generation method · advanced**. They are different note-writing mechanisms, not another list you need to learn. Existing methods remain available. **Finer musical choices** contains groove, chords, included parts, phrase development and how the parts fit. Your sound-character and fit choices are saved in the recipe.

## Hear a sound before committing

Select a musical part, then **Hear & choose an instrument**. Search by name or character, or filter by instrument family. Every Listen plays the same short phrase, using a lower register for a bass part. Choose an instrument and **Use selected instrument** to change only that part's sound; its notes remain. Closing cancels. Undo restores the previous instrument. This audition helps compare timbres; it does not replace hearing them in the arrangement.

Eight new instruments are synthesised locally: Velvet tine, Nylon thread, Amber reed, Soft brass swell, Prism mallet, Ribbon atmosphere, Resonant pulse and Rubber bass. These use FM, harmonic combinations, detuning, envelopes and filtering rather than downloaded recordings. Existing instruments remain. Soft ↔ bright, level and room send remain in the part inspector.

Four additional sound palettes combine these voices by audible character: warm/plucked, glassy/floating, punchy/filtered and air/strings. They are sound choices, not claims to recreate a particular genre. MIDI exports note data and approximate General MIDI programs; other players do not reproduce Jago synthesis exactly.

## Help parts fit

New song controls offer **Balanced**, **More breathing room**, **Details only**, or keeping the generator's original note relationships. Balanced is the initial default for a fresh composition. Saved recipes restore their choice. The familiar details-only coordination is retained through this single control.

Balanced considers long/strong melody and bass notes against actual active chord tones. It leaves short weak-beat passing notes available. Details are checked against melody pitches and estimated instrument release tails, across repeats, section boundaries and loop wrap. Similar instrument families get more pitch separation. The assistant tries moving or retuning a detail, then shortening it, and finally removing it when there is no suitable fit. More breathing room also softens and shortens details.

For an existing song, **Help the parts fit** offers selected-section or whole-arrangement scope, plus details-only or melody/bass/details changes. Hear original and proposed versions, then Apply if useful. Selected-section previews start at that section, up to four bars. Preview/cancel leaves the arrangement untouched; Apply is one undoable edit. Locked parts, imported recordings and sound cues are protected. Choosing an instrument or merely opening a project never rewrites notes.

These are conservative musical rules, not a quality score or a guarantee against every audible clash. Harmony itself is not rewritten, locked parts can retain tension, short passing tones remain, and room/reverb/performance timing can produce overlap beyond the estimated note release. Use the preview to keep what suits your intention. To keep a melody exactly, lock it or choose Details only.

## Save and reuse

Save .jagomusic for editable notes, instruments, sections and recipes. Export WAV for the actual sound, MIDI for note interchange or stems for mixing elsewhere. Files can be imported into Pulse or the other supported suite workflows; this pass does not introduce a new live connection. The listening folder includes four original WAV/project/MIDI examples and individual instrument previews.

All core synthesis and generation run offline, without an account, model download or additional engine. New previews do not change startup behaviour or install anything.
