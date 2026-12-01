"""Check the translation of a theme into one language other than English, src/themes/<theme>/i18n/<lang>.js.

It fails, printing each problem grouped by kind with counts, on:
  - the page: it must list <script src="i18n/<lang>.js"></script> after ../../i18n.js and before ../../shared.js,
    and every dictionary of the theme (src/themes/<theme>/i18n/*.js), none that does not exist;
  - a dictionary that does not parse (read_translations() in scripts/common.py);
  - missing entries, absent or empty: the subtitles, chapter titles, source labels and tr() keys the page looks up
    while it renders one sample frame per subtitle (and per scene without subtitle), the page head keys (<title>,
    description, audience, markdown-title) and the fixed labels of the Markdown export (EXPORT_KEYS);
  - unused entries: keys none of the above looks up;
  - placeholders: a translation whose {name} placeholders differ from its key's;
  - characters the brand fonts lack: outside the Fontsource latin subset that src/fonts/ holds;
  - visible English text: a text with a letter shown at the same sample frame in English and in the language, outside
    the subtitle and any [translate="no"] element, and not a translation of the dictionary. Each one is a label to
    wrap in tr() or to mark translate="no" (code, product names), listed with its scene and its time in the language.

Its limits: tr() keys and labels shown only between the sample frames are not seen (an entry used there alone
reports as unused); a label split by inner HTML tags is checked one text node at a time.

With --update, it first creates the dictionary if the theme has none, lists it on the theme page if the page does
not, then adds every missing key with an empty translation, in first-seen order, existing entries untouched; then it
checks and reports as without --update.

  python scripts/i18n_check.py --theme <theme> --lang <lang> [--update]
"""
import argparse
import json
import re
import sys
from html import unescape
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from common import (EXPORT_KEYS, LANG_CODE, PLACEHOLDER, ROOT, SOURCE_LANG, THEMES_DIR, add_theme_argument,
                    head_key, open_page, read_translations, subtitle_text, theme_dictionary, theme_page)
from playwright.sync_api import sync_playwright

# The script tags of a page, in order, by their src: ../../engine.js, i18n/fr.js, scenes/01-intro.js...
SCRIPT_TAG = re.compile(r'<script src="([^"]+)"></script>')
# A dictionary in the src of a script tag, e.g. i18n/fr.js, its language code captured
DICTIONARY_SRC = re.compile(r"^i18n/([a-z]{2})\.js$")
RUNTIME_SRC = "../../i18n.js"
SHARED_SRC = "../../shared.js"

# The page head texts translated by the HTML build, read as it reads them (scripts/build_html.py)
HEAD_TAGS = (
    ("<title>", re.compile(r"<title>(.*?)</title>", re.DOTALL)),
    ("description", re.compile(r'<meta name="description" content="([^"]*)">')),
    ("audience", re.compile(r'<meta name="audience" content="([^"]*)">')),
    ("markdown-title", re.compile(r'<meta name="markdown-title" content="([^"]*)">')),
)

# The characters of the brand fonts: the unicode-range of the latin subset of Fontsource, the only subset that
# scripts/fonts.sh downloads, as the latin @font-face rules of
# https://cdn.jsdelivr.net/npm/@fontsource/instrument-sans@5.3.0/index.css and of noto-sans-mono@5.3.0 declare it.
# A character outside it would render in a fallback font. Inclusive (first, last) code point ranges.
FONT_RANGES = (
    (0x0000, 0x00FF), (0x0131, 0x0131), (0x0152, 0x0153), (0x02BB, 0x02BC), (0x02C6, 0x02C6), (0x02DA, 0x02DA),
    (0x02DC, 0x02DC), (0x0304, 0x0304), (0x0308, 0x0308), (0x0329, 0x0329), (0x2000, 0x206F), (0x20AC, 0x20AC),
    (0x2122, 0x2122), (0x2191, 0x2191), (0x2193, 0x2193), (0x2212, 0x2212), (0x2215, 0x2215), (0xFEFF, 0xFEFF),
    (0xFFFD, 0xFFFD),
)

# The scenes in playing order, with the timings of the page language: subtitle timings follow the translated text.
SCENES = """scenes.map(s => ({
  chapter: s.chapter || 0, title: s.title || '',
  start: s.start, end: s.end, subs: s.subs.map(x => [x.start, x.end])}))"""

