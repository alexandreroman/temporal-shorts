# The HTML pages need only the standard library: `make html` and `make serve` run on the system python3 right after a
# clone. Frames need Playwright, which `make setup` installs in the virtualenv: used as soon as it exists.
# Override with: make html PY=python
PY := $(if $(wildcard .venv/bin/python),.venv/bin/python,python3)

# Recipe line that stops with a hint, not a Python traceback, when $(PY) cannot import the modules $(1) (before
# `make setup`). Inside a recipe, it runs only when the target is rebuilt: an up-to-date MP4 or SRT stays so.
require = @$(PY) -c "$(foreach module,$(1),import $(module);)" 2>/dev/null || \
	{ echo "$(PY) cannot import $(1): run make setup first, or pass PY=<python with $(1)>" >&2; exit 1; }

# A pin bump in requirements.txt leaves an older venv with a Playwright whose Chromium build is missing ("Executable
# doesn't exist"). The stamp, written by setup.sh, stands for the venv packages: as an order-only prerequisite of the
# Playwright targets, it reruns setup.sh when requirements.txt or setup.sh changes, without marking an up-to-date MP4
# or SRT as stale. VENV expands to it only when the targets run on the venv: empty on the system python3, before
# `make setup`, and with PY=<other python>, which must not trigger a setup.
VENV_STAMP := .venv/.requirements
VENV := $(if $(filter .venv/bin/python,$(PY)),$(VENV_STAMP))

