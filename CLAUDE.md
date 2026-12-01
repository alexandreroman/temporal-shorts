# Temporal Shorts

Temporal Shorts: short explainer videos about Temporal, each rendered from a
deterministic HTML animation, silent unless the theme opts in to an
ElevenLabs voice-over (README.md, Voice-over), written in English and
optionally translated into other languages (README.md, Languages). Each
video is a theme:

- `meet-temporal`: Meet Temporal, a video that introduces Temporal to
  everyone who has never heard of it: its creators, Maxim Fateev and Samar
  Abbas, and its lineage from Amazon Simple Workflow Service through the
  Microsoft Durable Task Framework and Uber Cadence, then what it does,
  where it is used, why it matters for AI, Temporal Cloud and Temporal
  today
- `durable-execution`: Introduction to Durable Execution, a video that
  shows everyone the principles of Durable Execution with Temporal
  Workflows
- `human-in-the-loop`: Human-in-the-Loop, how a Temporal Workflow waits
  durably for a person's decision, such as an approval, then resumes where
  it left off
- `durable-ai-agents`: Durable AI Agents, a video that shows a
  non-technical audience how AI agents work and why they need Durable
  Execution with Temporal
- `agent-harness`: Temporal Agent Harness, a presentation of the
  experimental project of the same name for developers: durable agents
  built with the AI SDKs they already use, turns, human approvals, one
  event stream, typed subagents and Code Mode
- `worker-tuning`: Tuning Temporal Workers, a guide for developers and
  SREs: how a Worker takes work, and how to find and fix the bottleneck
  behind a growing Task Queue backlog: Slots, Pollers, the Workflow
  cache, CPU
- `security`: Security with Temporal, a video for security teams that
  follows a payload from the Worker to the Event History: where the code
  runs, TLS, private connectivity and identity, what Temporal stores,
  encryption with your keys, then Temporal Proxy, which keeps credentials
  and encryption out of the Workers, calls across Namespaces with Temporal
  Nexus, and Temporal Cloud's compliance: certifications, yearly
  third-party audits, the Trust Center
- `temporal-proxy`: Temporal Proxy 1.0, a news short for security teams
  and developers: the 1.0 release, ready for production and supported;
  without it, every Worker carries an address, credentials and encryption
  code; with it, one gateway adds TLS, credentials and the full Namespace
  name, encrypts payloads with data keys wrapped by your KMS, and runs as
  a shared service of a central platform team, one policy for every team
- `ai-agent-security`: AI Agent Security, a video for everyone that tells
  real AI agent incidents of 2026, one per chapter, and Temporal's role in
  each: sandboxed tools, keys kept with their team, behind Nexus, human
  approvals in code the model cannot bypass, the Event History as a
  searchable audit trail
- `agents-in-production`: AI Agents in Production, a video in English with
  a French translation (`?lang=fr`) for the Tech.Rocks event in Paris,
  unlisted (hidden home card): for developers, architects and CTOs, how
  Temporal records each step of an AI agent as an event, so that after a
  crash another instance replays the events to catch up and carries on,
  with nothing redone and no token wasted, then the Event History as the
  agent's audit trail in the Temporal UI (input, result, time of each
  decision), then a human approval (human in the loop: the agent waits
  as long as needed without staying active, a durable timer keeps
  counting, a restart keeps its context, and the approval's Signal
  resumes it); its thread runs on into the end card

No theme is the default: make targets cover every theme, in each of its
languages, unless `THEME=<theme>` or `LANGS="<codes>"` narrows them, and the
per-theme scripts require `--theme` (`--lang` defaults to `en`). A home page
(`src/index.html`) lets viewers pick a theme.

See [README.md](README.md) for full documentation.

## Tech stack

- HTML, CSS and vanilla JavaScript (1920x1080 animated pages, `renderAt(t)`)
- Python with Playwright (headless Chromium frame capture)
- ffmpeg (H.264 encoding, segment concatenation)
- Make

## Build & run

```bash
make setup                   # venv, Playwright Chromium, fonts
make timeline                # every theme: scenes, timings, TOTAL duration
make layout                  # every theme: content inside the frame y 150-880
make preview THEME=<theme> T="12 40 136"  # contact sheet -> output/preview.png
make voice                   # ElevenLabs clips of the voiced themes, committed
make i18n                    # translation check of every non-English language
make i18n THEME=<theme> LANGS=fr I18N_ARGS=--update  # create/complete fr.js
make render                  # output/<theme>.mp4 for every out-of-date theme
make render SUBS=off         # same, no subtitles: output/<theme>-nosubs.mp4
make render LANGS=fr         # another language: output/<theme>.fr.mp4
make srt                     # output/<theme>.srt for every out-of-date theme
make markdown                # Markdown for agents, committed: src/themes/*.md
make social                  # link preview images + touch icon, committed
make html                    # home page + one HTML player per theme
make serve                   # hot-reload home page on CASPER_PORT, else 8000
make clean                   # delete output/ (every generated file)
```