# Renders the frame at t, then returns the distinct texts shown on the stage outside the subtitle (the engine
# translates it) and any [translate="no"] element: the text nodes with a letter, whitespace collapsed, whose element
# and its ancestors are displayed, visible, and opaque enough to read (the frozen page sets these per frame).
VISIBLE_TEXTS = r"""(t) => {
  renderAt(t);
  const stage = document.getElementById('stage');

  const isShown = (element) => {
    // visibility is inherited, so the computed value of the element itself tells; display and opacity are not
    if (getComputedStyle(element).visibility === 'hidden') return false;
    let opacity = 1;
    for (let node = element; node !== stage.parentElement; node = node.parentElement) {
      const style = getComputedStyle(node);
      if (style.display === 'none') return false;
      opacity *= parseFloat(style.opacity);
    }
    return opacity > 0.01;
  };

  const texts = new Set();
  const walker = document.createTreeWalker(stage, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const text = node.textContent.replace(/\s+/g, ' ').trim();
    if (!/\p{L}/u.test(text)) continue;
    const element = node.parentElement;
    if (element.closest('#sub, [translate="no"], defs, title, style, script')) continue;
    if (isShown(element)) texts.add(text);
  }
  return [...texts];
}"""


def parse_args():
    parser = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    add_theme_argument(parser)
    parser.add_argument("--lang", required=True, help="language to check, a two-letter code other than en, e.g. fr")
    parser.add_argument("--update", action="store_true",
                        help="create or complete the dictionary with empty entries and list it on the theme page")
    args = parser.parse_args()
    if not LANG_CODE.match(args.lang) or args.lang == SOURCE_LANG:
        parser.error(f"--lang {args.lang}: a two-letter lowercase code other than {SOURCE_LANG}, e.g. fr")
    return args


# ---------- the dictionary file and the page script tags

def dictionary_header(path):
    """The leading comment and blank lines of a dictionary file, kept when --update rewrites it."""
    header = []
    for line in path.read_text(encoding="utf-8").splitlines():
        if line.strip() and not line.lstrip().startswith("//"):
            break
        header.append(line)
    return header


def write_dictionary(path, lang, header, dictionary):
    """Write a dictionary file in the format read_translations() parses: its header lines, then one
    `translations('<lang>', { ... });` call with the entries as indented JSON, in their order."""
    body = json.dumps(dictionary, indent=2, ensure_ascii=False)
    path.write_text("\n".join([*header, f"translations('{lang}', {body});"]) + "\n", encoding="utf-8")


def create_dictionary(theme, lang):
    """Create an empty dictionary for the theme in the language; report its path."""
    path = theme_dictionary(theme, lang)
    path.parent.mkdir(exist_ok=True)
    header = [f"// {theme} in {lang}: English text -> translation, an empty one not written yet "
              f"(make i18n checks it)"]
    write_dictionary(path, lang, header, {})
    print(f"Created {path.relative_to(ROOT)}")


def add_dictionary_tag(theme, lang):
    """List the dictionary on the theme page: one script tag right after ../../i18n.js, among the other dictionaries
    in code order; report it. Exit if the page does not load ../../i18n.js."""
    page = theme_page(theme)
    lines = page.read_text(encoding="utf-8").splitlines(keepends=True)
    runtime_line = next((i for i, line in enumerate(lines) if f'<script src="{RUNTIME_SRC}">' in line), None)
    if runtime_line is None:
        sys.exit(f'ERROR: {page.relative_to(ROOT)} has no <script src="{RUNTIME_SRC}"></script> to list '
                 f"i18n/{lang}.js after")
    insert_at = runtime_line + 1
    while insert_at < len(lines):
        tag = SCRIPT_TAG.search(lines[insert_at])
        dictionary = DICTIONARY_SRC.match(tag.group(1)) if tag else None
        if dictionary is None or dictionary.group(1) > lang:
            break
        insert_at += 1
    indent = lines[runtime_line][:len(lines[runtime_line]) - len(lines[runtime_line].lstrip())]
    lines.insert(insert_at, f'{indent}<script src="i18n/{lang}.js"></script>\n')
    page.write_text("".join(lines), encoding="utf-8")
    print(f"Listed i18n/{lang}.js on {page.relative_to(ROOT)}")


