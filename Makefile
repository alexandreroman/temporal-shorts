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

# timeline, layout, voice, render, srt and markdown cover every theme; THEME=<theme> restricts them to one.
# preview needs one.
THEME ?=
ifeq ($(THEME),)
THEMES := $(ALL_THEMES)
else ifeq ($(filter $(THEME),$(ALL_THEMES)),)
$(error Unknown THEME=$(THEME). Valid themes: $(ALL_THEMES))
else
THEMES := $(THEME)
endif

# render burns the subtitles in; SUBS=off renders the videos without them, e.g. to ship the SRT of `make srt`
# alongside. They get their own file, output/<theme>-nosubs.mp4, so that each version has its own up-to-date check.
SUBS ?= on
ifeq ($(SUBS),on)
VIDEOS := $(THEMES:%=output/%.mp4)
else ifeq ($(SUBS),off)
VIDEOS := $(THEMES:%=output/%-nosubs.mp4)
else
$(error Unknown SUBS=$(SUBS). Valid values: on off)
endif

SUBTITLES := $(THEMES:%=output/%.srt)
# The Markdown version of each theme, for coding agents: committed, as CI has no Playwright (see below).
MARKDOWN  := $(THEMES:%=src/themes/%.md)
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
# Inputs of one theme: its page and every script of its folder (helpers, scenes, and the voice/clips.js manifest of a
# theme with a voice-over, which drives its subtitle timings).
theme_sources = src/themes/$(1)/index.html $(wildcard src/themes/$(1)/*.js src/themes/$(1)/*/*.js)
# The voice-over clips and the optional music bed (voice/music-<hash>.*) of a theme, written by `make voice` and
# committed: inputs of its MP4 only, the audio track.
theme_voice_clips = $(wildcard src/themes/$(1)/voice/*.mp3 src/themes/$(1)/voice/*.wav)
# The social preview image of each page, written by `make social` and committed. No rule builds them: CI has no
# Playwright, and a checkout gives them arbitrary timestamps. They are no video input, so they rebuild no MP4 or SRT.
SOCIAL_IMAGES := $(wildcard src/social.png src/themes/*/social.png)
# The Markdown version of each theme, src/themes/<theme>.md, written by `make markdown` and committed for the same
# reason. It sits next to the theme folder, outside theme_sources: it is an output of the scenes, never an input.
MARKDOWN_FILES := $(wildcard src/themes/*.md)
# The site icon and its PNG version for phones, which `make social` writes from it and which is committed, like the
# social images. Both are copied to the root of output/; neither is a video input.
SITE_ICONS := $(wildcard src/favicon.svg src/apple-touch-icon.png)
# The HTML build depends on every page, the home page and the live player included, and copies the images and the
# Markdown files. sitemap.xml and robots.txt depend on SITE_URL only, like the canonical links: see SITE_URL above.
ALL_SOURCES := $(SHARED_SOURCES) $(HOME_SOURCES) $(foreach theme,$(ALL_THEMES),$(call theme_sources,$(theme))) \
               $(SOCIAL_IMAGES) $(SITE_ICONS) $(MARKDOWN_FILES)

# Never keep a partial MP4, SRT or HTML from an interrupted or failed run:
# its fresh timestamp would make Make treat it as up to date.
.DELETE_ON_ERROR:

.PHONY: setup timeline layout preview voice render srt markdown social html serve clean

setup:            ## venv + Playwright Chromium + fonts
	bash scripts/setup.sh

timeline: $(FONTS) | $(VENV)  ## print scenes and subtitle timings of every theme [THEME=<theme>]
	$(call require,playwright)
	@for theme in $(THEMES); do \
		echo "== $$theme =="; \
		$(PY) scripts/timeline.py --theme $$theme || exit 1; \
		echo; \
	done

# Checks every theme, even after a failure, and fails at the end if any scene of any theme leaves the frame.
layout: $(FONTS) | $(VENV)    ## check that every scene stays inside the content frame y 150-880 [THEME=<theme>]
	$(call require,playwright)
	@status=0; \
	for theme in $(THEMES); do \
		echo "== $$theme =="; \
		$(PY) scripts/layout_check.py --theme $$theme || status=1; \
		echo; \
	done; \
	exit $$status

preview: $(FONTS) | $(VENV)   ## contact sheet of one theme: make preview THEME=<theme> T="12 40 136"
	$(if $(THEME),,$(error preview needs a theme: make preview THEME=<theme> T="...". Themes: $(ALL_THEMES)))
	$(call require,playwright PIL)
	$(PY) scripts/preview.py --theme $(THEME) $(T)

# Options of scripts/voice.py, e.g. make voice THEME=<theme> VOICE_ARGS=--dry-run lists the clips to generate and the
# characters to bill without calling the API, VOICE_ARGS=--force regenerates every clip and the music bed,
# VOICE_ARGS=--force-music the music bed only.
VOICE_ARGS ?=
voice: $(FONTS) | $(VENV)     ## ElevenLabs voice-over clips, committed -> src/themes/<theme>/voice/ [THEME=<theme>]
	$(call require,playwright)
	@for theme in $(THEMES); do \
		$(PY) scripts/voice.py --theme $$theme $(VOICE_ARGS) || exit 1; \
	done

render: $(VIDEOS)       ## one MP4 per theme -> output/<theme>.mp4 [THEME=<theme>] [SUBS=off]

srt: $(SUBTITLES)       ## one SRT per theme -> output/<theme>.srt [THEME=<theme>]

markdown: $(MARKDOWN)   ## Markdown of each theme for coding agents, committed -> src/themes/<theme>.md [THEME=<theme>]

social: $(FONTS) | $(VENV)    ## preview images + touch icon, committed -> src/**/social.png, src/apple-touch-icon.png
	$(call require,playwright PIL)
	$(PY) scripts/social_images.py

html: $(HTML)     ## home page + one standalone HTML player per theme -> output/ [SITE_URL=<url>]

serve: $(HTML)    ## home page and players on http://localhost:PORT (CASPER_PORT, else 8000)
	$(PY) scripts/serve_html.py --port $(PORT)

clean:            ## delete every generated file: output/ (MP4, SRT, HTML, previews, render leftovers)
	rm -rf output

# One rule per theme: output/<theme>.mp4, output/<theme>-nosubs.mp4 and
# output/<theme>.srt depend on the shared inputs (the player aside) and on
# that theme's own inputs only, so editing a scene rebuilds the outputs of its
# theme alone. $$* is the theme (the stem).
.SECONDEXPANSION:

# Inputs of both MP4 versions of a theme, expanded a second time in their rules.
# scripts/voice_track.py, not voice.py: the ElevenLabs client of `make voice` shapes no frame, subtitle or sound.
MP4_PREREQUISITES = $(VIDEO_SOURCES) $$(call theme_sources,$$*) $$(call theme_voice_clips,$$*) scripts/render_video.py \
                    scripts/voice_track.py

$(ALL_THEMES:%=output/%.mp4): output/%.mp4: $(MP4_PREREQUISITES) | $(VENV)
	$(call require,playwright)
	$(PY) scripts/render_video.py --theme $*

$(ALL_THEMES:%=output/%-nosubs.mp4): output/%-nosubs.mp4: $(MP4_PREREQUISITES) | $(VENV)
	$(call require,playwright)
	$(PY) scripts/render_video.py --theme $* --no-subtitles

$(ALL_THEMES:%=output/%.srt): output/%.srt: $(VIDEO_SOURCES) $$(call theme_sources,$$*) scripts/export_srt.py \
                                            scripts/voice_track.py | $(VENV)
	$(call require,playwright)
	$(PY) scripts/export_srt.py --theme $*

# The Markdown rules exist only when a goal asks for them: the HTML build lists the Markdown files among its inputs,
# and with these rules in sight, `make html` would rebuild a file that looks older than its scenes, which needs
# Playwright: CI has none, and a checkout gives the files arbitrary timestamps. Like the social images, `make html`
# only copies them, and stops if one is missing.
ifneq ($(filter markdown src/themes/%.md,$(MAKECMDGOALS)),)
$(ALL_THEMES:%=src/themes/%.md): src/themes/%.md: $(VIDEO_SOURCES) $$(call theme_sources,$$*) \
                                                  scripts/export_markdown.py scripts/voice_track.py | $(VENV)
	$(call require,playwright)
	$(PY) scripts/export_markdown.py --theme $*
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
