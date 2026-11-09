# Rhythm, musical influence and examples

Jago Sound 0.12.0 · development preview

## Change the drums without changing the beat

Select a drum part, then **Drum sound · …** in its inspector. Compare the original kit with **Soft & dry**, **Punchy electronic**, **Dusty & mellow** and **Crisp digital**. The new kits are locally synthesised, with different envelopes, tone/noise balance and transient character; no recordings or sample downloads are used.

Listen on the selected section's actual pattern, with drums alone, drums/bass or the full section. The preview temporarily makes the selected drum part audible even if it is muted or disabled there. Other parts retain their mute state. If the pattern is empty, a short fallback beat is clearly labelled. Preview and Cancel leave the project untouched.

The four new kits offer **Weight**, **Brightness** and **Decay**. Weight mainly affects the kick's depth and snare body; brightness shapes the kit tone; decay changes how tightly or loosely hits ring. The original kit retains its fixed character, so these controls are disabled for it. Listen again after adjustments, then **Apply drum sound**. Applying changes only this part's sound, not note positions or pitches, and is undoable. Its kit and shape settings travel in .jagomusic files. Regenerating unlocked parts retains a manually shaped kit.

The drum grid now names kick, rim, snare, clap, closed/open hi-hat, low tom, crash, tambourine, cowbell and shaker. Closed hats choke a ringing open hat. Standard MIDI percussion note numbers and the drum channel are retained. MIDI carries hits, not Jago's kit synthesis or its weight/tone/decay controls; WAV and stems carry the actual audio.

## Use an influence without a fixed template

In **Create a complete song**, open **Lean towards…**. This is optional and collapsed initially. Choose House, Trance, Drum & bass, Laid-back beats, Ambient or Acoustic song, then set strength. There are multiple seeded beat/bass possibilities inside each, not one fixed backing track.

- House favours a four-beat kick, offbeat space, chord pulses and syncopated bass.
- Trance favours a driving pulse, rolling low figures and repeating melodic/detail movement.
- Drum & bass favours faster broken kicks, backbeats, ghost hits and contrasting bass phrases.
- Laid-back beats use a slower swung pocket and more separation between phrases.
- Ambient uses sparse percussion and longer harmonic/low-note space.
- Acoustic song uses lighter backbeats, accent variation and song-like replies.

Strength blends how many bars and note-writing choices are guided. Zero disables the musical influence. It does not disable a separately chosen purpose or an explicitly selected kit. **Guide bass phrasing**, **Suggest instruments and chord/phrase character**, and **Suggest a pace** make the affected scope explicit. Untick a suggestion to keep your own corresponding choices. Palette/pace keep choices also protect those values. The feeling, included parts, requested length and ending stay chosen. The editor shows the actual resulting tempo; lengths resolve to whole bars.

**Use it for…** independently offers exploration/atmosphere, action/boss encounter or music visuals/Pulse. These guide activity, contrast and the default song arc; explicitly selected deeper structures are retained. They do not automatically switch Loop/Finished song, change length or make interactive game audio. Choose Loop yourself for repeatable background use. A quiet drum-and-bass exploration piece and a more forceful drum-and-bass encounter can therefore draw on the same vocabulary differently.

**Explore three alternatives** previews related results without replacing your project. **Create song / Use this idea** replaces the arrangement, with Undo available. **Surprise me** varies unlocked choices while keeping the chosen influence/purpose. A fresh seed explores another combination; the same seed/settings reproduce the notes. This is genre-informed assistance, not an exhaustive genre simulator or a guarantee that every seed sounds pleasing or exclusive.

## One place for examples

**Explore examples…** now opens one catalogue. Music starts with eight complete, original editable studies. Search their character/influence/use or filter by exploration, action or music visuals. Listen before opening. The original fifteen short mood sketches remain available through **Also show the original short sketches**. **Sound design** contains the four original ingredient studies, with Listen and Open actions in the same layout.

Listening leaves the current song and working sound untouched. Opening replaces the arrangement or working sound as one undoable edit; save a separate project to keep your own work. Sounds open in Sound workshop with editable ingredients. Music opens with editable parts/sections, not a flattened recording.

The portable preview's **Listening.html** provides the same eight songs as 44.1 kHz stereo WAVs, native projects with embedded covers and MIDI, plus the five-kit same-groove comparison. Import a WAV into Pulse through its normal audio route, then generate visuals for the track. This pass adds no new live inter-studio protocol. All core work stays offline.