To show any moment of a theme, use
`http://localhost:<port>/themes/<theme>/#t=<time>`, `<port>` being the
`make serve` port and `<time>` seconds or `m:ss` (scene and cue starts from
`make timeline THEME=<theme>`); start `make serve` first if it is not
running, and open the link in a browser when one is available. The player
opens paused there. A reload keeps the viewer's position over the
fragment: change `#t=` to jump. Pausing writes the position into the URL
in whole seconds (`#t=70`), so a paused viewer can share it; playing
clears it. `?t=` is the frozen capture frame, without the player. A page
in another language takes `?lang=<l>` before the fragment:
`http://localhost:<port>/themes/<theme>/?lang=<l>#t=<time>`, `<time>` in
that language's timings (`make timeline THEME=<theme> LANGS=<l>`); the
frozen frame is `?t=12&lang=<l>`.

**Every report of a change to a page ends with its timecode links**, with
no exception: one link per changed moment (a scene, a subtitle, a label,
a transient effect), grouped by theme, the time a second or more inside
the changed subtitle window or at the exact moment of a brief effect, with
`?lang=<l>` for a change in another language;
`http://localhost:<port>/` for the home page. This holds for work done by
subagents: ask them for the times, and give the links in the answer. A
change with no visible effect (a refactor that keeps frames identical)
gets no link, and the report says so.

`preview` requires `THEME`, and takes one language at most (`LANGS=<l>`).
Outputs of another language add its code: `output/<theme>.<l>.mp4`,
`<theme>.<l>-nosubs.mp4`, `<theme>.<l>.srt`, `src/themes/<theme>.<l>.md`.
Each MP4, SRT or Markdown file rebuilds only when the shared sources or its
own theme in its language change (see README.md); `-B`
forces a rebuild.

In Casper (`.casper.json`), Run (`casper run`) serves the home page and the
HTML players on `CASPER_PORT` (8000 where it is unset), Render
(`casper run render`) renders every theme into `output/<theme>.mp4`; new
workspaces run `make setup` automatically.

## Modules

