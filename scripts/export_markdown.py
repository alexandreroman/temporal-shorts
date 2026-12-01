"""Write src/themes/<theme>.md, the Markdown version of a theme, for coding agents.

The text comes from the built page only, so it cannot drift from the video: the title from the theme page's
<meta name="markdown-title">, the name of the video, which the search-oriented <title> of the page may extend, and
the summary from its <meta name="description">, then one section per chapter of the scenes
(src/themes/<theme>/scenes/), its subtitles joined into one paragraph, then the links of the scene's optional
`sources` ([{ label, url }]), where its facts come from. Each section links to the player at the chapter start.
The links to the player are absolute paths from the site root, /themes/<theme>/#t=<seconds>, as the site is served
at a domain root (the player's home button links to /). The file is committed, like social.png: CI has no
Playwright, so `make html` only copies it to output/themes/<theme>.md.

In another language of the theme (--lang), it writes src/themes/<theme>.<lang>.md from the page in that language,
which must have all its translations: the chapters, subtitles and source labels come translated from the page, the
title, the summary and the fixed labels of the document (EXPORT_KEYS in scripts/common.py, e.g. "Watch the video")
from the theme's dictionary (src/themes/<theme>/i18n/<lang>.js), and the player links open the page in that
language, /themes/<theme>/?lang=<lang>#t=<seconds>.

  python scripts/export_markdown.py --theme <theme> [--lang <lang>]
"""
import argparse
import json
import math
import re
import sys
import textwrap
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from common import (EXPORT_KEYS, ROOT, SOURCE_LANG, add_lang_argument, add_theme_argument, check_lang, head_key,
                    open_page, read_translations, subtitle_text, theme_markdown, translate)
from voice_track import require_clips, voice_data
from playwright.sync_api import sync_playwright

LINE_WIDTH = 80

# Everything the page knows of its text: the scenes in playing order, with their chapters and subtitles.
READ_PAGE = """JSON.stringify({
  title: document.querySelector('meta[name="markdown-title"]')?.content ?? null,
  summary: document.querySelector('meta[name="description"]').content,
  scenes: scenes.map(s => ({chapter: s.chapter || null, title: s.title || null, start: s.start,
                            subs: s.subs.map(x => x.text), sources: s.sources ?? []})),
})"""

# Characters that would start emphasis, code, a link or an HTML tag anywhere in a line.
INLINE_MARKUP = re.compile(r"([\\`*_\[\]<])")
# Line starts that would turn a wrapped line of prose into a heading, a quote, a list item or a setext underline.
HEADING_START = re.compile(r"^#{1,6}(?=\s|$)")
MARKER_START = re.compile(r"^>|^[+-](?=\s|$)")
ORDERED_LIST_START = re.compile(r"^(\d{1,9})([.)])(?=\s|$)")
SETEXT_UNDERLINE = re.compile(r"^=+\s*$")
# Characters a link destination cannot hold as they are: CommonMark ends it at whitespace or an unbalanced parenthesis.
URL_UNSAFE = {" ": "%20", "(": "%28", ")": "%29"}


def read_page(theme, lang):
    """The title, summary and scenes of the theme in a language, read from its page in headless Chromium, and the
    dictionary of the fixed labels: None in English.

    The page head stays in English in every language: in another language, the title and summary are translated
    with the theme's dictionary.
    """
    with sync_playwright() as pw:
        browser, page = open_page(pw, theme, lang)
        data = json.loads(page.evaluate(READ_PAGE))
        voice = voice_data(page)
        browser.close()
    # A voiced theme's chapter starts follow its clips: without them, the player links would not match the video.
    if voice:
        require_clips(theme, voice)
    for scene in data["scenes"]:
        check_sources(theme, scene)
    if not data["title"]:
        sys.exit(f'ERROR: src/themes/{theme}/index.html has no <meta name="markdown-title" content="...">, the '
                 "title of its Markdown version")
    data["translations"] = None
    if lang != SOURCE_LANG:
        dictionary = read_translations(theme, lang)
        data["title"] = required_translation(theme, lang, dictionary, head_key(data["title"]))
        data["summary"] = required_translation(theme, lang, dictionary, head_key(data["summary"]))
        for key in EXPORT_KEYS:
            required_translation(theme, lang, dictionary, key)
        data["translations"] = dictionary
    return data


def required_translation(theme, lang, dictionary, key):
    """The translation of a key, from the theme's dictionary; exit when it is missing or empty."""
    translation = dictionary.get(key)
    if not translation:
        sys.exit(f"ERROR: {theme}: no {lang} translation of {key!r}\n"
                 f"Run `make i18n THEME={theme} LANGS={lang}` to list the missing translations.")
    return translation


