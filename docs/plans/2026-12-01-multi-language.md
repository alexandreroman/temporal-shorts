# Multi-language themes: design and plan

**Goal:** a viewer can switch the language of a theme; English is the
default and every theme has it; each theme declares its other languages.
**Detail:** tests (the checks are the make targets: there is no unit-test
suite in this repository).
**Orchestrator:** AI.

## What the user said

- Multi-language support, switchable per theme, English by default.
- Languages are available per theme; a theme may have several.
- English is mandatory in every theme (`agents-in-production`, built in
  French in another workspace, gets an English source before it ships).
- The language is chosen with a query parameter: `?lang=fr`.
- No existing theme is translated now: the mechanism is proven with a test
  language that is never committed.

## Design

### Translations: one dictionary per theme and language

- English is the source: scenes, subtitles and page heads stay written in
  English, as today.
- `src/themes/<theme>/i18n/<lang>.js` holds one language of one theme:
  `translations('fr', { "<English text>": "<translation>", ... });`. The
  object is strict JSON (double quotes, no trailing comma); full-line `//`
  comments are allowed above it. Python reads the same file
  (`read_translations()`), so the HTML build needs no browser.
- The languages of a theme: `en`, then the stems of its `i18n/*.js` files.
  The theme page loads each dictionary with a classic
  `<script src="i18n/<lang>.js">` line, right after `../../i18n.js`.
- Keys are the exact English strings. Subtitle `text`, chapter `title` and
  `sources[].label` are translated by the engine, with no scene edit. An
  on-screen label is translated where the scene wraps it:
  `tr('Over $1,000: manager approval')`, with `{name}` placeholders for
  values (`tr('Day {n}', { n })`). Page heads: the keys are the whitespace
  collapsed `<title>`, description, `audience` and `markdown-title`.
- A subtitle's `say` (voice only): its translation is the dictionary entry
  of the English `say` when one exists, else the translated text; `say: ''`
  stays silent in every language. Pronunciation fixes of a language go in
  its voice lexicon.
- A missing or empty entry falls back to English and is recorded: the live
  page still plays while a translation is in progress, as with missing voice
  clips; renders, SRT and Markdown exports refuse a language with missing
  subtitle, title or source entries.
- Subtitle timings follow the translated text (`autoDur()` or the clip of
  that language), and scenes key their animations to `c[i]`: one dictionary
  entry per subtitle keeps the cue count equal in every language.

Rejected: `{ en, fr }` objects inline in the scenes, which make every new
language an edit of every scene file.

### Runtime

- `src/i18n.js`, loaded after `engine.js` on every theme page: `LANG` from
  `?lang=` (default `en`; an unknown language plays in English with a
  console warning), `translations()`, `tr()`, `trOptional()`,
  `pageLanguages()` and `i18nReport()` for the scripts.
- English frames stay pixel-identical: with `LANG` `en`, `tr()` returns its
  key, and nothing else changes in the DOM of the frozen `?t=` mode.
- Frozen captures add the language: `index.html?t=12&lang=fr`.

### Player and pages

- Live player: when a theme has two languages or more, one language
  button in the control bar, showing the current code (`FR`), opens a menu
  of the languages, each named in its own language; choosing one reloads with
  `?lang=<code>` (no parameter for English) on the same subtitle, playing
  state kept, through a `sessionStorage` record. Its saved position is per
  language. `#t=` keeps working and is in the time of the page's language.
- In live mode, a page in another language takes its translated head and
  transcript from a JSON block that the HTML build embeds: `<html lang>`,
  title, description, JSON-LD (`inLanguage`), transcript; the player sets
  the canonical link of every language, English included, from the static
  `hreflang` alternate of the language it plays.
- HTML build: `hreflang` alternates (`en`, each language, `x-default`) and
  sitemap entries for each `?lang=` URL when `SITE_URL` is set; a theme with
  translations has no static canonical link (one static page serves every
  language); Markdown alternates `/themes/<theme>.<lang>.md`. The home page
  lists no languages: the viewer picks one in the player. `make html`
  refuses an incomplete language; `make serve` (`HTML_DRAFTS=1`) skips it
  with a warning, so a translation in progress never blocks the site.
- Known limits of `?lang=`: link preview crawlers run no JavaScript, so link
  previews and `social.png` stay English.

### Outputs and make targets