- `src/`: the animations, one file per concern so parallel edits rarely
  conflict:
  - `index.html`, `home.css`, `home.js`: home page, one card per theme,
    linking to `themes/<theme>/`; `make html` drops a card with the
    `hidden` attribute from the built page, so the theme is unlisted but
    still built and reachable by its URL; cards list no languages (the
    player picks them); `home.js` draws its star field
  - `social.html`: link preview card of the home page: the home page
    lockup (`.brand` in `home.css`) at a larger `--logo`, above a still
    step chain of the durable-execution intro, on the home page
    background; captured by `make social` only, not a site page; its icons
    are copies, see the comment above the chain
  - `styles.css`: brand styles and live-player CSS
  - `engine.js`: timeline, easing and layout helpers, SVG path helpers
    (`setD()`, `sCurveD()`, `roundedPath()`, `pointAlong()`), DOM writes
    that skip unchanged values (`setHtml()`, `setText()`), icons,
    components, star field and `boot()`, called last by every theme page
    (builds the scenes, then freezes on `?t=` or starts the player);
    `translateScenes()`, run first by `buildAll()`: subtitle `text` and
    `say`, chapter titles and source labels into the page language;
    chapter titles come from the scenes; the voice-over: `voiceOver()`,
    called by a voiced theme's `shared.js`, its `languages` option the
    voice of each other language (none: silent), `voiceClips(map, lang)`,
    called by its generated `voice/clips.js` (`voice/<lang>/clips.js`),
    keeping the clips of the page language, `spokenText()` (`say` or the
    stripped `text`, then the lexicon) and `subDur()`, the clip duration
    (after the `trim` and `tempo` of `voiceOver()`) plus `VOICE_PAD` for a
    voiced subtitle, `autoDur()` otherwise
  - `shared.js`: brand constants and components used by two or more
    themes (`C`, `RGB` and `WEB_UI` colors, `TILE_BORDER`, `assetUrl()`
    and `LOGO`, the lockup and Temporal Cloud zone, tiles, tags, glows,
    step rows, the agentic loop (`makeAgentLoop()`), the lunch example
    (`LUNCH_STEPS`, `LUNCH_HISTORY`) with its CONTEXT panel and blocks
    (`makeMemory()`, `makeMemBlocks()`), app and TEMPORAL panels, the app
    panel of numbered step lines (`makeLinesApp()`), the Event History
    card, the code card of TypeScript lines (`makeCodeCard()`,
    `highlightJs()`, `setCodeLine()`), status tags, counters, crash and
    takeover effects, the recap row of benefit tiles, small animation
    helpers such as `popScale()` and `backPop()`, camera and motion
    helpers (`makeCamera`, `setCamera`, `shot()`, `shake()`, `OFF_SHOT`,
    `hash`, ripples, sparks on paths), title and end cards, the security
    components of security and temporal-proxy (the transfer payload card,
    `makePayload()`, with its padlock and scramble; the zones YOUR
    ENVIRONMENT and TEMPORAL, `makeZones()`, `placeZones()`,
    `frameLaneEdges()`; the TLS tube, `makeTube()`; the red verdict tags;
    Worker tiles with language logos and chips, `makeWorkerTile()`; the
    TEMPORAL PROXY box, `makeProxy()`; YOUR KMS, `makeKms()`, the data key
    tag and its trip to the KMS, `makeKeyTag()`, `kmsTrip()`, and the
    stored payload rows, `makeStoredRow()`)) and the
    whole "What you can build" chapter, `useCaseScene()`; icons used by
    two or more themes are in `ICONS` in `engine.js`, the others in their
    theme's `shared.js`
  - `i18n.js`: languages, loaded by every theme page right after
    `engine.js`: `LANG` from `?lang=` (default `en`), `translations()`,
    called by the dictionaries, `tr(key, vars)` for on-screen labels
    (`{name}` placeholders; a missing entry falls back to English and is
    recorded), `trOptional()`, `pageLanguages()`, `i18nReport()` for the
    scripts
  - `player.js`: live-mode player (`startPlayer()`), with a button back to
    the home page; opens paused at a `#t=<time>` URL fragment; links the
    optional `sources` of the current scene (`[{ label, url }]`); in a
    translated theme, one language button showing the current code
    (`EN`), whose menu names each language in its own language; choosing
    one reopens the same subtitle in that language with the same playback
    state; on a `?lang=` page, the translated head, JSON-LD and
    transcript from the build's `#page-languages` JSON block; the
    canonical link of the played language, English included, from its
    static `hreflang` alternate
  - `themes/<theme>/index.html`: theme page, stage skeleton and the
    ordered `<link>` / `<script>` list: shared files as `../../<file>`,
    the theme's own scripts relative to its folder, then `boot()`; its
    head holds the viewport meta, the `<title>` (written for search
    results), `<meta name="description">`, `<meta name="audience">` (who
    the video is for, for the structured data) and
    `<meta name="markdown-title">` (the name of the video, heading of its
    Markdown version)
  - `themes/<theme>/`: the theme's own scripts, e.g.
    `themes/durable-ai-agents/shared.js` (extra icons, `makeApp`, the
    context block size `MEM_BLOCK`, the bill, the takeover of chapters 6
    and 7, the booking ticket) or
    `themes/worker-tuning/shared.js` (the Worker diagram shared by its
    chapters, `makeWorkerDiagram()` and `placeWorkerDiagram()`: Task Queue
    lanes, Pollers, Slots, Workflow cache, readouts, meters, the
    `Worker.create()` code card and the bottleneck markers, driven by one
    state object per frame; the mini Worker of its intro and outro)
  - `themes/<theme>/i18n/<lang>.js`: one language of a theme,
    `translations('<lang>', {...})`: strict JSON, full-line `//` comments
    above it, keys the exact English texts (subtitles, chapter titles,
    source labels, `tr()` labels, the whitespace-collapsed page head
    texts, the Markdown export labels of `EXPORT_KEYS` in `common.py`), an
    empty value not translated yet; listed by the theme page right after
    `../../i18n.js`; the languages of a theme are `en` and these files
  - `themes/<theme>/voice/`: a voiced theme's clips, one per spoken
    subtitle, named after a hash of what shapes their audio, its optional
    music bed (`music-<hash>.mp3`, the `music` of `voiceOver()`, one
    stable Eleven Music track longer than the video), and `clips.js`, the
    clips' manifest with durations, loaded by the theme page after its
    `shared.js`; written by `make voice` and committed, never edited by
    hand; `voice/<lang>/` holds the same for another language, its
    `clips.js` listed by the page too
  - `social.png`, `themes/<theme>/social.png`: 1200x630 link preview
    image of each page (`social.html`, or the intro title card), written by
    `make social` and committed
  - `favicon.svg`: site icon, the official Temporal symbol (path and fill
    untouched) on a Space Black rounded square; `apple-touch-icon.png`:
    its 180x180 opaque PNG for phones, written by `make social` and
    committed; the HTML build copies both to the root of `output/`
  - `themes/<theme>.md`: Markdown version of a theme for coding agents,
    next to its folder: the page `markdown-title` and description, then one
    section per chapter with an absolute link to the player at its start
    (`/themes/<theme>/#t=<s>`), its subtitles as prose and its `sources`
    links; written by `make markdown` from the scenes and committed, never
    edited by hand.
    The HTML build copies it to `output/themes/<theme>.md` and links each
    theme page to it (`<link rel="alternate" type="text/markdown"
    href="/themes/<theme>.md">`); `themes/<theme>.<lang>.md` is the same in
    another language, its heading, summary and labels from the dictionary,
    its player links `/themes/<theme>/?lang=<lang>#t=<s>`
  - `themes/<theme>/scenes/`: one file per scene (subtitles and
    animations), wrapped in a `{ ... }` block so its helpers stay local
    (declare them with `const`: a function declaration inside the block
    leaks to the global scope); each chapter is one scene, which sets
    `chapter` and `title`; `shift` (`[dx, dy]` or `(t, c) => [dx, dy]`,
    see `pan()`) centers the composition at (960, 515)
