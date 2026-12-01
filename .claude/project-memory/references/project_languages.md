---
name: "Theme languages"
description: "English source in every theme, other languages as dictionaries keyed by English text, chosen with ?lang= on one page"
type: project
---

# Theme languages

- English is the mandatory source language of every theme: scenes,
  subtitles and page heads are written in English, including a theme
  made first for a French audience (such as the Teck.Rocks conference
  video); French is then a translation of it.
- Another language is one dictionary per theme and language,
  `src/themes/<theme>/i18n/<lang>.js`, keyed by the exact English text
  (format and workflow: README.md, Languages).
- The viewer picks the language with `?lang=<lang>` on the one page of
  each theme, not a path prefix such as `/fr/themes/<theme>/`. The user
  chose this knowing Google advises against URL parameters for languages:
  link previews and `social.png` stay English in every language, as
  preview crawlers run no JavaScript.
- As of 2026-12-01, no theme has a translation: the mechanism is proven
  with an uncommitted test dictionary only, and existing scenes do not
  wrap their labels in `tr()`; the first translation of a theme wraps
  them, guided by `make i18n`.

**Why:** one source language keeps every translation in step with one
script, and a dictionary keyed by the English text adds a language
without editing any scene; one page per theme keeps a single build and
URL set.

**How to apply:** write and edit every theme in English first, then
update its dictionaries (`make i18n`); propose no path-prefix language
URLs, per-language pages or inline `{ en, fr }` texts without asking.