def check_sources(theme, scene):
    """Stop with a clear message when a scene's `sources` are not a list of {label, url} with an http(s) URL."""
    where = f"Chapter {scene['chapter']}" if scene["chapter"] else f"The scene starting at {scene['start']:.2f} s"
    sources = scene["sources"]
    if not isinstance(sources, list):
        sys.exit(f"ERROR: {theme}: {where} has `sources` that are not a list of {{ label, url }}")
    for source in sources:
        label = source.get("label") if isinstance(source, dict) else None
        url = source.get("url") if isinstance(source, dict) else None
        if not isinstance(label, str) or not label.strip():
            sys.exit(f"ERROR: {theme}: {where} has a source without a `label`: {source!r}")
        if not isinstance(url, str) or not url.startswith(("https://", "http://")):
            sys.exit(f"ERROR: {theme}: {where} has a source whose `url` is not an http(s) URL: {source!r}")


def plain_text(text):
    """Collapse whitespace and escape the characters Markdown would read as inline markup."""
    return INLINE_MARKUP.sub(r"\\\1", " ".join(text.split()))


def escape_line_start(line):
    """Escape the first character of a line that Markdown would read as the start of a block."""
    if HEADING_START.match(line) or MARKER_START.match(line) or SETEXT_UNDERLINE.match(line):
        return "\\" + line
    return ORDERED_LIST_START.sub(r"\1\\\2", line)


def paragraph(text):
    """Wrap a paragraph at LINE_WIDTH columns, never splitting a word."""
    lines = textwrap.wrap(text, width=LINE_WIDTH, break_long_words=False, break_on_hyphens=False)
    return "\n".join(escape_line_start(line) for line in lines)


def markdown_url(url):
    """The URL as a link destination, with the characters that would end it percent-encoded."""
    return "".join(URL_UNSAFE.get(char, char) for char in url)


def sources_line(sources, translations):
    """The "Sources: [label](url), ..." line of a section.

    One line, never wrapped: the URLs outgrow LINE_WIDTH anyway, and a wrap would split a label across lines.
    """
    links = [f"[{plain_text(source['label'])}]({markdown_url(source['url'])})" for source in sources]
    key = "Source: {links}" if len(links) == 1 else "Sources: {links}"
    return translate(translations, key, links=", ".join(links))


def time_label(seconds):
    """m:ss, as in the player's time label."""
    return f"{seconds // 60}:{seconds % 60:02}"


def sections(scenes, translations):
    """Group the subtitles into sections: the lead (scenes before the first chapter), one per chapter, then the outro.

    Each section is a dict with its kind ("lead", "chapter" or "outro"), its heading (None for the lead), its start
    in seconds, its subtitles and the sources of its scenes. A scene without a chapter after the chapters, the
    closing scene, starts the outro.
    """
    lead = {"kind": "lead", "heading": None, "start": 0, "subs": [], "sources": []}
    result = [lead]
    for scene in scenes:
        current = result[-1]
        if scene["chapter"]:
            heading = translate(translations, "Chapter {n}: {title}", n=scene["chapter"],
                                title=plain_text(scene["title"]))
            current = {"kind": "chapter", "heading": heading, "start": scene["start"], "subs": [], "sources": []}
            result.append(current)
        elif current["kind"] == "chapter":
            heading = translate(translations, "Outro")
            current = {"kind": "outro", "heading": heading, "start": scene["start"], "subs": [], "sources": []}
            result.append(current)
        current["subs"] += [plain_text(subtitle_text(sub)) for sub in scene["subs"]]
        current["sources"] += scene["sources"]
    return result


def player_seconds(start):
    """The whole second to open the player at for a section start.

    Rounded up: one frame before its start, the player still shows the previous scene and its chapter header.
    """
    return math.ceil(start)


def player_url(theme, lang):
    """The absolute path of the theme's player in a language: /themes/<theme>/, with ?lang=<lang> in a language other
    than English."""
    url = f"/themes/{theme}/"
    if lang != SOURCE_LANG:
        url += f"?lang={lang}"
    return url


def markdown(theme, lang, data):
    """The Markdown document of the theme in a language."""
    player = player_url(theme, lang)
    translations = data["translations"]
    blocks = [
        f"# {plain_text(data['title'])}",
        paragraph(plain_text(data["summary"])),
        f"[{translate(translations, 'Watch the video')}]({player})",
    ]
    for section in sections(data["scenes"], translations):
        if section["heading"] is not None:
            seconds = player_seconds(section["start"])
            watch_from = translate(translations, "Watch from {time}", time=time_label(seconds))
            blocks.append(f"## {section['heading']}")
            blocks.append(f"[{watch_from}]({player}#t={seconds})")
        if section["subs"]:
            blocks.append(paragraph(" ".join(section["subs"])))
        if section["sources"]:
            blocks.append(sources_line(section["sources"], translations))
    return "\n\n".join(blocks) + "\n"


def main():
    parser = argparse.ArgumentParser(description="Write the Markdown version of a theme, for coding agents.")
    add_theme_argument(parser)
    add_lang_argument(parser)
    args = parser.parse_args()
    check_lang(args.theme, args.lang)
    data = read_page(args.theme, args.lang)
    out = theme_markdown(args.theme, args.lang)
    out.write_text(markdown(args.theme, args.lang, data), encoding="utf-8")
    print(out.relative_to(ROOT))


if __name__ == "__main__":
    main()