- `scripts/`: setup, fonts (`fonts.sh`, run by `setup.sh` and any make
  target when the fonts are missing), voice-over (`voice.py`: the
  ElevenLabs calls of `make voice` (speech and music), with the API key
  from `ELEVENLABS_API_KEY` or the git-ignored `.env`; `voice_track.py`: the
  clip checks and the audio track mix that renders and exports import,
  their only voice-over prerequisite), preview, parallel
  render, timeline, layout check (`layout_check.py`), translation check
  (`i18n_check.py`, `make i18n`: missing, unused or empty entries,
  placeholders, characters outside the fonts' latin subset, visible
  English text; `--update` creates or completes a dictionary and lists it
  on the page), SRT and Markdown export
  (`export_markdown.py`), social images and touch icon
  (`social_images.py`), HTML build and server (which also serves the
  Markdown versions, site icons, sitemap and robots); the per-theme
  scripts require `--theme` (no default) and take `--lang`; `common.py`
  reads the dictionaries (`theme_languages()`, `read_translations()`,
  which exit on an error, and `dictionary_language()`,
  `parse_translations()`, which raise `ValueError` for the draft HTML
  build). The HTML build adds the hidden
  transcript (built pages only, so frames are unaffected), the
  ` | Temporal Shorts` title suffix and the site icons, and, only with
  `SITE_URL`, link preview tags, JSON-LD (personal author: no official
  Temporal site; topics in `THEME_TOPICS`), `sitemap.xml` (git lastmod)
  and `robots.txt` (README.md, Search engines); for a translated theme,
  the `#page-languages` JSON block (head, JSON-LD with `inLanguage`,
  transcript of each language), the Markdown alternates
  with `hreflang` and, with `SITE_URL`, `hreflang` links, one sitemap
  entry per `?lang=` URL and no static canonical link (README.md,
  Languages)
- `.github/workflows/pages.yml`: on push to `main`, full blobless history
  (sitemap dates), `make html` with `SITE_URL` from
  `actions/configure-pages`, deploy `output/` to GitHub Pages (no video,
  no SRT), served at a domain root; pull requests build only and attach
  the pages as an artifact (README.md, Deployment)
- `docs/<theme>/script.md`: full script of a theme: subtitles, timings,
  visuals
- `output/`: generated `<theme>.srt`, `<theme>.mp4` (`<theme>.<lang>.*` in
  another language), and the HTML pages at the same paths as in `src/`:
  `index.html`, `themes/<theme>/index.html`, with the copied
  `themes/<theme>[.<lang>].md`

## Agents

