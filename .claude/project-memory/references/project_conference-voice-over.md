---
name: "Voiced videos for conference playback"
description: "Voice-over themes play in conference rooms (Tech.Rocks Paris, French voice): mix, voice and licensing choices"
type: project
---

# Voiced videos for conference playback

Voiced themes are made for playback in a conference room, through the
venue's sound system: the first one is the French version of
`agents-in-production`, for the Tech.Rocks event in Paris. Its voice-over
is produced outside main: on main, the theme is silent in every
language; the music bed's `ending` and `plan` options stay in the
scripts for a voiced theme.

- Voice: ElevenLabs voice `Xy5q4w05TJGcKXPWeWoz`, model `eleven_v4`, a
  serious delivery from audio tags in `say` (`[serious]`, `[confident]`),
  `tempo: 1.08` (eleven_v4 ignores the API's `speed`). A flat or excited
  delivery does not fit.
- Music bed: audible in a room, the defaults `level: -8`, `duck: 6`; the
  quieter headphone-style levels (about -14 / 8 dB) get lost in a hall.
- Master: -16 LUFS integrated, true peak under -1.5 dBTP, mono-safe (venue
  systems often sum to mono), H.264 + AAC 48 kHz; burned-in subtitles stay,
  for noisy rooms.
- Licensing: Eleven Music allows commercial use from the Starter plan; its
  terms for public playback at events are yet to be checked by the user.

- `make voice` deletes every file in `voice/` that the current config
  no longer uses, the music track included: never remove or edit `music`
  in `voiceOver()` to save a run; a recomposed track is a different
  piece and costs music credits again. Commit `voice/` right after a
  run.
- A voiced theme can key a beat to a spoken word from word times
  measured on its clip; a changed spoken text needs them measured again.

**Why:** the user produces these videos for live playback at conferences,
not for headphones or the web first.

**How to apply:** judge audio choices (levels, pace, tone) for a large room
and a venue sound system; a reference sample with this setup lives outside
the repository, in `/tmp/zz-voice-smoke/` (may be gone after a reboot).
