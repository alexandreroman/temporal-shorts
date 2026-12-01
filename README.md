# Temporal Shorts

[![CI](https://img.shields.io/github/actions/workflow/status/alexandreroman/temporal-shorts/pages.yml?branch=main&label=ci)](https://github.com/alexandreroman/temporal-shorts/actions/workflows/pages.yml)
[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE)

Temporal Shorts: short explainer videos (written in English, in other
languages where a theme is translated, burned-in subtitles, silent unless
a theme opts in to a voice-over) about [Temporal](https://temporal.io).

Each video is a theme:

- **Meet Temporal** (`meet-temporal`): for everyone who has never heard of
  Temporal, its creators, Maxim Fateev and Samar Abbas, and its lineage,
  from Amazon Simple Workflow Service to the Microsoft Durable Task
  Framework, Uber Cadence and Temporal, founded in 2019; then what Temporal
  does, where it is used, why it matters for AI, how Temporal Cloud works
  and where Temporal stands today.
- **Introduction to Durable Execution** (`durable-execution`): for
  everyone, the principles of Durable Execution with Temporal Workflows:
  [Workflows](https://docs.temporal.io/workflows),
  [Activities](https://docs.temporal.io/activities), retries, the
  [Event History](https://docs.temporal.io/encyclopedia/event-history),
  replay and the Temporal Web UI.
- **Human-in-the-Loop** (`human-in-the-loop`): how a Temporal
  Workflow waits durably for a person's decision, such as an approval, for
  minutes or days, then resumes where it left off.
- **Durable AI Agents** (`durable-ai-agents`): for a non-technical
  audience, how an AI agent works, and why it needs Durable Execution with
  Temporal.
- **Temporal Agent Harness** (`agent-harness`): for developers, the
  experimental [project of the same name][agent-harness]: AI agents that
  run as durable Temporal Workflows while you keep your AI SDK, with human
  approvals, one event stream, typed subagents and Code Mode.
- **Tuning Temporal Workers** (`worker-tuning`): for developers and SREs,
  how a Worker takes work, and how to find and fix the bottleneck behind a
  growing Task Queue backlog: Slots, Pollers, the Workflow cache, CPU.
- **Security** (`security`): for security teams, one payload on its way
  from the Worker to the Event History: where the code runs, TLS, private
  connectivity and identity, what Temporal stores, encryption with your
  keys, then [Temporal Proxy][temporal-proxy], which keeps credentials and
  encryption out of the Workers, calls across Namespaces with Temporal
  Nexus, and Temporal Cloud's compliance: certifications, yearly
  third-party audits, the Trust Center.
- **Temporal Proxy 1.0** (`temporal-proxy`): for security teams and
  developers, a news short on the 1.0 release of
  [Temporal Proxy][temporal-proxy-repo], ready for production and
  supported: one gateway that keeps the address, credentials and payload
  encryption out of every Worker, with data keys wrapped by your KMS, run
  as a shared service by a central platform team.
- **AI Agent Security** (`ai-agent-security`): for everyone, real AI agent
  incidents of 2026, one per chapter, and Temporal's role in each:
  sandboxed tools, keys kept with their team, behind Nexus, human
  approvals in code the model cannot bypass, the Event History as a
  searchable audit trail.
- **AI Agents in Production** (`agents-in-production`): in English and
  French (`?lang=fr`), for the Tech.Rocks event in Paris, and unlisted on
  the home page; for developers, architects and CTOs, how Temporal records
  each step of an AI agent as an event, so that after a crash another
  instance replays the events to catch up and carries on, with nothing
  redone and no token wasted, then the Event History as the agent's audit
  trail in the Temporal UI (input, result, time of each decision), then a
  human validation (human in the loop: the agent waits as long as needed
  without staying active, a durable timer keeps counting, a restart keeps
  its context, and the approval's Signal resumes it).

![Durable AI Agents at 2:40: after a crash, the agent resumes on another
app instance and Temporal returns the saved results from the Event
History](preview.png)

[agent-harness]: https://github.com/temporal-community/temporal-agent-harness
[temporal-proxy]: https://docs.temporal.io/production-deployment/temporal-proxy
[temporal-proxy-repo]: https://github.com/temporalio/temporal-proxy

## Getting started

To watch the videos in a browser, you only need Python 3.10+:

```bash
git clone https://github.com/alexandreroman/temporal-shorts.git
cd temporal-shorts
make serve                   # home page on http://localhost:8000
```

Open <http://localhost:8000> and pick a theme. The first run downloads the
brand fonts. The pages need only the Python standard library, so no
virtualenv is required. To render the MP4 files, run `make setup` first
(see the [Developer guide](#developer-guide)).

## Developer guide

This guide explains how the project is organized, how to render the
videos and subtitles, how to edit a scene, add a theme and deploy the
HTML pages.

### Project layout

```text
src/index.html         home page: one card per theme (styles in home.css)
src/styles.css         Temporal brand styles and the live player's CSS
src/engine.js          timeline, easing, placement, SVG paths and icons,
                       components, scene translation, page start (boot)
src/i18n.js            languages: ?lang=, translations(), tr()
src/shared.js          brand helpers shared by the themes (colors, the
                       lockup and Temporal Cloud zone, tiles, title and
                       end cards, recap row, step rows, the agentic loop,
                       the lunch example with its context panel and
                       blocks, crash and takeover effects, status tags,
                       app and Temporal panels, the app panel of numbered
                       step lines, Event History card, code card,
                       counters, small animation helpers, camera and
                       motion helpers) and the "What you can build"
                       chapter (useCaseScene)
src/player.js          live player: controls, fit-to-window, shortcuts,
                       language menu
src/themes/<theme>/    one folder per theme: index.html, the 1920x1080
                       theme page (background, subtitles, header, script
                       list); scenes/ (one file per scene: subtitle text +
                       animations), theme-only helpers and social.png;
                       i18n/<lang>.js, one dictionary per other language;
                       voice/ for a theme with a voice-over: its clips
                       and clips.js (make voice), voice/<lang>/ for
                       another language
src/themes/<theme>.md  Markdown version of a theme for coding agents
                       (make markdown); <theme>.<lang>.md in another
                       language
src/home.css, home.js  home page styles and star field
src/social.html        home link preview card, captured by make social
src/social.png         link preview image of the home page (make social)
src/favicon.svg        site icon: the Temporal symbol on a dark rounded
                       square; apple-touch-icon.png is its 180x180 PNG
                       for phones (make social)
src/assets/            Temporal lockup and symbol, founders' photo, language
                       logos (see src/assets/languages/README.md)
src/fonts/             brand fonts (downloaded by make), see
                       src/fonts/README.md
scripts/               setup, fonts, render, preview, timeline, layout
                       check, voice-over, translation check
                       (i18n_check.py), SRT export, Markdown export,
                       social images, HTML build and server
docs/<theme>/script.md full script: subtitles, timings, animations
output/                generated .srt, .mp4 and standalone .html (the HTML
                       pages mirror src/: index.html, themes/<theme>/,
                       themes/<theme>[.<lang>].md)
.github/workflows/     pages.yml: deploys the HTML pages to GitHub Pages
CLAUDE.md              conventions for Claude sessions working on the project
preview.png            README screenshot (Durable AI Agents at 2:40)
```

### Regenerate a video (macOS)

Requirements: Python 3.10+ and [ffmpeg](https://ffmpeg.org/)
(`brew install python ffmpeg` with [Homebrew](https://brew.sh/)).
`make setup` installs [Playwright](https://playwright.dev/python/) and its
Chromium.

```bash
make setup                   # venv + Playwright Chromium + fonts (once)
make timeline                # checks that everything loads, prints timings
make layout                  # checks every scene stays inside y 150-880
make preview THEME=durable-ai-agents T="3 140 160"  # -> output/preview.png
make voice                   # voice-over clips of the voiced themes
make i18n                    # checks the translations of every theme
make render                  # videos -> output/<theme>.mp4
make render SUBS=off         # same, no subtitles -> output/<theme>-nosubs.mp4
make srt                     # subtitles -> output/<theme>.srt
make markdown                # Markdown for agents -> src/themes/<theme>.md
make social                  # link previews + touch icon -> src/**/*.png
make html                    # home page + players -> output/**/index.html
make serve                   # hot-reloading home page on http://localhost:8000
make clean                   # delete output/ (every generated file)
```

The targets run on `.venv/bin/python` once `make setup` has created it,
otherwise on the system `python3`: enough for `html` and `serve`, which need
only the standard library. `timeline`, `layout`, `preview`, `voice`,
`i18n`, `render`, `srt`, `markdown` and `social` need Playwright and stop
with a hint to run `make setup` when it is missing. Once the virtualenv
exists, these nine targets rerun `make setup` by themselves when
`requirements.txt` or `scripts/setup.sh` changes, so that a pinned
Playwright upgrade also brings its Chromium build; this alone does not
rebuild an up-to-date MP4, SRT or Markdown file. Override the interpreter
with `PY`, for example `make html PY=python`: no automatic setup then.
Every target that needs the brand fonts downloads them first when they
are missing.

`timeline`, `layout`, `voice`, `i18n`, `render`, `srt` and `markdown` cover
every theme, in each of its languages (`i18n` leaves out English, the
source); `timeline`, `layout` and `i18n` print each one under a
`== <theme> ==` header, `== <theme> (<lang>) ==` in another language than
English. Set the `THEME` variable to restrict them to one theme, and
`LANGS` to some languages (see [Languages](#languages)). `preview` needs a
theme, as its timestamps belong to one video. Outputs are named after the
theme, and the language other than English:

```bash
make timeline THEME=durable-execution
make render THEME=durable-execution   # -> output/durable-execution.mp4
make srt THEME=agent-harness          # -> output/agent-harness.srt
make markdown THEME=agent-harness     # -> src/themes/agent-harness.md
make render THEME=<theme> LANGS=fr    # -> output/<theme>.fr.mp4
```

An unknown `THEME` stops make with the list of valid themes.

The videos have the subtitles burned in. `make render SUBS=off` renders
them without, for instance to upload a clean video with the SRT file of
`make srt`: each one goes to `output/<theme>-nosubs.mp4`, its own file, so
that both versions keep their own up-to-date check. `SUBS` accepts `on`
(the default) and `off`; any other value stops make.

`make render`, `make srt` and `make markdown` only rebuild the outputs that
are out of date: each `output/<theme>.mp4`, `-nosubs.mp4`, `.srt` or
`src/themes/<theme>.md` depends on its theme's own sources in its language
(`src/themes/<theme>/`: its page, its scripts, the voice-over manifest of
its language and, in another language, its dictionary), the shared sources
(`src/*.js`, `src/*.css`, assets, fonts, `scripts/common.py`) and the render
or export script. Editing a scene rebuilds its theme only, in every
language; editing a dictionary, that language only; editing the home
page (`src/index.html`, `src/home.css`, `src/home.js`) or the live player
(`src/player.js`) rebuilds no video. `make html` rebuilds when any source of
any page, a `social.png` image, a site icon, a Markdown version or
`scripts/build_html.py` changes.
Use `make -B render` to force a full render.

`make clean` deletes `output/`: videos, subtitles, HTML pages, previews and
render leftovers. It leaves the virtualenv and the fonts in place.

Without make:

```bash
.venv/bin/python scripts/render_video.py --theme <theme> [--lang fr] \
  [--start 130 --end 140] [--workers 4] [--fps 30] [--no-subtitles]
```

`--no-subtitles` hides the subtitles and, without `--out`, writes
`output/<theme>-nosubs.mp4` instead of `output/<theme>.mp4`. `--lang`
renders another language of the theme, into `output/<theme>.<lang>.mp4`.

The full render takes a few minutes on a recent Mac with several workers.
The MP4 is H.264 ready for web streaming: its index sits at the start of the
file (faststart), with a keyframe every 2 seconds and a bitrate capped at
8 Mbit/s.

`make preview THEME=<theme> T="<times>"` writes a contact sheet of those
moments to `output/preview.png`. To check a single frame at full size, add
`--full` to the times: `make preview THEME=durable-ai-agents T="140 --full"`
writes the frame at 140 s to `output/frame_0140.00.png`, one file per
timestamp.

`make layout` (`scripts/layout_check.py`) checks the vertical layout rule
shared by every theme. Each scene keeps its resting content inside the
content frame, y 150 to 880: 66 px under the header and 80 px above the
subtitles. Only brief one-off effects, such as flashes, glitches or flying
coins, may leave it. A scene shorter than the frame is centered on y 515
within 25 px, and every scene spans at least 440 px, 60 % of the frame. The
check renders each scene inside each subtitle and just before its end,
measures the visible content at its resting size (an element a pop is
still scaling counts at its unscaled size), scene `shift` included (and a
scene camera's zoom, `makeCamera()`, which frames a shot), and prints one
line per scene: its top, bottom, height, middle and a verdict,
`ok`, `OUT`, `THIN` or `OFF-CENTER`. `OUT` allows 2 px past the frame, as
sub-pixel strokes and half-pixel positions round past a whole-pixel
edge; an `OUT` scene also names the element that leaves the frame and
when. `OUT` fails the check; `THIN` and `OFF-CENTER` are warnings, as some
scenes have legitimate exceptions. The check goes on over every theme and
fails at the end if any scene is `OUT`.

### Voice-over

Themes are silent by default. A theme can opt in to a voice-over: one
audio clip per subtitle, generated by the
[ElevenLabs](https://elevenlabs.io) text-to-speech API, committed with the
theme, and mixed into the audio track of its MP4. The voice then drives
the timing: a voiced subtitle lasts as long as its clip, plus 0.2 s
(`VOICE_PAD` in `src/engine.js`), instead of the `autoDur()` duration
computed from the text length. The animations stay keyed to the cues
`c[i]`, so they follow the voice. Themes without a voice-over keep their
timings, frames and silent MP4.

To opt in, call `voiceOver()` in the theme's `shared.js`:

```js
voiceOver({
  voiceId: '...',                         // ElevenLabs voice (required)
  modelId: 'eleven_v4',                   // ElevenLabs model (required)
  language: 'en',                         // ISO 639-1, optional
  settings: { stability: 0.5, similarity_boost: 0.75 },  // optional
  seed: 1,                                // default 1
  outputFormat: 'mp3_44100_128',          // default; mp3_* or wav_*
  tempo: 1.08,                            // default 1, 0.5 to 2
  trim: true,                             // default true
  lexicon: { KMS: 'K M S', SQL: 'sequel' },  // optional
  languages: {                            // optional, other languages
    fr: { voiceId: 'Xy5q4w05TJGcKXPWeWoz', lexicon: { LLM: 'elle elle aime' } },
  },
});
```

- `voiceId` comes from the ElevenLabs Voice Library or the account's own
  voices; `modelId` from the
  [models page](https://elevenlabs.io/docs/overview/models):
  `eleven_v4` for the highest quality narration, `eleven_multilingual_v2`
  for the most stable long-form speech; both speak French. The script
  leaves out `language` for `eleven_multilingual_v2`, which infers it, and
  the stitching context for `eleven_v3`, which has none.
- `settings` goes to the API as `voice_settings`, with the API's own key
  names. `eleven_v4` ignores its `speed`: use `tempo` instead.
- The top level is the English voice; `languages` gives the voice of each
  other language (see Languages, Voice-over in other languages).
- `tempo` speeds up (above 1) or slows down every clip, pitch preserved
  (ffmpeg `atempo`), and `trim` cuts the silence the API leaves at both
  ends of a clip, down to a few hundredths of a second, so that the
  sentences follow each other at the pace the engine sets. Both apply
  when the clips are measured and mixed, not to the committed files: they
  are left out of the clip hash, and changing them costs no credits, but
  needs `make voice` to rewrite the durations of `voice/clips.js`.
- `outputFormat`: `mp3_44100_128` works on every plan;
  `mp3_44100_192` needs the Creator plan, `wav_*` at 44.1 kHz and above
  the Pro plan.
- An unknown option stops the page with an error, so a misspelled one
  never falls back to a default silently.

Then add `<script src="voice/clips.js"></script>` to the theme page, right
after its `shared.js` script, and run `make voice THEME=<theme>`.

**What the voice says.** Each subtitle keeps its `text` on screen. The
voice speaks the same text, HTML tags stripped and entities decoded,
unless the subtitle sets `say`, the spoken text, for a pronunciation that
differs from the spelling: brand names and anglicisms in a French voice,
acronyms, numbers. `say: ''` keeps a subtitle silent, with its `autoDur()`
timing.

```js
{ text: 'Temporal 1.0 is out.', say: 'Temporal one point oh is out.' },
```

**Delivery.** `eleven_v4` gives the most expressive narration, and
`eleven_multilingual_v2` the steadiest and flattest. With `eleven_v4`
(and `eleven_v3`), an audio tag in square brackets at the start of `say`
sets the tone of the line: `[serious]`, `[confident]`, `[curious]`,
`[calm]`, `[excited]`. Tags are spoken directions, never shown: they live
in `say` only, never in `text`. Short sentences, questions and
punctuation shape the delivery as much as the settings do.

```js
{ text: 'Nothing lost. Nothing redone.',
  say: '[serious] Nothing lost. Nothing redone.' },
```

The theme's `lexicon` then replaces whole words in every spoken text,
after its whitespace is collapsed (so a key of several words matches
across a line break or a `&nbsp;`), so that a word is fixed once for the
whole theme: case-sensitive, a key never
matches inside a longer word (`LLM` leaves `LLMOps` alone), and the
longest key wins (`LLMs` before `LLM`). The SRT and the Markdown version
keep using `text`, never `say`.

**`make voice`** (`scripts/voice.py`) covers every voiced theme, or the
one of `THEME=<theme>`, and skips the silent ones:

```bash
make voice THEME=<theme>                        # generate the missing clips
make voice THEME=<theme> VOICE_ARGS=--dry-run   # list them and the cost
make voice THEME=<theme> VOICE_ARGS=--force     # regenerate every clip
make voice THEME=<theme> VOICE_ARGS=--force-music  # recompose the music
```

- Each clip lands in `src/themes/<theme>/voice/` (`voice/<lang>/` in
  another language, see [Languages](#languages)), named after a hash of
  everything that shapes its audio: spoken text, voice, model, language,
  settings, seed and output format. A run calls the API only for the
  clips whose hash changed, such as an edited subtitle or new settings,
  and deletes the clips no subtitle uses any more. `--dry-run` needs no
  API key and writes nothing: it prints the clips to generate and the
  characters they cost.
- Each request carries the previous and next spoken texts (request
  stitching) and the fixed `seed`, so the prosody flows from clip to clip
  and a regenerated clip sounds alike. The neighbours are left out of the
  hash: editing one subtitle regenerates one clip, not three.
- The durations of the manifest are those of the clips once trimmed and
  sped up (`trim`, `tempo`).
- The run writes `voice/clips.js`, the manifest of the clips and their
  durations, loaded by the theme page as a classic script (the pages open
  over `file://`, where `fetch` fails). Commit the folder: the clips and
  the manifest.

**API key.** Create a key on the ElevenLabs dashboard (Developers, API
Keys), restricted to Text to Speech, Music Generation for a music bed,
and Voices (read) to browse voices, with a credit limit if you like.
`scripts/voice.py` reads `ELEVENLABS_API_KEY` from the environment, or
else from a `.env` file at the root of the repository, which git
ignores:

```bash
ELEVENLABS_API_KEY=sk_...
```

Only `make voice` calls the API: `make render`, the HTML build and CI read
the committed clips. A minute of speech is about 1,000 characters, one
credit per character with `eleven_multilingual_v2`.

**Music bed.** The optional `music` of `voiceOver()` adds an instrumental
track under the voice, composed by Eleven Music:

```js
voiceOver({
  // ...
  music: {
    prompt: 'Minimal, serious ambient electronic underscore for a tech '
      + 'explainer, soft pulsing synths, no drums, no vocals',  // required
    modelId: 'music_v2_5',  // default
    level: -8,              // dB from the voice where no one speaks
    duck: 6,                // dB lower while the voice speaks
    fadeIn: 1,              // seconds, from the start
    fadeOut: 3,             // seconds, ending with the video
    ending: false,          // true: the music's own ending on the last frame
  },
});
```

- One stable track per theme: `make voice` composes it once, about 10 s
  longer than the video, in `voice/music-<hash>.mp3`, named after a hash
  of the prompt (or plan), model and output format, and commit it with
  the clips.
  A text edit keeps the same music: it is composed again only for a new
  prompt or model, when the video outgrows it, or with
  `VOICE_ARGS=--force-music` (or `--force`). It does not follow the
  chapters, and fades out with the video.
- `ending: true` gives the video a real musical ending instead of the
  fade-out: `make voice` composes the track at the video's length, in
  `voice/[<lang>/]music-<hash>-<length>ms.mp3`, the name recording the
  length it asked for, and composes it again only when the video's
  length moves more than 0.5 s away from it (`MUSIC_ENDING_TOLERANCE` in
  `scripts/voice_track.py`), or when forced: the ending must land on the
  last frame, and each new composition costs credits again. The
  render plays it with no fade-out, `fadeOut` stays 0 (any other value
  is an error), and lands its final chord, the last loud onset of the
  track, at the start of the final section of a `plan` (below), or else
  2.5 s before the end of the video (`MUSIC_CHORD_LEAD`): the music
  starts later, in silence, or its start is cut, by 1 s at most
  (`MUSIC_MAX_SHIFT`); the fade-in follows its start. A chord further
  off plays unshifted, with a warning to compose the track again.
- A prompt alone rarely places the ending at the right second: with
  `ending: true`, a `plan` replaces the `prompt` (one or the other, as in
  the API) and composes from a composition plan of the `music_v2` and
  `music_v2_5` models: a main part, split in sections of 2 min at most,
  then a final section of `endingDuration` seconds (3 to 120, default 3)
  that holds the ending. Styles are short musical directions; a plan
  has no `force_instrumental`, so keep the vocals out in the negative
  styles:

  ```js
  music: {
    plan: {
      styles: ['cinematic electronic underscore', 'warm pulsing synths'],
      negativeStyles: ['vocals', 'fade-out'],          // default []
      endingStyles: ['a resolved final chord', 'the chord rings out'],
      endingNegativeStyles: ['continuing groove'],     // default []
      endingDuration: 3,                               // seconds, default 3
    },
    ending: true,
  },
  ```

- `level`, `duck` and the fades apply when the track is mixed: changing
  them costs nothing. The music is matched to the loudness of the voice
  minus `level`, then ducked by `duck` around every voiced span: down
  over 0.15 s before a clip, up over 0.4 s after it, with clips less than
  1.2 s apart in one span, so that it does not pump between sentences.
- Eleven Music needs a paid plan, which licenses the music for
  commercial use, and costs about $0.15 per minute composed. `make voice`
  prints the seconds it composes; `--dry-run` the seconds it would. A
  composition that times out or fails on the server side is not retried,
  as it may already be billed: check the ElevenLabs history first.
- The render refuses a missing music track, one shorter than the
  video, or with `ending`, one composed for a length more than 0.5 s
  away from the video's, with `run: make voice THEME=<theme>`; the SRT
  and Markdown exports do not, as the music changes no timing.

**Render.** `make render` mixes the clips into one stereo audio track,
each clip trimmed and sped up as `trim` and `tempo` say, placed at the
start of its subtitle, the music bed under it, normalized to -16 LUFS
integrated with true peaks under -1.5 dBTP (an EBU R128 `loudnorm`
measurement, one linear gain, then an oversampled true-peak limiter),
encoded in AAC at 48 kHz, and muxed with the video segments at
concatenation. `SUBS=off` and `--start`/`--end` keep the same track,
trimmed to the rendered window. `build_audio_track()`
(`scripts/voice_track.py`, the part of the voice-over that renders and
exports import: editing the API client in `scripts/voice.py` rebuilds no
video) builds the voice in `mix_filtergraph()` and the music bed in
`music_filtergraph()`.

**Missing or stale clips.** While the text is being written, a subtitle
without its clip falls back to `autoDur()`: the page plays, `make
timeline` marks it `(no clip)` and counts the voiced subtitles, and the
console warns. A clip whose duration differs from the manifest, after an
interrupted run or a file replaced by hand, is a `(stale clip)`.
`make render`, `make srt` and `make markdown` refuse such a theme, list
the subtitles, and end with `run: make voice THEME=<theme>`: their
timings must match the voice.

The live player and the frozen `?t=` frames never load the clips or the
music: the soundtrack exists in the MP4 only.

A translated theme gives each of its languages a voice of its own, or
none, with the `languages` option of `voiceOver()`: see
[Languages](#languages).

### Languages

Every theme is written in English: its scenes, subtitles and page head are
the source of every language, and English is mandatory. A theme may add
other languages, one dictionary each, played by the same page with
`?lang=<lang>`; the player switches between them.

**Dictionaries.** `src/themes/<theme>/i18n/<lang>.js` holds one language
of one theme, `<lang>` being a two-letter lowercase ISO 639-1 code other
than `en`:

```js
// <theme> in fr: English text -> translation, an empty one not written yet
translations('fr', {
  "Waiting is the hard part": "Attendre, voilà le plus dur",
  "Over $1,000: manager approval": "Plus de 1 000 $ : accord du manager",
  "Day {n}": "Jour {n}",
  "The decision arrives": ""
});
```

- The object is strict JSON: double quotes, no trailing comma, no comment
  inside. Full-line `//` comments are allowed above the call. The page
  loads the file as a classic script and the Python scripts read it as
  JSON (`read_translations()` in `scripts/common.py`), so the HTML build
  needs no browser.
- Keys are the exact English texts, HTML tags and entities included, as
  the scenes write them (`"... is a <b>Workflow</b>: ..."`).
- An empty value is an entry not translated yet. Its text falls back to
  English: the live page still plays while a translation is in progress,
  but `make render`, `make srt` and `make markdown` refuse a language with
  a missing entry, and name the first few.
- The languages of a theme are English, then the codes of its `i18n/*.js`
  files. The theme page lists each dictionary with
  `<script src="i18n/<lang>.js"></script>`, right after
  `<script src="../../i18n.js"></script>`.
- A file in `i18n/` named after no two-letter code, such as a backup
  `fr.bak.js`, stops the scripts with an error naming it; `make serve`
  leaves it out with a warning, as a draft.

**What the engine translates.** With no scene edit, the engine
(`translateScenes()` in `src/engine.js`) translates, before it computes
the timings:

- the `text` of each subtitle
- its `say`, for the voice: the English `say` is translated only when the
  dictionary has an entry for it; else the voice reads the translated
  `text`. `say: ''` stays silent in every language. `make i18n` never
  lists `say` texts: add an entry by hand when the translated `text` needs
  a spoken form
- the chapter `title` of each scene
- the `label` of each of its `sources`

**What a scene translates.** A label drawn by a scene is translated where
the scene wraps it in `tr()` (`src/i18n.js`):
`tr('Over $1,000: manager approval')`. A value inside a label is a
`{name}` placeholder, filled from the second argument:
`tr('Day {n}', { n: day })`, key `"Day {n}"`, whose translation keeps the
same placeholders. In English, `tr()` returns its key, placeholders
filled, so English frames stay pixel-identical. An element whose text
reads the same in every language, such as code or a product name, carries
`translate="no"`: the code card of `makeCodeCard()` does.

Subtitle timings follow the translated text (`autoDur()`, or the clip of
that language) and the animations stay keyed to the cues `c[i]`: every
language plays the same cues, each at its own pace. A translation keeps
one entry per subtitle, never splits or merges them.

**Page head and Markdown keys.** The page `<title>`,
`<meta name="description">`, `<meta name="audience">` and
`<meta name="markdown-title">` are keys too, their whitespace collapsed to
single spaces: a title wrapped over two lines is one key. Every dictionary
also translates the fixed labels of the Markdown export (`EXPORT_KEYS` in
`scripts/common.py`): `Chapter {n}: {title}`, `Outro`, `Watch the video`,
`Watch from {time}`, `Source: {links}` and `Sources: {links}`.

**Add a language to a theme.**

1. Create the dictionary:
   `make i18n THEME=<theme> LANGS=<lang> I18N_ARGS=--update`. It creates
   `src/themes/<theme>/i18n/<lang>.js` when it does not exist, lists it on
   the theme page, adds every missing key with an empty value, after the
   existing entries, which it leaves untouched, then runs the check.
2. Translate each entry.
3. Wrap in `tr()` each label the check reports as visible English text, or
   mark it `translate="no"`, then rerun step 1 for their keys and
   translate them.
4. Run `make i18n THEME=<theme> LANGS=<lang>` until it prints `OK`.
5. Check the frames in that language, as a translation is often longer
   than its English text: `make layout timeline THEME=<theme> LANGS=<lang>`,
   then `make preview THEME=<theme> LANGS=<lang> T="<times>"`.
6. For a voice in that language, see "Voice-over in other languages"
   below, before step 7: the voice sets the timings.
7. Run `make markdown THEME=<theme> LANGS=<lang>`, then commit the
   dictionary, the theme page and `src/themes/<theme>.<lang>.md`.

The player of the theme then offers the new language in its language
menu, and `make render`, `make srt` and `make markdown` cover it with the
others. After a text change in a translated theme, run `make i18n`:
it reports the new English texts as missing and the old ones as unused.
`I18N_ARGS=--update` adds the new keys; delete the unused entries by hand.

**The translation check.** `make i18n` (`scripts/i18n_check.py`) checks
every language of every theme, English aside; `THEME` and `LANGS` narrow
it. It renders a frame every 0.1 s in the language, to collect the `tr()`
keys the page looks up, and a sample frame per subtitle, in English and in
the language, to compare their text. It fails on:

- a dictionary the page does not list, or a listed one that does not
  exist; a dictionary that does not parse
- missing entries, absent or empty: subtitles, chapter titles, source
  labels, the `tr()` keys of any frame, the head keys and the Markdown
  labels
- unused entries
- a translation whose `{name}` placeholders differ from its key's
- characters the brand fonts lack (below)
- visible English text: a text shown at the same sample frame in both
  languages, outside the subtitle and any `translate="no"` element, and
  neither a translation of the dictionary nor a string `tr()` returned
  (a `'{n} ms'` label with its value filled in); each one is listed with
  its scene and its time in the language

A label shown only between two sample frames escapes the visible text
check.

**URLs and the player.** `?lang=<lang>` opens a theme page in a language,
for example `http://localhost:8000/themes/<theme>/?lang=fr`; without it,
the page plays in English. An invalid code, or a language the theme does
not have, plays in English with a console warning. `#t=` follows, in the
time of that language: `/themes/<theme>/?lang=fr#t=70`. A frozen frame
takes both parameters: `index.html?t=12&lang=fr`.

A theme with two languages or more shows one language button in the
player's control bar, with the code of the language playing, `EN`; its
accessible name includes the current language. It opens a menu of the
theme's languages, each named in its own language: English, Français.
Choosing one reopens the page in that language on the same subtitle (at
its start, or at the start of the scene between two subtitles), with the
same playback state: playing or paused, speed, presenter mode, a held
stop, the subtitle toggle and the loop. Each language keeps its own
position for reloads. The player's own controls stay in English. The home
page lists no languages: a viewer picks one in the player.

**Outputs.** Every target covers each language of each theme; the
English outputs keep their names, and those of another language add its
code:

| English                     | Another language                   |
| --------------------------- | ---------------------------------- |
| `output/<theme>.mp4`        | `output/<theme>.<lang>.mp4`        |
| `output/<theme>-nosubs.mp4` | `output/<theme>.<lang>-nosubs.mp4` |
| `output/<theme>.srt`        | `output/<theme>.<lang>.srt`        |
| `src/themes/<theme>.md`     | `src/themes/<theme>.<lang>.md`     |
| `src/themes/<theme>/voice/` | `src/themes/<theme>/voice/<lang>/` |

`LANGS="<codes>"` narrows every target to those languages, next to
`THEME`: `make render LANGS=fr`, `make srt LANGS="en fr"`. Its name is not
`LANG`, the locale of the shell. A code that no selected theme has stops
make with the valid ones, except in `make i18n THEME=<theme> LANGS=<lang>`,
which creates a dictionary. `preview` takes one language at most. A
dictionary is an input of its own language only: editing it rebuilds the
outputs of that language alone. Without make, each script takes
`--lang <lang>`, English by default.

**Voice-over in other languages.** The `languages` option of
`voiceOver()` gives the voice of each other language, its options merged
over the English config, but for the `lexicon`: a language never inherits
the English one, as its fixes spell English sounds, and sets its own. The
`music` settings are inherited, while each language gets its own music
track, in its folder. An entry's `language` defaults to its key, `fr`
below:

```js
voiceOver({
  voiceId: '...',             // the English voice
  modelId: 'eleven_v4',
  languages: {
    fr: { voiceId: 'Xy5q4w05TJGcKXPWeWoz', lexicon: { LLM: 'elle elle aime' } },
  },
});
```

- A language without an entry is silent: its subtitles keep their
  `autoDur()` timing, and `make voice` skips it.
- The clips, music bed and manifest of a language live in
  `src/themes/<theme>/voice/<lang>/`; its manifest, `voice/<lang>/clips.js`,
  calls `voiceClips({...}, '<lang>')`. The theme page lists it too,
  `<script src="voice/<lang>/clips.js"></script>`, after its `shared.js`
  (`make voice` warns when it does not), and keeps the clips of the
  language it plays.
- `make voice THEME=<theme> LANGS=<lang> VOICE_ARGS=--dry-run` lists the
  clips to generate and their cost; without `--dry-run`, it generates them.
  A run never touches the folder of another language. Commit
  `voice/<lang>/` with the change.
- A pronunciation fix goes in the `lexicon` of that language, or the
  dictionary entry of the English `say`.

**Search engines and link previews.** One static page serves every
language of a theme. Each built theme page links to the Markdown version
of each language, with its `hreflang`. With `SITE_URL`, the build adds:

- `hreflang` alternates to the `?lang=` URL of each language, and
  `x-default` to the English page
- one sitemap entry per language, its `<lastmod>` from the theme folder
  and the Markdown version of that language
- no static canonical link: the player sets the canonical link of the
  language it plays, English included, from these `hreflang` alternates

The build embeds the head of each other language in a JSON block,
`<script type="application/json" id="page-languages">`: on a `?lang=`
page, the player sets the title, description, structured data (with its
`inLanguage`) and transcript of that language. `boot()` sets
`<html lang>` of a language other than English, in frozen frames too.

**Languages in progress.** The build publishes a language once it is
complete: its dictionary parses, the page lists it, every entry is
translated, the head keys included, and `src/themes/<theme>.<lang>.md`
exists. `make html` and CI stop on an incomplete language, naming it and
the reason. `make serve` builds in draft mode, `HTML_DRAFTS=1`, to show a
language in progress, a dictionary that does not parse included: it
leaves the language out of the built page (no `hreflang`, sitemap entry,
Markdown link or JSON entry) with one warning line, and `?lang=<lang>`
plays what is translated so far, under the English head, once the page
lists the dictionary. A draft build leaves `output/index.html` up to
date: run `make -B html` to check a strict one.

**Known limits.**

- Link preview crawlers run no JavaScript: the link previews and the
  `social.png` images stay English in every language.
- Search engines that run no JavaScript see the English head. Google
  advises against a URL parameter for the language; a `?lang=` URL keeps
  one page per theme, at the cost of these limits.
- Fonts: `scripts/fonts.sh` downloads the Fontsource `latin` subset of the
  brand fonts, which covers English and the Western European languages
  (French, Spanish, German, Italian, Portuguese...). `make i18n` flags any
  other character, which would render in a fallback font.
- `docs/<theme>/script.md` stays English only.

### Home page and standalone HTML players

`make html` builds `output/index.html`, the home page, and one player per theme,
`output/themes/<theme>/index.html`: `output/` mirrors `src/`, so the links
between the pages are the same in both. The home page links to each theme
folder, `themes/<theme>/`, which only an HTTP server resolves to its
`index.html`: `make serve` is the only way to view the home page and the
players. Each player has its styles, scripts, fonts and images inlined, so it
needs no other file. The animation fits the window, its starry background and
glow filling the window whatever its shape, and plays once, unless loop is
enabled (it is off by default); the controls (home, play/pause, seek bar, time,
speed, loop, subtitles, presenter mode, the language of a translated theme,
fullscreen) hide after a few seconds of playback and come back when the mouse
moves. On narrow windows, the bar drops the time, and below that the speed, loop
and presenter mode buttons unless they are on. Each control shows its name and
shortcut on hover. The home button goes back to the home page (`/`). In a theme
with several languages, the language button, showing the code of the language
playing, opens a menu of its languages, each named in its own language; choosing
one reopens the page in that language on the same subtitle (see
[Languages](#languages)). Playback runs at 1x by default; the speed button
switches between 1x and 0.5x. At 0.5x, only the still moments between
animations stretch, which leaves time to explain the screen; the animations
keep their normal speed. Subtitles are shown by
default; the CC button hides or shows them. Presenter mode hides the subtitles,
plays at 0.5x and holds at each subtitle cue after the first of a scene, before
that cue's animations begin, and again just before each scene fades out, with a
faint pause mark in the top-right corner while it holds; once the picture stands
still until the next hold, it jumps straight to it. Space, Right, PageDown or
the play button resumes. In presenter mode, a step runs from one pause to the
next. Right releases a pause, so the transition plays, or else jumps to the next
pause and holds there. Left plays the previous step, which ends at the current
pause, or restarts the current step if more than 2 s in; it lands playing, so
the step plays and holds again at its end. PageUp/PageDown act as Left/Right.
These keys leave the controls hidden, so a clicker keeps the screen clean.
Shortcuts: Space = play/pause, Left/Right or PageUp/PageDown = previous/next
section (Left first restarts the current section if more than 2 s in), or
previous/next step in presenter mode, S = speed 1x/0.5x, L = loop on/off, C =
subtitles on/off, P = presenter mode on/off, F = fullscreen.

A scene with `sources` (see [Editing](#editing)) lists where its facts
come from on the header band, fading with the scene: one line, "SOURCES"
then each label with an arrow, spaced apart, vertically centered on the
chapter header and right-aligned 32 px left of the progress segments, well
above the content frame. The links that do not fit between the header and
the segments hide behind a "+N" button, which opens a popover listing every
source, one per line, under the header band; a click outside, Escape or a
second click closes it, and it never plays or pauses the video. Each label
is a link that opens in a new tab, paused or playing. The frozen `?t=`
frames never show it, so the videos have no such link.

`make serve` serves the home page on `/` and each player on
`/themes/<theme>/`, over HTTP on `127.0.0.1` (building them first, in
draft mode: see [Languages](#languages)), on port 8000 by default
(`CASPER_PORT` in a Casper workspace); override it with
`make serve PORT=9000`.

A `#t=<time>` fragment opens a player paused at that time, in seconds
(`70`, `70.5`) or `m:ss` as in the time label (`1:10`, `1:10.5`), for
example `http://localhost:8000/themes/human-in-the-loop/#t=70`; Space plays
on. In another language, `?lang=<lang>` comes first, and the time is that
of the language: `/themes/<theme>/?lang=fr#t=70` (see
[Languages](#languages)). Editing the fragment in an open tab jumps there,
paused. An invalid value is ignored, and a reload keeps the current
position over the fragment. While paused, the player writes its position
into the URL in whole seconds (`#t=70`), so copying the URL shares that
moment; playing clears the fragment. Not to be confused with
`?t=<seconds>`, the frozen frame of frame capture, without the player.

`make serve` hot-reloads: edit a file in `src/` and the server rebuilds the
pages, then every open tab reloads by itself and a player resumes at the
same position (a manual reload resumes too; each page keeps its own
position). A failed build prints its error and keeps the last good pages.
The reload script is added to the served pages only, never to the built
files.

`make serve` also serves the Markdown version of each theme on
`/themes/<theme>.md`, and `/themes/<theme>.<lang>.md` in another
language, as `text/markdown` (see
[Markdown versions for coding agents](#markdown-versions-for-coding-agents)),
the site icons on `/favicon.svg` and `/apple-touch-icon.png`, and
`/sitemap.xml` and `/robots.txt` when a build with `SITE_URL` wrote them
(see [Search engines](#search-engines)). Nothing else from `output/` is
served.

### Markdown versions for coding agents

A theme page holds its text, chapter titles and subtitles, inside its
scripts only: a coding agent that fetches `themes/<theme>/` reads almost
nothing. Each theme therefore has a Markdown version, published at
`/themes/<theme>.md`, next to the theme folder:

- the name of the video as the heading, from the theme page's
  `<meta name="markdown-title">` (the page `<title>`, written for search
  results, may extend it), then its `<meta name="description">` as the
  summary, and a link to the player
- one section per chapter, `Chapter <n>: <title>` as the scenes give it,
  with a link to the player at the chapter start
  (`/themes/<theme>/#t=<seconds>`, rounded up to the whole second, so
  that the paused player shows the chapter), then the chapter's subtitles
  joined into one paragraph, HTML tags stripped, and a
  `Sources: [label](url), ...` line when the scene has `sources`
- the hook of the intro under the summary, and the closing subtitle under
  `Outro`

The links are absolute paths from the site root, as the site is served at
a domain root (see [Deployment](#deployment)). The text comes from the
built scenes only, never from `docs/<theme>/script.md`, so it cannot
drift from the video.

`make markdown` writes `src/themes/<theme>.md` with Playwright
(`scripts/export_markdown.py`). The files are committed, like the
`social.png` images: `make html` and CI only copy them to
`output/themes/<theme>.md`, and the build stops if one is missing. Each
built theme page links to its Markdown version with
`<link rel="alternate" type="text/markdown" href="/themes/<theme>.md">`,
an absolute path like the links of the Markdown files, which the build
adds right after the description, hidden themes included. After
any text change, a subtitle, a chapter title, the `markdown-title` or
description of a page, run `make markdown` and commit the updated files
with the change. Never edit them by hand.

A translated theme has one Markdown version per language:
`src/themes/<theme>.<lang>.md`, published at `/themes/<theme>.<lang>.md`
and linked from the theme page with its `hreflang`. Its chapters,
subtitles and source labels come translated from the page in that
language; its heading, summary and fixed labels (`Watch the video`,
`Chapter {n}: {title}`...) from the dictionary; its player links open the
page in that language, `/themes/<theme>/?lang=<lang>#t=<seconds>`. The
export refuses a language with a missing translation (see
[Languages](#languages)).

### Social link previews

The deployed pages carry link preview tags, so a shared link shows a card
on social networks: Open Graph (`og:title`, `og:description`, `og:url`,
`og:image` and its size), an X `summary_large_image` card and a canonical
link. The title and description come from the page's `<title>`, without
the suffix the build adds to theme pages (see
[Search engines](#search-engines)), and `<meta name="description">`; the
build stops if either is missing, with or without the tags. The tags sit
at the top of `<head>`, right after the description, ahead of the inlined
fonts and scripts: crawlers such as Slack's read only the start of a page,
and the build stops if `og:image` comes after the first inline style or
script. These crawlers run no JavaScript: every language of a translated
theme shares its English tags and image, and its canonical link comes from
the player (see [Languages](#languages)).

These tags need the absolute root URL of the site, which `make html` reads
from the `SITE_URL` variable (a make or environment variable; the script,
`scripts/build_html.py`, reads the environment). The Pages workflow sets it
to the URL given by GitHub Pages (see [Deployment](#deployment)). Local
builds leave it empty and print that they skipped the tags. To check them
locally, set it and force the rebuild, as an up-to-date build ignores a new
value:

```bash
make -B html SITE_URL=https://example.com
```

Each page's image is a 1200x630 `social.png` in its folder:
`src/social.png` for the home page, `src/themes/<theme>/social.png` for a
theme, which shows the title card of the intro without its subtitle. The
home image is the card of `src/social.html`, a page made for the capture
alone (the build skips it): the "Temporal shorts" lockup of the home page
header (`.brand` in `home.css`) scaled up, above the order steps of the
Durable Execution intro, on the home page background (`home.css`,
`home.js`). `make social` writes the images with Playwright; they are
committed, so `make html` and CI only copy them next to the built pages.
Nothing in the build detects a stale image, so any change to what an image
shows comes with a `make social` run and the updated PNGs, in the same
commit:

- an intro scene (`scenes/00-intro.js`): its title card, texts, layout or
  the timing of its first subtitle (the capture time is the end of that
  subtitle)
- a shared visual drawn on a title card: `makeTitleBlock`, the logo, the
  star field, the brand colors in `src/styles.css` or `src/shared.js`, the
  fonts
- the home card: `src/social.html` (its texts and layout) and what it
  shares with the home page: the "Temporal shorts" lockup (`.home .brand`
  in `src/home.css`, which the card scales with `--logo`), the background
  (`src/home.css`, the star field of `src/home.js`), the brand styles,
  fonts and logo; the markup and theme cards of `src/index.html` do not
  appear in the image
- an icon of the order steps (`card`, `box`, `truck`, `mail`) or of the
  `check` and `retry` badges: `src/social.html` holds inline copies of
  their paths, to update with their source (`ICONS` in `src/engine.js`)
- a page `<title>` or `<meta name="description">`: check that the image
  still matches the text
- a new theme: `make html` fails without its `social.png`

Look at each changed PNG before committing it.

### Search engines

Search engines see a theme page much as a coding agent does: its text
lives in its scripts. The build therefore adds to each built theme page,
with or without `SITE_URL`:

- a transcript: the text of its Markdown version as HTML, an `<h1>` title,
  an `<h2>` per chapter and the subtitles as paragraphs, without the links
  to the player; a chapter's sources keep their labels only. It sits in
  `<article class="transcript">` after the stage, visually hidden (the
  standard 1px clipped pattern, inline), so that screen readers and
  crawlers read it while the page shows nothing more; a hidden link would
  trap keyboard users, hence none. Only the
  built pages hold it: the frames are captured from `src/`, so it never
  shows in a video. The build stops if it is missing.
- the site name after the `<title>`, `<title> | Temporal Shorts`, for
  browser tabs and search results. The home page `<title>` starts with
  it, and keeps its own; the link preview tags, the structured data and
  the Markdown versions keep the bare title.

With `SITE_URL`, as these need absolute URLs, the build also writes:

- structured data (JSON-LD, schema.org) at the top of `<head>`, after the
  link preview tags: on the home page, a `WebSite` whose parts are the
  listed themes; on a theme page, a `LearningResource` (title,
  description, image, `<meta name="audience">` of the page, topics from
  `THEME_TOPICS` in `scripts/build_html.py`) and a `BreadcrumbList` from
  the home page. The author and publisher are a person, Alexandre Roman:
  the site is no official Temporal site.
- `output/sitemap.xml`, the URLs of the home page and the listed themes
  (hidden cards excluded), a theme once per language (`?lang=<lang>`
  outside English), and `output/robots.txt`, which lets every
  crawler in and points to the sitemap. A build without `SITE_URL`
  deletes those of an earlier one, so that a local server never offers
  the deployed site's URLs.

Each sitemap URL carries as `<lastmod>` the committer date of the last
commit that changed the page's own content, read with `git log`:
`src/index.html` for the home page, the theme folder and its Markdown
version in that language for a theme. The shared sources (`engine.js`,
`styles.css`, `shared.js`, assets) do not count, and uncommitted changes
neither. The dates come from git, not from file times, which a checkout
resets. A shallow clone holds a single commit, whose date would stand for
every page: there, and without git, the build leaves `<lastmod>` out and
says why.

The build stops if a theme page has no `<meta name="audience">`, with or
without `SITE_URL`, or no entry in `THEME_TOPICS` with it.

A theme in several languages gets, with `SITE_URL`, `hreflang` links to
each language and no static canonical link, and the player of a `?lang=`
page writes the head, structured data (`inLanguage`) and transcript of its
language: see [Languages](#languages).

### Site icon

`src/favicon.svg` is the site icon: the official Temporal symbol, its path
and light fill untouched, on a Space Black rounded square, so that it
reads on light and dark browser tabs. `make social` renders it into
`src/apple-touch-icon.png`, 180x180 and opaque, the icon phones show for a
page saved to the home screen; the PNG is committed, like the
`social.png` images. The build copies both to the root of `output/` and
links every page to them right after the description, by absolute path
(`/favicon.svg`, `/apple-touch-icon.png`), like the player's home button;
it stops if either is missing. After a change to `favicon.svg`, run
`make social` and commit the PNG.

### Editing

Each scene lives in its own file in `src/themes/<theme>/scenes/`, so people
editing different scenes never touch the same file.

- Subtitle text: `subs` of the relevant scene. The duration adapts to the
  text length, or to its clip in a theme with a voice-over (run
  `make voice THEME=<theme>` first, see [Voice-over](#voice-over)), and
  shifts everything after it; check with `make timeline THEME=<theme>`,
  then `make preview THEME=<theme> T="<times>"`. Then run `make srt` and
  `make markdown`, and commit the updated `src/themes/<theme>.md` (and
  `src/themes/<theme>/voice/`). In a translated theme, also run
  `make i18n THEME=<theme> I18N_ARGS=--update`, translate the new entries
  and delete the unused ones in each dictionary, before `make markdown`.
- On-screen label: in a translated theme, wrap a new label in `tr()` and
  add its key to each dictionary (see [Languages](#languages)).
- Animation: the scene's `update(t, c, s)` function, where `t` is the scene's
  local time and `c[i]` the moment subtitle `i` starts. Every animation is
  keyed to these cues. Continuous ambient loops (spinners, blinks, dashed
  flows) read the ambient clock `G`, never `t`: 0.5x slows `t` only.
- Presenter stops: presenter mode holds at each cue but the first of a scene,
  and at the end of each scene, just before its fade-out (`fadeOut`, 0.5 s by
  default). If a cue's animation starts a little before its cue, set `stopLead`
  on that subtitle to move its stop that many seconds earlier, strictly before
  the animation, as a step such as `t >= at` already shows at `at`
  (`stopLead: 0.4` for an animation at `c[1] - 0.35`). A scene whose ending
  animation should play straight into the next scene sets `holdBeforeEnd`
  (seconds before its end, or `(c, dur) => seconds` from its cues and duration)
  to hold there instead, before that animation starts. A step whose picture
  stays still from one stop to the next is empty: the player plays through it
  rather than holding the same picture twice, and Left steps back over it. Only
  the live player reads these: rendered frames do not change.
- Centering: the scene's optional `shift`, `[dx, dy]` or `(t, c) => [dx, dy]`,
  translates the whole scene so its composition is centered at (960, 515),
  inside the content frame y 150-880 between the header and the subtitles
  (`make layout` checks it). `pan(t, from, stops, d)` eases between offsets over
  `d` seconds (or a stop's own fourth value) when the layout changes between
  phases.
- Fades: every scene fades in and out over 0.5 s; the optional `fadeIn` and
  `fadeOut` set other durations, for a cut that continues one motion across
  two scenes (meet-temporal zooms into the AI hub this way). A chapter scene's
  header fades with the scene; the optional `headerOutAt` (scene time, or
  `(c, dur) => time`) fades it out earlier, over 0.4 s, for an ending that
  plays without it. The last chapter's `segsOut: true` fades the progress
  segments out with its header, for a cut into an outro that opens on its
  last frame (agents-in-production).
- Sources: the optional `sources` of a scene,
  `[{ label: 'PromptArmor, August 2026', url: 'https://...' }]`, name
  where the facts it shows come from: the live player links to each, and
  the Markdown version lists them under the chapter (run `make markdown`
  after a change). Rendered frames do not change.
- Chapter title: `title` next to `chapter` on the chapter's scene: each
  chapter is one scene, numbered 1, 2, 3... in playing order. The header
  and the progress segments are derived from them; a theme without chapters
  shows neither.
- New scene: create a file in `src/themes/<theme>/scenes/` that calls
  `scene({...})` inside a `{ ... }` block, so its helpers stay local to the
  file; declare them with `const`, as a function declaration inside the
  block leaks to the global scope. Then add one
  `<script src="scenes/...">` line to `src/themes/<theme>/index.html`, in
  playing order. Scripts are classic `<script src>` tags, not ES modules:
  Chromium blocks modules on `file://`, which the renderer uses.
- Helpers: helpers used by two or more themes go in `src/shared.js`
  (engine-level ones, such as geometry and paths, in `src/engine.js`);
  helpers used by one theme only go in `src/themes/<theme>/` (for example
  `src/themes/durable-ai-agents/shared.js`), loaded right after
  `../../shared.js`. Icons follow the same rule: `ICONS` in
  `src/engine.js` holds those of two or more themes, and a theme's
  `shared.js` adds its own with `Object.assign(ICONS, {...})`.
- Paths: a theme page loads the shared files with explicit relative paths
  (`../../styles.css`, `../../engine.js`) and its own scripts from its
  folder (`shared.js`, `scenes/...`). Asset URLs built in JavaScript come
  from `assetUrl('assets/...')` in `src/shared.js`: it resolves them against
  that script, not against the page, and the literal path lets the HTML
  build inline the file.
- Colors, fonts, styles: `:root` and the CSS in `src/styles.css`; in
  JavaScript, the constants `C` (colors) and `RGB` (the brand colors as
  triplets, for translucent tints and glows) in `src/shared.js`.

### Add a theme

1. Copy a theme page, for example `src/themes/durable-execution/index.html`,
   to `src/themes/<theme>/index.html`. Keep its
   `<meta name="viewport">`, which fits the player to phone screens, and
   its `<script src="../../i18n.js"></script>` right after
   `../../engine.js`, which every page loads, translated or not, and
   set its head and its list of scene scripts: `<title>`, written for
   search results; `<meta name="description">`;
   `<meta name="audience">`, who the video is for (`General audience`,
   `Developers`); `<meta name="markdown-title">`, the name of the video,
   the heading of its Markdown version. Add the topics of the video to
   `THEME_TOPICS` in `scripts/build_html.py`. The new folder is a theme as
   soon as its page exists: `--theme` and `THEME=<theme>` accept it, and
   `make html` builds it.
2. Create `src/themes/<theme>/scenes/` with the scene files, and
   `src/themes/<theme>/shared.js` for the helpers of the theme alone,
   loaded right after `../../shared.js`.
3. Add a card linking to `themes/<theme>/` in `src/index.html`; the cards wrap
   and keep the same size, with no CSS change. Its icon animates on hover: give
   it an animation in `src/home.css`, next to those of the other cards. To keep
   the theme unlisted, add the `hidden` attribute to its card
   (`<a class="theme" href="themes/<theme>/" hidden>`): `make html` drops the
   card from the built home page, so the page holds no link to the theme, but
   the theme is still built, rendered, deployed and reachable at
   `themes/<theme>/`. The home page `<meta name="description">` names the
   themes: edit it by hand.
4. Write the script in `docs/<theme>/script.md`.
5. Add the theme to the theme lists at the top of `README.md` and
   `CLAUDE.md`.
6. Run `make social` and commit `src/themes/<theme>/social.png`: the HTML
   build needs it.
7. Run `make markdown` and commit `src/themes/<theme>.md`: the HTML build
   needs it too.
8. Optional, for a voice-over: call `voiceOver()` in the theme's
   `shared.js`, add `<script src="voice/clips.js"></script>` after it in the
   theme page, run `make voice THEME=<theme>` before steps 6 and 7 (the
   voice sets the timings), and commit `src/themes/<theme>/voice/` (see
   [Voice-over](#voice-over)).
9. Optional, other languages: write the theme in English first, then add
   each language with its dictionary (see [Languages](#languages)).

Videos have no maximum length; `make timeline THEME=<theme>` reports it.

Conventions: see `CLAUDE.md`. Brand rules and decision history: see the
project memory in `.claude/project-memory/`.

### Deployment

The `.github/workflows/pages.yml` workflow publishes the home page and the
players to [GitHub Pages](https://docs.github.com/en/pages) on every push to
`main`, or on demand from the Actions tab (`workflow_dispatch`). It runs
`make html` with the runner's Python (make downloads the fonts first with
`scripts/fonts.sh`, the font step of `make setup`), then deploys `output/`:
the pages, their `social.png` images, the Markdown versions of the themes,
the site icons, `sitemap.xml` and `robots.txt`. It builds no video and no
subtitle file, so it needs neither Playwright nor ffmpeg. The checkout
fetches the full history, without file contents beyond the built commit
(`fetch-depth: 0`, `filter: blob:none`), for the `<lastmod>` dates of the
sitemap.

Pull requests to `main` run the same build without deploying: the pages are
attached to the run as the `github-pages` artifact, a tar archive of
`output/` that reviewers can download from the run's summary page.

Before the first run, set the repository's Pages source to "GitHub
Actions" in Settings > Pages.

The site must be served at the root of a domain, a custom domain or a
`<user>.github.io` repository: the player's home button links to `/`,
which a project site under `<user>.github.io/<repository>/` breaks.

The link preview tags, the structured data, `sitemap.xml` and
`robots.txt` hold absolute URLs, as social networks and search engines
require. The workflow takes the site URL from the Pages configuration
(`actions/configure-pages`, custom domain included) and passes it to the
build as `SITE_URL`, so no domain is written in the build or the
workflow. Pull request builds skip that step: their pages have no link
preview tags and no structured data, and `output/` has no sitemap and no
`robots.txt`.

## Contributing

Contributions are welcome: a fix, a clearer subtitle, a new scene or a
whole new theme. Open an
[issue](https://github.com/alexandreroman/temporal-shorts/issues) to
report a problem or discuss an idea, or send a pull request to `main`.
Each pull request builds the HTML pages and attaches them to the run (see
[Deployment](#deployment)), so reviewers can watch the change.

By contributing, you agree that your work is licensed under the
[Apache License 2.0](LICENSE).
