"""Shared helpers: locate the project and its themes, read their translations, open a theme page in headless
Chromium."""
import json
import re
import sys
from html import unescape
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "src"
OUTPUT = ROOT / "output"
WIDTH, HEIGHT = 1920, 1080

# Each theme is one video: its page is src/themes/<theme>/index.html, next to its scripts; src/index.html is the
# home page that links to them. output/ mirrors this layout, so the relative links work in both trees.
HOME_PAGE = SRC / "index.html"
THEMES_DIR = SRC / "themes"


# Files at the root of the site besides the home page, all served at a domain root: the site icon, linked by every
# page by absolute path, its PNG version for phones (written by `make social`, committed), both copied from src/,
# and the files for search engine crawlers, written by the HTML build only when SITE_URL is set.
SITE_ICONS = ("favicon.svg", "apple-touch-icon.png")
CRAWLER_FILES = ("sitemap.xml", "robots.txt")


def theme_names():
    """The themes, sorted: the folders of src/themes/ that hold an index.html page."""
    return sorted(path.parent.name for path in THEMES_DIR.glob("*/index.html"))


def theme_page(theme):
    """The source page of a theme."""
    return THEMES_DIR / theme / "index.html"


def theme_markdown(theme, lang="en"):
    """The Markdown version of a theme in a language, for coding agents, next to the theme folder:
    src/themes/<theme>.md in English, src/themes/<theme>.<lang>.md in another language."""
    return THEMES_DIR / f"{theme}{lang_suffix(lang)}.md"


def page_sources():
    """The source path of every page: the theme pages, then the home page last."""
    return [*(theme_page(theme) for theme in theme_names()), HOME_PAGE]


def built_page(source):
    """The output path of a page: output/ mirrors src/, e.g. output/themes/<theme>/index.html."""
    return OUTPUT / source.relative_to(SRC)


THEMES = theme_names()

# English is the source language of every theme: its text is written in the scenes and pages, never in a dictionary.
SOURCE_LANG = "en"
LANG_CODE = re.compile(r"^[a-z]{2}$")
# A dictionary file, src/themes/<theme>/i18n/<lang>.js, once its leading comment lines are dropped: one call
# `translations('<lang>', <JSON object>);`, read by the theme page as a classic script and here as JSON.
TRANSLATIONS_CALL = re.compile(r"""^translations\(\s*(['"])([^'"]*)\1\s*,(.*)\)\s*;\s*$""", re.DOTALL)
# The number of missing keys open_page() names when it refuses a page with missing translations.
MISSING_KEYS_SHOWN = 5


def lang_suffix(lang):
    """The part of an output name that tells its language: empty in English, so that English names stay unchanged,
    else a dot and the code, e.g. ".fr"."""
    return "" if lang == SOURCE_LANG else f".{lang}"


def theme_dictionary(theme, lang):
    """The dictionary of a theme in a language other than English: src/themes/<theme>/i18n/<lang>.js."""
    return THEMES_DIR / theme / "i18n" / f"{lang}.js"


def dictionary_files(theme):
    """The dictionary files of a theme, src/themes/<theme>/i18n/*.js, sorted by name."""
    return sorted((THEMES_DIR / theme / "i18n").glob("*.js"))


def dictionary_language(path):
    """The language of a dictionary file: its name without .js, e.g. fr for fr.js.

    Raise ValueError, naming the file, unless the name is a two-letter lowercase code other than English: a backup
    such as fr.bak.js names no language.
    """
    lang = path.stem
    if not LANG_CODE.match(lang) or lang == SOURCE_LANG:
        raise ValueError(f"{path.relative_to(ROOT)}: a dictionary is named after a two-letter lowercase language "
                         f"code other than {SOURCE_LANG}, e.g. fr.js")
    return lang


def theme_languages(theme):
    """The languages of a theme: English first, then the sorted codes of its dictionaries (dictionary_files()).

    Exit with an error naming a dictionary whose file name is not a two-letter lowercase code, or is English.
    """
    translated = []
    for path in dictionary_files(theme):
        try:
            translated.append(dictionary_language(path))
        except ValueError as error:
            sys.exit(f"ERROR: {error}")
    return [SOURCE_LANG, *translated]


def parse_translations(theme, lang):
    """The dictionary of a theme in a language: {English text: translation}, empty values included (not translated
    yet).

    The file holds full-line // comments and blank lines, then exactly `translations('<lang>', <JSON object>);`.
    Raise ValueError with the path and the reason when it does not, when the code differs from the file name, or
    when a value is not a string: the HTML build of `make serve` leaves such a draft out instead of stopping.
    """
    path = theme_dictionary(theme, lang)
    where = path.relative_to(ROOT)
    if not path.is_file():
        raise ValueError(f"{where}: no such file")
    lines = path.read_text(encoding="utf-8").splitlines()
    while lines and (not lines[0].strip() or lines[0].lstrip().startswith("//")):
        lines.pop(0)
    call = TRANSLATIONS_CALL.match("\n".join(lines))
    if call is None:
        raise ValueError(f"{where}: expected comment lines, then one `translations('{lang}', {{ ... }});` call")
    code = call.group(2)
    if code != lang:
        raise ValueError(f"{where}: translations('{code}', ...) in the dictionary of {lang}")
    try:
        dictionary = json.loads(call.group(3))
    except json.JSONDecodeError as error:
        raise ValueError(f"{where}: the dictionary is not valid JSON: {error}") from error
    if not isinstance(dictionary, dict):
        raise ValueError(f"{where}: the dictionary is not a JSON object")
    for key, value in dictionary.items():
        if not isinstance(value, str):
            raise ValueError(f"{where}: the translation of {key!r} is not a string: {value!r}")
    return dictionary