| Output       | English                     | Other language `<l>`            |
| ------------ | --------------------------- | ------------------------------- |
| Video        | `output/<theme>.mp4`        | `output/<theme>.<l>.mp4`        |
| No subtitles | `output/<theme>-nosubs.mp4` | `output/<theme>.<l>-nosubs.mp4` |
| SRT          | `output/<theme>.srt`        | `output/<theme>.<l>.srt`        |
| Markdown     | `src/themes/<theme>.md`     | `src/themes/<theme>.<l>.md`     |
| Voice clips  | `voice/`                    | `voice/<l>/`                    |

- `LANGS=<codes>` narrows every target next to `THEME=` (`LANG` is a shell
  locale variable, so it cannot be the name); empty means every language of
  each theme. `preview` takes at most one language.
- `make i18n [THEME=] [LANGS=] [I18N_ARGS=--update]`: the translation check
  (below); `--update` creates or completes a dictionary with empty entries
  and adds its script tag to the page.
- `docs/<theme>/script.md` stays English only.

### Voice-over

`voiceOver(config)` keeps its options and gains `languages`:
`{ fr: { voiceId, language: 'fr', lexicon, tempo, ... } }`, merged over the
English config for that language, except `lexicon`, which belongs to each
language (none: `{}`). A language with no entry is silent. The
clips and music bed of a language live in `voice/<lang>/` with their
manifest `voice/<lang>/clips.js`, which calls `voiceClips(map, 'fr')` and
which the page lists. `make voice` takes `--lang` and never touches the
folder of another language.

### Translation check (`scripts/i18n_check.py`)

Per theme and translated language, it fails on: a dictionary not listed by
the page or listed but missing; a parse error; missing entries (subtitles,
titles, sources, head keys, and the `tr()` keys met while rendering a
frame every 0.1 s); unused entries; placeholders that differ from
the key; characters outside the Fontsource `latin` subset of the brand
fonts; visible text left in English (a text node visible in both languages
at the same subtitle, with a letter, outside `[translate="no"]`, and not a
value of the dictionary). Code cards carry `translate="no"`.

### Rulings

- Ruling: superlite's script machinery (implementer pool, `run_tests`,
  `commit_task`) is not used (because the repository has no unit-test suite
  and CLAUDE.md requires `skillbox:code-writer` for every code edit): tasks
  run as code-writer agents in waves, the coordinator commits by path, a
  `superlite:final-reviewer` and a `skillbox:code-reviewer` review the end.
- Ruling: the player UI stays English (because only the video text is
  content).
- Ruling: existing scenes are not wrapped in `tr()` now (because no theme is
  translated): the first translation of a theme wraps its labels, guided by
  the visible-text check.
- Ruling: language codes match `^[a-z]{2}$`; `en` never has a dictionary.

## Plan

```mermaid
flowchart LR
  T1[JS runtime]
  T2[Python common and exports]
  T3[Makefile]
  T4[voice]
  T5[HTML build and serve]
  T6[player]
  T7[i18n check]
  T8[docs and memory]
  %% taskgraph
  T1 --> T6
  T1 --> T7
  T2 --> T7
  T1 --> T4
  T2 --> T4
  T2 --> T5
  T4 --> T8
  T5 --> T8
  T6 --> T8
  T7 --> T8
  T3 --> T8
```

Wave 1: T1, T2 and T3 in parallel. Then the coordinator writes the test
fixture: `src/themes/human-in-the-loop/i18n/fr.js`, pseudo-translated, and
its script tag; never committed (`.git/info/exclude`, commits by path).
Wave 2: T4, T5, T6, T7 in parallel. Wave 3: T8, fixture removed, reviews.
Agents never commit; the coordinator commits each task by path.

### T1 JS runtime

**Owns:** `src/i18n.js` (new), `src/engine.js`, `src/shared.js` (only
`translate="no"` on the code card root), `src/themes/*/index.html` (the
`../../i18n.js` line after `../../engine.js`).
**Produces:**
- `LANG: string`, e.g. `?lang=fr` -> `'fr'`, no parameter -> `'en'`.
- `translations(lang, dict)`; throws on `'en'`, a bad code, a second call
  for the same language.
- `tr(key, vars = {}) -> string`, e.g. LANG `fr`, dict `{"Day {n}": "Jour
  {n}"}`: `tr('Day {n}', { n: 3 })` -> `'Jour 3'`; LANG `en` -> `'Day 3'`;
  missing key -> `'Day 3'` and the key recorded as missing.
- `trOptional(key) -> string | undefined`, records nothing missing.
- `pageLanguages() -> string[]`, e.g. `['en', 'fr']`.
- `i18nReport() -> { lang, missing: string[], used: string[], shown:
  string[] }` (`shown`: the strings `tr()` returned).