Use the following agents (from the
[skillbox](https://github.com/alexandreroman/skillbox)
plugin) for all code tasks:

- **code-writer** — for ANY task that writes,
  modifies, or refactors code. This includes
  one-line fixes, import changes, visibility
  tweaks, and adding assertions. Never edit
  source files directly — always delegate to
  this agent.
- **code-reviewer** — for read-only code review
  before merging or when investigating issues.

## Memory

At the start of every conversation, read
`.claude/project-memory/MEMORY.md` to load
project context from previous conversations.

Use the **project-memory** skill (from the
[skillbox](https://github.com/alexandreroman/skillbox)
plugin) proactively — without being asked — whenever
the conversation reveals project decisions, deadlines,
team context, external references, workflow preferences,
or corrective feedback worth persisting across
conversations.

**Important:** Always use the **project-memory**
skill to persist information. Never use the built-in
auto-memory system (`~/.claude/projects/.../memory/`)
for project decisions or context — it is local and
not shared with the team.

## Conventions

- Line length limits for readability:
  - Text / Markdown: 80 columns max
  - Code: 120 columns max
- Follow standard Markdown conventions: blank line
  before and after headings, blank line before and
  after lists, fenced code blocks with a language tag
- Always use the latest LTS or stable version of
  languages, frameworks, and libraries. Check the
  official documentation or use available tools
  (e.g. context7) to verify current versions before
  choosing a dependency.
- Everything in this repository is in English: video text, docs, code
  comments, commit messages. No em dash in subtitles or on-screen labels.
  The only other languages are the translations of the dictionaries
  (`src/themes/<theme>/i18n/<lang>.js`) and their exports.
- Every theme is written in English, its source language, even one meant
  first for another audience; another language is a dictionary on top
  (README.md, Languages), picked with `?lang=<l>` on the same page.
  `docs/<theme>/script.md` stays English.
- In a translated theme, a new on-screen label goes through `tr()` (or
  `translate="no"` for code and product names), and a text change also
  updates every dictionary: run
  `make i18n THEME=<theme> I18N_ARGS=--update`, translate the new entries,
  delete the unused ones, until `make i18n` passes; then `make layout`,
  `make srt` and `make markdown` with `LANGS`, and commit the dictionaries
  and the `src/themes/<theme>.<l>.md` files.
- Videos have no maximum length (`make timeline THEME=<theme>` reports
  it). Key every animation to `c[i]` (subtitle start) so timings follow
  text changes. Continuous ambient loops (spinners, blinks, dashed flows)
  read the ambient clock `G`, never `t`: 0.5x slows `t` only.
- Keep rendering deterministic (no `Math.random`): parallel workers render
  segments independently.
- Use classic `<script src>` tags, not ES modules: Playwright opens
  `src/themes/<theme>/index.html` over `file://`, where Chromium blocks
  `type="module"`.
- New scene: add a file in `src/themes/<theme>/scenes/` and one `<script>`
  line in `src/themes/<theme>/index.html`, in playing order.
- New theme: follow the checklist in README.md, "Add a theme".
- Relative URLs must work from `src/` and `output/` alike: theme pages
  live two folders below the home page. Link to folders
  (`themes/<theme>/`): `make serve` is the only way to view the HTML pages.
  The absolute links are the player's home button, `/`, the player
  links of the Markdown versions, `/themes/<theme>/`, and the theme
  pages' links to their Markdown versions, `/themes/<theme>[.<l>].md`,
  and the
  site icons, `/favicon.svg` and `/apple-touch-icon.png`: the site is
  served at a domain root.
  Build asset URLs in JS with `assetUrl('assets/...')` (`src/shared.js`),
  which resolves them against the script, not the page: Playwright opens
  theme pages over `file://` to render frames.
- Live-mode player code (`startPlayer()`, `.live` CSS) must never affect the
  frozen `?t=` mode: rendered frames must stay pixel-identical.
- After changing an intro scene, a page title, `src/social.html`, the
  home page lockup or background, or `src/favicon.svg`, run `make social`
  and commit the `social.png` images and `src/apple-touch-icon.png`: CI
  only copies them.
- Check frames with `make preview` before `make render`; after a text change
  (a subtitle, a chapter title, a page `markdown-title` or description), run
  `make srt` and `make markdown`, update `docs/<theme>/script.md`, and commit
  the `src/themes/<theme>.md` files: CI only copies them. In a voiced theme,
  run `make voice THEME=<theme>` first (render, SRT and Markdown refuse
  missing or stale clips) and commit `src/themes/<theme>/voice/`; a
  pronunciation fix goes in the subtitle's `say` or the theme's `lexicon`,
  never in its displayed `text`.
- `make voice` spends ElevenLabs credits: try changes with
  `VOICE_ARGS=--dry-run` first, and never commit test clips.
- Compositions stay inside the content frame y 150-880 (scene `shift`
  included), centered on y 515 when shorter, spanning at least 440 px;
  `make layout` checks every scene.