def add_missing_entries(theme, lang, dictionary, missing):
    """Add each missing key absent from the dictionary with an empty translation, after the existing entries, and
    rewrite the file; return the updated dictionary."""
    added = [key for key in missing if key not in dictionary]
    if not added:
        return dictionary
    path = theme_dictionary(theme, lang)
    updated = {**dictionary, **{key: "" for key in added}}
    write_dictionary(path, lang, dictionary_header(path), updated)
    print(f"Added {len(added)} empty entr{'y' if len(added) == 1 else 'ies'} to {path.relative_to(ROOT)}")
    return updated


def page_script_problems(theme, lang, scripts):
    """The problems of the page's script list: the language's dictionary unlisted or out of place, a dictionary
    file unlisted, a listed dictionary with no file."""
    problems = []
    own = f"i18n/{lang}.js"
    if own not in scripts:
        problems.append(f'the page does not list <script src="{own}"></script> (--update adds it)')
    elif not (RUNTIME_SRC in scripts and SHARED_SRC in scripts
              and scripts.index(RUNTIME_SRC) < scripts.index(own) < scripts.index(SHARED_SRC)):
        problems.append(f"the page lists {own} out of place: after {RUNTIME_SRC} and before {SHARED_SRC}")
    listed = {src for src in scripts if DICTIONARY_SRC.match(src)}
    files = {f"i18n/{path.name}" for path in (THEMES_DIR / theme / "i18n").glob("*.js")}
    # the language's own dictionary, unlisted, is reported above
    for src in sorted(files - listed - {own}):
        problems.append(f"the page does not list {src}, a dictionary of the theme")
    for src in sorted(listed - files):
        problems.append(f"the page lists {src}, which does not exist")
    return problems


def head_keys(html):
    """The dictionary keys of the page head texts, in the order of HEAD_TAGS; a text the page lacks has none."""
    keys = []
    for _, pattern in HEAD_TAGS:
        match = pattern.search(html)
        if match:
            keys.append(head_key(unescape(match.group(1))))
    return keys


# ---------- sample frames

def sample_times(index, scene):
    """The sample frames of a scene: ((scene index, subtitle index), t) in the middle of each subtitle, or
    ((scene index, None), t) in the middle of a scene without subtitle."""
    if not scene["subs"]:
        return [((index, None), (scene["start"] + scene["end"]) / 2)]
    return [((index, j), (start + end) / 2) for j, (start, end) in enumerate(scene["subs"])]


def sample_page(page):
    """Render every sample frame of the page; return its scenes and {sample: {"t": time, "texts": visible texts}}."""
    scenes = page.evaluate(SCENES)
    samples = {}
    for index, scene in enumerate(scenes):
        for sample, t in sample_times(index, scene):
            samples[sample] = {"t": t, "texts": page.evaluate(VISIBLE_TEXTS, t)}
    return scenes, samples


def scene_label(index, scene, scene_count):
    """The chapter number and title of a scene, or INTRO / OUTRO for the first and last scenes without a chapter."""
    if scene["chapter"]:
        return f"{scene['chapter']:02d} {scene['title']}"
    if index == 0:
        return "INTRO"
    if index == scene_count - 1:
        return "OUTRO"
    return f"scene {index}"


# ---------- problems

def quoted(text):
    """A text in double quotes, as in the dictionary file."""
    return json.dumps(text, ensure_ascii=False)


def missing_keys(dictionary, page_missing, fixed_keys):
    """The keys looked up with no translation, in first-seen order: those the page recorded, then the head and
    export keys absent or empty in the dictionary."""
    missing = list(page_missing)
    for key in fixed_keys:
        if not dictionary.get(key) and key not in missing:
            missing.append(key)
    return missing


def placeholder_problems(dictionary):
    """The translations whose {name} placeholders differ from their key's."""
    problems = []
    for key, value in dictionary.items():
        expected = set(PLACEHOLDER.findall(key))
        found = set(PLACEHOLDER.findall(value))
        if value and found != expected:
            problems.append(f"{quoted(key)}: {{{', '.join(sorted(found))}}} instead of "
                            f"{{{', '.join(sorted(expected))}}}")
    return problems


def in_fonts(character):
    code = ord(character)
    return any(first <= code <= last for first, last in FONT_RANGES)


def character_problems(dictionary):
    """The translations with characters outside the brand fonts, each character named once."""
    problems = []
    for key, value in dictionary.items():
        outside = sorted({character for character in value if not in_fonts(character)})
        if outside:
            named = ", ".join(f"{character} U+{ord(character):04X}" for character in outside)
            problems.append(f"{quoted(key)}: {named}")
    return problems