- `buildAll()` translates `title`, subtitle `text` and `say`, and
  `sources[].label` before the timings.
- `voiceOver({ ..., languages: { fr: {...} } })`; `VOICE` null for a
  language with no entry; `voiceClips(map, lang = 'en')` keeps the map of
  `LANG` only.
**Checks:** `make timeline layout` pass; English frames identical to the
baseline in `/tmp/ml-baseline` (coordinator compares).

### T2 Python common and exports

**Owns:** `scripts/common.py`, `timeline.py`, `layout_check.py`,
`preview.py`, `render_video.py`, `export_srt.py`, `export_markdown.py`.
**Produces (common.py):**
- `theme_languages(theme) -> list[str]`, e.g. -> `["en"]`, with
  `i18n/fr.js` -> `["en", "fr"]`.
- `read_translations(theme, lang) -> dict[str, str]`, e.g. a file
  `translations('fr', {"Hello": "Bonjour"});` -> `{"Hello": "Bonjour"}`;
  exits with the file and the reason on a bad file.
- `head_key(text) -> str`: whitespace collapsed and stripped.
- `lang_suffix(lang) -> str`: `"en"` -> `""`, `"fr"` -> `".fr"`.
- `add_lang_argument(parser)`: `--lang`, default `en`, a language of the
  theme (checked after parsing by `check_lang(theme, lang)`).
- `theme_markdown(theme, lang="en") -> Path`; `page_url(theme, lang="en")`.
- `open_page(pw, theme, lang="en", require_translations=True)`: adds
  `&lang=`; exits when `i18nReport().missing` is not empty and
  `require_translations`.
Every script takes `--lang`; outputs follow the table of the design;
Markdown player links carry `?lang=<lang>` before `#t=`, and its heading
and description come from the dictionary.
**Checks:** English outputs unchanged (`make srt markdown` gives the same
files; `git diff` empty on `src/themes/*.md`).

### T3 Makefile

**Owns:** `Makefile`. `LANGS`, every target over (theme, language) pairs,
outputs and per-language prerequisites as in the design (a dictionary or
the clips of a language rebuild that language only), the `i18n` target
running `scripts/i18n_check.py --theme <t> --lang <l> $(I18N_ARGS)` for each
pair other than English (with `THEME` and `LANGS` given it runs even when
the dictionary does not exist yet), errors on an unknown `LANGS`.
**Checks:** `make -n render srt markdown` lists the same English targets
as before; `make -n render LANGS=fr THEME=human-in-the-loop` with the
fixture lists `output/human-in-the-loop.fr.mp4`.

### T4 Voice-over per language

**Owns:** `scripts/voice.py`, `scripts/voice_track.py`. `--lang`; clips,
music and manifest in `voice/<lang>/` for a language other than English;
the manifest calls `voiceClips(map, '<lang>')`; cleanup limited to that
folder (never the subfolders of `voice/` for English); a language without a
voice is skipped with a message. **Checks:** `--dry-run` only, never a
real API call.

### T5 HTML build and serve

**Owns:** `scripts/build_html.py`, `scripts/serve_html.py`, `src/home.css`.
Everything of "Player and pages" on the build side; the JSON block is
`<script type="application/json" id="page-languages">` before the first
body script (the player reads it from `boot()`):
`{ "fr": { "title", "description", "structuredData", "transcript" } }`;
it exits when a head key or a language's Markdown file is missing.
Serves `/themes/<theme>.<lang>.md`.
**Checks:** `make html` output unchanged for every theme page without
translations (compare with a build of the start commit).

### T6 Player

**Owns:** `src/player.js`, `src/styles.css` (live CSS only). Language
button and menu, switch on the same subtitle, per-language saved state, the
translated head and transcript from `#page-languages`. Nothing in frozen
mode.

### T7 Translation check

**Owns:** `scripts/i18n_check.py` (new). As in the design.
**Checks:** on the fixture, reports the untranslated labels of
human-in-the-loop; `--update` on a copy adds empty entries.

### T8 Docs and memory

**Owns:** `README.md` (a "Languages" section; Add a theme, make targets,
Voice-over, Markdown, Search engines), `CLAUDE.md` (Build & run, Modules,
timecode links with `?lang=`), a project-memory note.

## Review focus

- English frames, SRT, Markdown and HTML pages unchanged.
- A missing translation never silently ships: render, SRT, Markdown and the
  HTML build refuse it.
- Make prerequisites: an English output never depends on a dictionary.
- Voice: no API call in tests; no file of another language deleted.
- Frozen mode untouched by the player changes.