def read_translations(theme, lang):
    """The dictionary of a theme in a language, as parse_translations() reads it; exit with its error instead."""
    try:
        return parse_translations(theme, lang)
    except ValueError as error:
        sys.exit(f"ERROR: {error}")


# The fixed English labels of the Markdown export (scripts/export_markdown.py), required in every dictionary: the
# values in braces are filled by translate(), and each translation keeps the same placeholders.
EXPORT_KEYS = (
    "Chapter {n}: {title}",
    "Outro",
    "Watch the video",
    "Watch from {time}",
    "Source: {links}",
    "Sources: {links}",
)
PLACEHOLDER = re.compile(r"\{(\w+)\}")


def translate(translations, key, **values):
    """The translation of a key with its {name} placeholders filled from values, as tr() does in the pages; the key
    itself in English, where translations is None. A missing key raises KeyError: check the dictionary first."""
    text = key if translations is None else translations[key]
    # A regular expression rather than str.format(): a brace in a translation stays as it is, as in the pages.
    return PLACEHOLDER.sub(lambda match: str(values.get(match.group(1), match.group(0))), text)


# The page head texts that a dictionary translates, as the HTML build and the translation check read them: the
# <title>, the description, the audience (who the video is for) and the markdown-title (the name of the video).
TITLE_TAG = re.compile(r"<title>(.*?)</title>", re.DOTALL)
DESCRIPTION_TAG = re.compile(r'<meta name="description" content="([^"]*)">')
AUDIENCE_TAG = re.compile(r'<meta name="audience" content="([^"]*)">')
MARKDOWN_TITLE_TAG = re.compile(r'<meta name="markdown-title" content="([^"]*)">')
HEAD_TAGS = (TITLE_TAG, DESCRIPTION_TAG, AUDIENCE_TAG, MARKDOWN_TITLE_TAG)


def head_key(text):
    """The dictionary key of a page head text (title, description, audience, markdown-title): its whitespace runs
    collapsed to one space, stripped."""
    return " ".join(text.split())


def page_head_keys(html):
    """The dictionary keys of the head texts of a page, in the order of HEAD_TAGS, entities decoded; a text the page
    lacks has none."""
    keys = []
    for pattern in HEAD_TAGS:
        match = pattern.search(html)
        if match:
            keys.append(head_key(unescape(match.group(1))))
    return keys


# The script tags of a page, in order, by their src: ../../engine.js, i18n/fr.js, scenes/01-intro.js...
SCRIPT_TAG = re.compile(r'<script src="([^"]+)"></script>')
# A dictionary in the src of a script tag, e.g. i18n/fr.js, its language code captured
DICTIONARY_SRC = re.compile(r"^i18n/([a-z]{2})\.js$")
RUNTIME_SRC = "../../i18n.js"
SHARED_SRC = "../../shared.js"


def dictionary_tag_problem(lang, scripts):
    """The problem of the script tag of a language's dictionary in a page's script list, or None: unlisted, or out
    of place (it goes after ../../i18n.js and before ../../shared.js)."""
    own = f"i18n/{lang}.js"
    if own not in scripts:
        return f'the page does not list <script src="{own}"></script>'
    if not (RUNTIME_SRC in scripts and SHARED_SRC in scripts
            and scripts.index(RUNTIME_SRC) < scripts.index(own) < scripts.index(SHARED_SRC)):
        return f"the page lists {own} out of place: after {RUNTIME_SRC} and before {SHARED_SRC}"
    return None


def page_script_problems(theme, lang, scripts):
    """The problems of a theme page's script list for a language: its dictionary unlisted or out of place, a
    dictionary file of the theme unlisted, a listed dictionary with no file."""
    problems = []
    own_problem = dictionary_tag_problem(lang, scripts)
    if own_problem:
        problems.append(own_problem)
    own = f"i18n/{lang}.js"
    listed = {src for src in scripts if DICTIONARY_SRC.match(src)}
    files = {f"i18n/{path.name}" for path in dictionary_files(theme)}
    # the language's own dictionary, unlisted, is reported above
    for src in sorted(files - listed - {own}):
        problems.append(f"the page does not list {src}, a dictionary of the theme")
    for src in sorted(listed - files):
        problems.append(f"the page lists {src}, which does not exist")
    return problems