def with_plain_text(texts):
    """The texts, and each one with its HTML tags stripped and whitespace collapsed, as a text node shows it."""
    plain = {" ".join(subtitle_text(text).split()) for text in texts}
    return set(texts) | plain


def english_text_problems(english, translated, dictionary, used):
    """The texts shown at the same sample frame in English and in the language that are neither a translation of
    the dictionary nor a key the page looked up (its translation is missing, reported as such), once each, at their
    first scene and time in the language."""
    english_scenes, english_samples = english
    _, samples = translated
    accepted = with_plain_text([value for value in dictionary.values() if value]) | with_plain_text(used)
    found = {}
    for sample, frame in samples.items():
        english_texts = set(english_samples.get(sample, {"texts": []})["texts"])
        for text in frame["texts"]:
            if text in english_texts and text not in accepted and text not in found:
                found[text] = (sample[0], frame["t"])
    problems = []
    for text, (index, t) in found.items():
        label = scene_label(index, english_scenes[index], len(english_scenes))
        problems.append(f"{label}, {t:.1f}s: {quoted(text)}")
    return problems


def print_report(theme, lang, groups, entry_count, frame_count):
    """Print the problems, grouped with counts, or one OK line; return the exit status."""
    total = sum(len(problems) for _, problems in groups)
    if not total:
        print(f"OK: {theme} in {lang}: {entry_count} entries, all translated and used, "
              f"no English text left on {frame_count} sample frames")
        return 0
    print(f"{theme} in {lang}: {total} problem(s)")
    for heading, problems in groups:
        if problems:
            print(f"{heading} ({len(problems)}):")
            for problem in problems:
                print(f"  {problem}")
    return 1


# ---------- main

def read_pages(theme, lang):
    """Sample the page in English and in the language; return both samplings and the language's i18nReport()."""
    with sync_playwright() as pw:
        browser, page = open_page(pw, theme)
        english = sample_page(page)
        browser.close()
        # A translation in progress is checked too: its missing entries show in English, as in the live player.
        browser, page = open_page(pw, theme, lang, require_translations=False)
        translated = sample_page(page)
        report = page.evaluate("i18nReport()")
        browser.close()
    return english, translated, report


def main():
    args = parse_args()
    theme, lang = args.theme, args.lang
    path = theme_dictionary(theme, lang)
    if not path.is_file():
        if not args.update:
            sys.exit(f"ERROR: {theme} has no {lang} dictionary, {path.relative_to(ROOT)}: create it with "
                     f"`make i18n THEME={theme} LANGS={lang} I18N_ARGS=--update`")
        create_dictionary(theme, lang)
    html = theme_page(theme).read_text(encoding="utf-8")
    if args.update and f"i18n/{lang}.js" not in SCRIPT_TAG.findall(html):
        add_dictionary_tag(theme, lang)
        html = theme_page(theme).read_text(encoding="utf-8")
    scripts = SCRIPT_TAG.findall(html)
    script_problems = page_script_problems(theme, lang, scripts)
    dictionary = read_translations(theme, lang)
    fixed_keys = [*head_keys(html), *EXPORT_KEYS]

    groups = [("Page", script_problems)]
    frame_count = 0
    # The page plays in the language only once it lists the dictionary
    if f"i18n/{lang}.js" in scripts:
        english, translated, report = read_pages(theme, lang)
        frame_count = len(translated[1])
        missing = missing_keys(dictionary, report["missing"], fixed_keys)
        if args.update:
            dictionary = add_missing_entries(theme, lang, dictionary, missing)
        looked_up = set(report["used"]) | set(fixed_keys)
        groups += [
            ("Missing translations", [quoted(key) for key in missing]),
            ("Unused entries", [quoted(key) for key in dictionary if key not in looked_up]),
        ]
    groups += [
        ("Placeholders that differ from the key", placeholder_problems(dictionary)),
        ("Characters missing from the brand fonts", character_problems(dictionary)),
    ]
    if frame_count:
        groups.append(('Visible English text, to wrap in tr() or mark translate="no"',
                       english_text_problems(english, translated, dictionary, report["used"])))
    sys.exit(print_report(theme, lang, groups, len(dictionary), frame_count))


if __name__ == "__main__":
    main()