# One video per theme: src/themes/<theme>/index.html plays the scenes of its folder; src/index.html is the home page.
ALL_THEMES := $(patsubst src/themes/%/index.html,%,$(wildcard src/themes/*/index.html))

# timeline, layout, voice, i18n, render, srt and markdown cover every theme; THEME=<theme> restricts them to one.
# preview needs one.
THEME ?=
ifeq ($(THEME),)
THEMES := $(ALL_THEMES)
else ifeq ($(filter $(THEME),$(ALL_THEMES)),)
$(error Unknown THEME=$(THEME). Valid themes: $(ALL_THEMES))
else
THEMES := $(THEME)
endif

# The languages of a theme: English, then one per dictionary src/themes/<theme>/i18n/<lang>.js. Sorted, as GNU Make
# 3.81 (macOS) leaves the results of $(wildcard) unsorted. A file whose name holds another dot, such as a backup
# fr.bak.js, names no language: its stem, fr.bak, is dropped.
dictionary_stems = $(basename $(notdir $(wildcard src/themes/$(1)/i18n/*.js)))
theme_langs = en $(sort $(foreach stem,$(call dictionary_stems,$(1)),$(if $(findstring .,$(stem)),,$(stem))))

# The targets above also cover every language of each selected theme; LANGS="<code> ..." restricts them to those
# languages, e.g. LANGS=fr or LANGS="en fr". Not LANG, the locale of the shell. preview takes at most one.
LANGS ?=
# The languages of the selected themes: the valid values of LANGS.
VALID_LANGS := $(sort $(foreach theme,$(THEMES),$(call theme_langs,$(theme))))
# The languages of LANGS that a selected theme has, in its own order.
selected_langs = $(if $(LANGS),$(filter $(LANGS),$(call theme_langs,$(1))),$(call theme_langs,$(1)))

# A language of LANGS that no selected theme has is an error when a goal reads LANGS (html, serve, clean, setup and
# social do not), except in `make i18n THEME=<theme> LANGS=<codes>` alone: it checks a language whose dictionary does
# not exist yet, which I18N_ARGS=--update creates.
LANG_GOALS := timeline layout preview voice i18n render srt markdown output/%.mp4 output/%.srt src/themes/%.md
UNKNOWN_LANGS := $(filter-out $(VALID_LANGS),$(LANGS))
NEW_LANGS :=
ifneq ($(UNKNOWN_LANGS),)
ifneq ($(filter $(LANG_GOALS),$(MAKECMDGOALS)),)
ifeq ($(MAKECMDGOALS),i18n)
ifneq ($(THEME),)
NEW_LANGS := $(UNKNOWN_LANGS)
endif
endif
ifeq ($(NEW_LANGS),)
$(error Unknown LANGS=$(UNKNOWN_LANGS)$(if $(THEME), for THEME=$(THEME)). Valid languages: $(VALID_LANGS))
endif
endif
endif

# The selected (theme, language) pairs, as <theme>:<lang> words for the shell loops of timeline, layout and voice.
PAIRS := $(foreach theme,$(THEMES),$(foreach lang,$(call selected_langs,$(theme)),$(theme):$(lang)))
# The pairs of the translation check: every selected language but English, which is the source, plus NEW_LANGS.
I18N_PAIRS := $(filter-out %:en,$(PAIRS)) $(NEW_LANGS:%=$(THEME):%)
# One version of a theme per language, named by a stem: <theme> for English, so that its files keep their names, and
# <theme>.<lang> for another language. Theme names have no dot: $(basename) and $(suffix) split a stem.
variant = $(1)$(if $(filter-out en,$(2)),.$(2))
VARIANTS := $(foreach theme,$(THEMES),$(foreach lang,$(call selected_langs,$(theme)),$(call variant,$(theme),$(lang))))
# Every version of every theme: the targets of the static pattern rules below.
ALL_VARIANTS := $(foreach theme,$(ALL_THEMES),\
                  $(foreach lang,$(call theme_langs,$(theme)),$(call variant,$(theme),$(lang))))
# The language of a stem, and its option for the scripts: none for English, whose commands keep their form.
stem_lang = $(or $(patsubst .%,%,$(suffix $(1))),en)
lang_option = $(if $(suffix $(1)), --lang $(call stem_lang,$(1)))

# render burns the subtitles in; SUBS=off renders the videos without them, e.g. to ship the SRT of `make srt`
# alongside. They get their own file, output/<theme>-nosubs.mp4, so that each version has its own up-to-date check.
# Another language adds its code to the theme: output/<theme>.<lang>.mp4, output/<theme>.<lang>-nosubs.mp4.
SUBS ?= on
ifeq ($(SUBS),on)
VIDEOS := $(VARIANTS:%=output/%.mp4)
else ifeq ($(SUBS),off)
VIDEOS := $(VARIANTS:%=output/%-nosubs.mp4)
else
$(error Unknown SUBS=$(SUBS). Valid values: on off)
endif

SUBTITLES := $(VARIANTS:%=output/%.srt)
# The Markdown version of each theme and language, for coding agents: committed, as CI has no Playwright (see below).
MARKDOWN  := $(VARIANTS:%=src/themes/%.md)
# The HTML build writes every page, the home page (output/index.html) last: it stands for the whole build.
HTML      := output/index.html

# Casper injects a unique CASPER_PORT per worktree workspace; the primary
# workspace and plain checkouts have none. Override with: make serve PORT=9000
PORT ?= $(if $(CASPER_PORT),$(CASPER_PORT),8000)

# Absolute root URL of the deployed site, used for the Open Graph tags and canonical links of the HTML pages; set
# by the Pages workflow. Empty: the pages are built without them. Exported, so that build_html.py reads it, as
# does the rebuild of `make serve`. Changing it does not rebuild up-to-date pages: add -B, as in
# `make -B html SITE_URL=https://example.com`.
SITE_URL ?=
export SITE_URL

# The home page is not part of any video: editing it must not invalidate an MP4 or an SRT. src/social.html, the card
# that `make social` captures, is no input at all: no wildcard below matches it.
HOME_SOURCES := src/index.html src/home.css src/home.js
# The fonts are git-ignored: their version stamp, written by fonts.sh, stands for them. As a prerequisite, it
# downloads them on the first build after a clone, even without `make setup`, and again when fonts.sh pins a new one.
FONTS := src/fonts/.version
# Inputs shared by every theme. The wildcards pick up new scripts, stylesheets and assets, including the files in
# the asset folders (e.g. src/assets/languages/), but neither the folders themselves, whose timestamps change with
# any edit inside, nor their Markdown notes, which no page loads.
SHARED_SOURCES := $(filter-out $(HOME_SOURCES) %.md,$(wildcard src/*.js src/*.css src/assets/*.* src/assets/*/*.*)) \
                  $(FONTS) scripts/common.py