# Resolves to the number of loaded font faces. A missing font file rejects its load: catch it so that
# check_fonts() can report the count instead of a bare network error.
PRELOAD_FONTS = """Promise.all(
  ['400 40px Brand', '700 40px Brand', '400 20px Mono', '700 20px Mono']
    .map(f => document.fonts.load(f).catch(() => []))
).then(() => document.fonts.ready).then(() => [...document.fonts].filter(f => f.status === 'loaded').length)"""

# Resolves to true once the Temporal symbol (#mark, a CSS background) is loaded and decoded, false if it fails.
# It stays hidden until the first chapter, so nothing else guarantees it is ready for the first capture.
PRELOAD_MARK = """(() => {
  const image = new Image();
  image.src = getComputedStyle(document.getElementById('mark')).backgroundImage.slice(5, -2);
  return image.decode().then(() => true, () => false);
})()"""


# An HTML tag in a subtitle's text, such as the <b> of a highlighted term.
HTML_TAG = re.compile(r"<[^>]+>")


def subtitle_text(html):
    """The plain text of a subtitle, for the SRT and Markdown exports: its HTML tags stripped and its entities decoded
    (&amp; reads &)."""
    return unescape(HTML_TAG.sub("", html))


def add_theme_argument(parser):
    """Add the required --theme option to an argparse parser: no theme is the default."""
    parser.add_argument("--theme", choices=THEMES, required=True, help="video to work on")


def add_lang_argument(parser):
    """Add the --lang option to an argparse parser, English by default; check it with check_lang() after parsing,
    as the languages depend on the theme."""
    parser.add_argument("--lang", default=SOURCE_LANG, help=f"language of the video (default: {SOURCE_LANG})")


def check_lang(theme, lang):
    """Exit with an error, listing the languages of the theme, unless the theme has this language."""
    languages = theme_languages(theme)
    if lang not in languages:
        sys.exit(f"ERROR: {theme} has no language {lang!r}: its languages are {', '.join(languages)}")


def page_url(theme, lang="en"):
    """The file:// URL of the theme page, frozen at t=0: `?t=0`, then `&lang=<lang>` for a language other than
    English, so that English URLs stay unchanged."""
    query = "?t=0"
    if lang != SOURCE_LANG:
        query += f"&lang={lang}"
    return theme_page(theme).as_uri() + query


def launch_browser(pw):
    """Headless Chromium with the settings of every capture: sRGB colors and no GPU, for identical pixels."""
    return pw.chromium.launch(args=["--force-color-profile=srgb", "--disable-gpu"])


def check_fonts(page):
    """Wait for the four brand fonts of the page; exit with an error if any of them is missing."""
    loaded = page.evaluate(PRELOAD_FONTS)
    if loaded < 4:
        sys.exit(f"ERROR: only {loaded}/4 brand fonts loaded. Run `make setup` (fonts go in src/fonts/).")


def missing_translations_error(theme, lang, missing):
    """The error message of a page that missed translations, naming the first few missing keys."""
    shown = ", ".join(repr(key) for key in missing[:MISSING_KEYS_SHOWN])
    more = ", ..." if len(missing) > MISSING_KEYS_SHOWN else ""
    return (f"ERROR: {theme}: {len(missing)} missing {lang} translation(s): {shown}{more}\n"
            f"Run `make i18n THEME={theme} LANGS={lang}` to list them.")


def check_translations(page, theme, lang, require_translations):
    """Exit with an error unless the page plays in the language, or, if require_translations, when it misses a
    translation: its text would fall back to English."""
    report = page.evaluate("i18nReport()")
    if report["lang"] != lang:
        sys.exit(f"ERROR: {theme}: the page plays in {report['lang']}, not {lang}: does it load i18n/{lang}.js?")
    if require_translations and report["missing"]:
        sys.exit(missing_translations_error(theme, lang, report["missing"]))


def open_page(pw, theme, lang="en", require_translations=True):
    """Return (browser, page) for the theme in a language, frozen at t=0; call renderAt(t) to move.

    Exit with an error if the page throws while loading, or the brand fonts or the Temporal symbol are
    missing. In a language other than English, also exit unless the theme has the language, or, if
    require_translations, when the page misses a translation. Errors thrown later by renderAt(t) surface as
    exceptions from page.evaluate().
    """
    if lang != SOURCE_LANG:
        check_lang(theme, lang)
    browser = launch_browser(pw)
    page = browser.new_page(viewport={"width": WIDTH, "height": HEIGHT})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(page_url(theme, lang))
    # goto() returns once the page has loaded, so every error thrown by its scripts is already reported.
    if errors:
        sys.exit("ERROR: JavaScript errors while loading the page:\n" + "\n".join(errors))
    check_fonts(page)
    if not page.evaluate(PRELOAD_MARK):
        sys.exit("ERROR: the Temporal symbol (#mark in src/styles.css) did not load.")
    # English pages play the source text: there is no translation to check.
    if lang != SOURCE_LANG:
        check_translations(page, theme, lang, require_translations)
    return browser, page


def warm_up(page):
    """Render every scene once so that images and fonts are decoded before the first capture."""
    total = page.evaluate("TOTAL")
    for t in range(0, int(total) + 1, 4):
        page.evaluate(f"renderAt({t})")