# The live player never changes a frame or a subtitle: editing it must not invalidate an MP4 or an SRT.
VIDEO_SOURCES := $(filter-out src/player.js,$(SHARED_SOURCES))
# The voice-over folder of a theme ($(1)) in a language ($(2)): voice/ for English, voice/<lang>/ for another one.
voice_dir = src/themes/$(1)/voice$(if $(filter-out en,$(2)),/$(2))
# Inputs of one theme in one language: its page, its helpers, its scenes, the clips.js manifest of its voice-over in
# that language, which drives the subtitle timings, and the dictionary of a language other than English. Neither the
# dictionaries nor the voice-over of the other languages: editing them rebuilds the outputs of their language alone.
theme_sources = src/themes/$(1)/index.html \
                $(wildcard src/themes/$(1)/*.js src/themes/$(1)/scenes/*.js $(call voice_dir,$(1),$(2))/*.js) \
                $(if $(filter-out en,$(2)),src/themes/$(1)/i18n/$(2).js)
# The voice-over clips and the optional music bed (music-<hash>.*) of a theme in one language, written by
# `make voice` and committed: inputs of its MP4 only, the audio track.
theme_voice_clips = $(wildcard $(call voice_dir,$(1),$(2))/*.mp3 $(call voice_dir,$(1),$(2))/*.wav)
# The same inputs for a stem, <theme> or <theme>.<lang>, in the rules of the outputs.
stem_sources = $(call theme_sources,$(basename $(1)),$(call stem_lang,$(1)))
stem_voice_clips = $(call theme_voice_clips,$(basename $(1)),$(call stem_lang,$(1)))
# Every script of a theme, all languages included (helpers, scenes, dictionaries, voice-over manifests): the pages of
# the HTML build load them all.
theme_scripts = $(wildcard src/themes/$(1)/*.js src/themes/$(1)/*/*.js src/themes/$(1)/*/*/*.js)
# The social preview image of each page, written by `make social` and committed. No rule builds them: CI has no
# Playwright, and a checkout gives them arbitrary timestamps. They are no video input, so they rebuild no MP4 or SRT.
SOCIAL_IMAGES := $(wildcard src/social.png src/themes/*/social.png)
# The Markdown version of each theme and language, src/themes/<theme>[.<lang>].md, written by `make markdown` and
# committed for the same reason. It sits next to the theme folder, outside theme_sources: it is an output of the
# scenes, never an input.
MARKDOWN_FILES := $(wildcard src/themes/*.md)
# The site icon and its PNG version for phones, which `make social` writes from it and which is committed, like the
# social images. Both are copied to the root of output/; neither is a video input.
SITE_ICONS := $(wildcard src/favicon.svg src/apple-touch-icon.png)
# The HTML build depends on every page, the home page and the live player included, and copies the images and the
# Markdown files. sitemap.xml and robots.txt depend on SITE_URL only, like the canonical links: see SITE_URL above.
ALL_SOURCES := $(SHARED_SOURCES) $(HOME_SOURCES) \
               $(foreach theme,$(ALL_THEMES),src/themes/$(theme)/index.html $(call theme_scripts,$(theme))) \
               $(SOCIAL_IMAGES) $(SITE_ICONS) $(MARKDOWN_FILES)

# Never keep a partial MP4, SRT or HTML from an interrupted or failed run:
# its fresh timestamp would make Make treat it as up to date.
.DELETE_ON_ERROR:

.PHONY: setup timeline layout preview voice i18n render srt markdown social html serve clean

# Shell lines of the loops over the pairs, which split $$pair into $$theme and $$lang first: the heading of a pair,
# the theme alone for English.
pair_heading = if [ $$lang = en ]; then echo "== $$theme =="; else echo "== $$theme ($$lang) =="; fi

setup:            ## venv + Playwright Chromium + fonts
	bash scripts/setup.sh

timeline: $(FONTS) | $(VENV)  ## print scenes and subtitle timings of every theme [THEME=<theme>] [LANGS=<codes>]
	$(call require,playwright)
	@for pair in $(PAIRS); do \
		theme=$${pair%:*}; lang=$${pair#*:}; \
		$(pair_heading); \
		$(PY) scripts/timeline.py --theme $$theme --lang $$lang || exit 1; \
		echo; \
	done

# Checks every pair, even after a failure, and fails at the end if any scene of any pair leaves the frame.
layout: $(FONTS) | $(VENV)    ## check that every scene stays inside the frame y 150-880 [THEME=<theme>] [LANGS=<codes>]
	$(call require,playwright)
	@status=0; \
	for pair in $(PAIRS); do \
		theme=$${pair%:*}; lang=$${pair#*:}; \
		$(pair_heading); \
		$(PY) scripts/layout_check.py --theme $$theme --lang $$lang || status=1; \
		echo; \
	done; \
	exit $$status

preview: $(FONTS) | $(VENV)   ## contact sheet of one theme: make preview THEME=<theme> T="12 40 136" [LANGS=<code>]
	$(if $(THEME),,$(error preview needs a theme: make preview THEME=<theme> T="...". Themes: $(ALL_THEMES)))
	$(if $(word 2,$(LANGS)),$(error preview takes one language at most: LANGS=<code>. Languages: $(VALID_LANGS)))
	$(call require,playwright PIL)
	$(PY) scripts/preview.py --theme $(THEME) --lang $(or $(LANGS),en) $(T)

# Options of scripts/voice.py, e.g. make voice THEME=<theme> VOICE_ARGS=--dry-run lists the clips to generate and the
# characters to bill without calling the API, VOICE_ARGS=--force regenerates every clip and the music bed,
# VOICE_ARGS=--force-music the music bed only.
VOICE_ARGS ?=
voice: $(FONTS) | $(VENV)     ## ElevenLabs clips, committed -> src/themes/<theme>/voice/[<lang>/] [THEME=] [LANGS=]
	$(call require,playwright)
	@for pair in $(PAIRS); do \
		theme=$${pair%:*}; lang=$${pair#*:}; \
		$(PY) scripts/voice.py --theme $$theme --lang $$lang $(VOICE_ARGS) || exit 1; \
	done

# Options of scripts/i18n_check.py, e.g. make i18n THEME=<theme> LANGS=fr I18N_ARGS=--update creates or completes the
# dictionary src/themes/<theme>/i18n/fr.js with empty entries and lists it on the theme page.
I18N_ARGS ?=
# Checks every pair, even after a failure, and fails at the end if any translation is incomplete or wrong.
i18n: $(FONTS) | $(VENV)      ## check the translations of every theme, English aside [THEME=<theme>] [LANGS=<codes>]
ifeq ($(strip $(I18N_PAIRS)),)
	@echo "Nothing to check: no language other than English is selected."
else
	$(call require,playwright)
	@status=0; \
	for pair in $(I18N_PAIRS); do \
		theme=$${pair%:*}; lang=$${pair#*:}; \
		$(pair_heading); \
		$(PY) scripts/i18n_check.py --theme $$theme --lang $$lang $(I18N_ARGS) || status=1; \
		echo; \
	done; \
	exit $$status
endif

render: $(VIDEOS)       ## one MP4 per theme and language -> output/<theme>[.<lang>].mp4 [THEME=] [LANGS=] [SUBS=off]

srt: $(SUBTITLES)       ## one SRT per theme and language -> output/<theme>[.<lang>].srt [THEME=<theme>] [LANGS=<codes>]

markdown: $(MARKDOWN)   ## Markdown for coding agents, committed -> src/themes/<theme>[.<lang>].md [THEME=] [LANGS=]

social: $(FONTS) | $(VENV)    ## preview images + touch icon, committed -> src/**/social.png, src/apple-touch-icon.png
	$(call require,playwright PIL)
	$(PY) scripts/social_images.py

html: $(HTML)     ## home page + one standalone HTML player per theme -> output/ [SITE_URL=<url>]

# serve_html.py builds the pages itself, in draft mode (HTML_DRAFTS=1): a language in progress is left out of the
# built head with a warning, where `make html` and CI stop. Its build leaves output/index.html up to date: run
# `make -B html` to check a strict build after it.
serve: $(FONTS)   ## home page and players on http://localhost:PORT (CASPER_PORT, else 8000)
	$(PY) scripts/serve_html.py --port $(PORT)

clean:            ## delete every generated file: output/ (MP4, SRT, HTML, previews, render leftovers)
	rm -rf output

# One rule per theme and language: output/<stem>.mp4, output/<stem>-nosubs.mp4 and
# output/<stem>.srt depend on the shared inputs (the player aside) and on
# the inputs of that theme in that language only, so editing a scene rebuilds the
# outputs of its theme alone, and editing a dictionary those of its language alone.
# $$* is the stem: <theme> for English, <theme>.<lang> for another language.
.SECONDEXPANSION:

# Inputs of both MP4 versions of a stem, expanded a second time in their rules.
# scripts/voice_track.py, not voice.py: the ElevenLabs client of `make voice` shapes no frame, subtitle or sound.
MP4_PREREQUISITES = $(VIDEO_SOURCES) $$(call stem_sources,$$*) $$(call stem_voice_clips,$$*) scripts/render_video.py \
                    scripts/voice_track.py

$(ALL_VARIANTS:%=output/%.mp4): output/%.mp4: $(MP4_PREREQUISITES) | $(VENV)
	$(call require,playwright)
	$(PY) scripts/render_video.py --theme $(basename $*)$(call lang_option,$*)

$(ALL_VARIANTS:%=output/%-nosubs.mp4): output/%-nosubs.mp4: $(MP4_PREREQUISITES) | $(VENV)
	$(call require,playwright)
	$(PY) scripts/render_video.py --theme $(basename $*)$(call lang_option,$*) --no-subtitles

$(ALL_VARIANTS:%=output/%.srt): output/%.srt: $(VIDEO_SOURCES) $$(call stem_sources,$$*) scripts/export_srt.py \
                                              scripts/voice_track.py | $(VENV)
	$(call require,playwright)
	$(PY) scripts/export_srt.py --theme $(basename $*)$(call lang_option,$*)

# The Markdown rules exist only when a goal asks for them: the HTML build lists the Markdown files among its inputs,
# and with these rules in sight, `make html` would rebuild a file that looks older than its scenes, which needs
# Playwright: CI has none, and a checkout gives the files arbitrary timestamps. Like the social images, `make html`
# only copies them, and stops if one is missing.
ifneq ($(filter markdown src/themes/%.md,$(MAKECMDGOALS)),)
$(ALL_VARIANTS:%=src/themes/%.md): src/themes/%.md: $(VIDEO_SOURCES) $$(call stem_sources,$$*) \
                                                    scripts/export_markdown.py scripts/voice_track.py | $(VENV)
	$(call require,playwright)
	$(PY) scripts/export_markdown.py --theme $(basename $*)$(call lang_option,$*)
endif

$(HTML): $(ALL_SOURCES) scripts/build_html.py
	$(PY) scripts/build_html.py

# fonts.sh rewrites the stamp only when the pinned version changes; touch it anyway, or any other edit of fonts.sh
# would leave the stamp older than the script and rerun this rule on every make.
$(FONTS): scripts/fonts.sh
	bash scripts/fonts.sh
	touch $@

# setup.sh is idempotent: it upgrades the existing venv to the pins of requirements.txt, installs the matching
# Chromium, then touches the stamp, so that `make setup` alone also refreshes it.
$(VENV_STAMP): requirements.txt scripts/setup.sh
	bash scripts/setup.sh
