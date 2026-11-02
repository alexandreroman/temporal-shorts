"""Build every page of src/ into a self-contained file: output/themes/<theme>/index.html and output/index.html.

Each theme page becomes a standalone HTML player, and src/index.html the home page that links to them. The
stylesheets, scripts, fonts and images of each page are inlined so it opens offline; a single player file plays
with no other file, while the home page links to the players below it: output/ mirrors src/, so the
relative links stay the same. Each page's social.png, written by `make social`, is copied next to it. A home page
card with the hidden attribute is dropped from the build: its theme is unlisted, but still built and reachable.

Each theme's Markdown version for coding agents, src/themes/<theme>.md, written by `make markdown`, is copied to
output/themes/<theme>.md, next to the theme folder, and the theme page links to it with
<link rel="alternate" type="text/markdown" href="/themes/<theme>.md">, so that an agent reading the page finds the
text of the video. The href is an absolute path, as the site is served at a domain root. The same text, as HTML,
goes into the body of the theme page: a transcript out of sight but read by screen readers and search engines,
which find the rest of the text inside JavaScript only. The frames are captured from src/, never from output/: the
transcript never shows in a video. The <title> of a built theme page also gets the site name, "<title> | Temporal
Shorts", for browser tabs and search results; the home page title starts with it already.

A theme with dictionaries (src/themes/<theme>/i18n/<lang>.js) plays in each of its languages from the same page, with
?lang=<lang>. Its page also links to the Markdown version of each other language, /themes/<theme>.<lang>.md, copied from
src/themes/<theme>.<lang>.md, and holds a JSON block, <script type="application/json" id="page-languages">, from which
the player takes the head and transcript of the page in that language: its title, description, structured data and
transcript, read from the dictionary (the page head texts) and from that language's Markdown version. A language is
published only once complete: its dictionary parses, the page lists it, every entry of the dictionary is translated, the
page head texts included, and its Markdown version exists. The build exits on an incomplete language, unless the
HTML_DRAFTS environment variable is 1, as in the builds of `make serve`: it then leaves that language out of the built
head, sitemap and Markdown links, with a warning: ?lang=<lang> may still play it, under the English head.

The site icon, src/favicon.svg, and its PNG version for phones, src/apple-touch-icon.png, written by
`make social`, are copied to the root of output/, and every page links to them by absolute path.

Link previews on social networks need absolute URLs: when the SITE_URL environment variable holds the root URL of
the deployed site, set by the Pages workflow, each page also gets a canonical link and the link preview tags of
social networks (Open Graph, X card), then structured data for search engines (JSON-LD): the home page as a
WebSite of the listed themes, each theme page as a LearningResource, its audience from <meta name="audience">, with
its breadcrumb trail. These keep the bare title. A theme page with other languages also gets hreflang links to the
URL of each language, and no static canonical link: one static page serves every language, so the player sets the
canonical link of the language it plays, English included, from those hreflang links. output/ also
gets a sitemap.xml of the home page and the listed themes in each of their languages, and a robots.txt that points
to it. Each sitemap URL carries as <lastmod> the date of the last commit that changed the page's own content
(src/index.html; a theme folder, which holds its dictionaries, and its Markdown version in that language), read with
git; a shallow clone or a tree without git gets none. Without SITE_URL, the pages are built with none of these, and the
build deletes the sitemap.xml and robots.txt of an earlier one. Standard library only.

  python scripts/build_html.py
  SITE_URL=https://example.com python scripts/build_html.py
  HTML_DRAFTS=1 python scripts/build_html.py
"""
import base64
import functools
import json
import os
import re
import shutil
import subprocess
import sys
from html import escape, unescape
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from common import (AUDIENCE_TAG, CRAWLER_FILES, DESCRIPTION_TAG, HOME_PAGE, OUTPUT, ROOT, SCRIPT_TAG, SITE_ICONS,
                    SOURCE_LANG, SRC, TITLE_TAG, built_page, dictionary_files, dictionary_language,
                    dictionary_tag_problem, head_key, lang_suffix, page_head_keys, page_sources, parse_translations,
                    read_translations, theme_dictionary, theme_markdown, theme_names, theme_page)

SITE_NAME = "Temporal Shorts"
# The preview image of a page lives next to it, in src/ and output/ alike, so its URL is the page URL + this name.
SOCIAL_IMAGE = "social.png"
SOCIAL_IMAGE_WIDTH, SOCIAL_IMAGE_HEIGHT = 1200, 630

# Structured data (JSON-LD, schema.org) for search engines. The author and publisher are a person: the site is no
# official Temporal site.
SCHEMA_CONTEXT = "https://schema.org"
AUTHOR = {"@type": "Person", "name": "Alexandre Roman", "url": "https://www.linkedin.com/in/alexandre-roman"}
LEARNING_RESOURCE_TYPE = "Animated explainer video"
# What each theme's video is about, besides Temporal itself: one or two topics per theme, which a new theme adds.
THEME_TOPICS = {
    "meet-temporal": ["Durable Execution", "Temporal Cloud"],
    "durable-execution": ["Durable Execution", "Workflow"],
    "human-in-the-loop": ["Human-in-the-loop", "Approval workflow"],
    "durable-ai-agents": ["AI agent", "Durable Execution"],
    "agent-harness": ["AI agent", "Temporal Agent Harness"],
    "worker-tuning": ["Worker tuning", "Task Queue"],
    "security": ["Security", "Temporal Proxy", "Temporal Nexus"],
    "temporal-proxy": ["Temporal Proxy", "Encryption", "Security"],
    "ai-agent-security": ["AI agent", "AI security", "Human-in-the-loop"],
    "agents-in-production": ["Agent IA", "Exécution durable", "Mise en production"],
}

MIME_TYPES = {
    ".woff2": "font/woff2",
    ".svg": "image/svg+xml",
    ".jpg": "image/jpeg",
}

# Relative to the stylesheet, as the browser resolves them.
FONT_URL = re.compile(r"url\((fonts/[^)]+)\)")
STYLESHEET_TAG = re.compile(r'<link rel="stylesheet" href="([^"]+)">')
# an asset file, in src/assets/ or one of its folders (assets/languages/go.svg)
ASSET_REF = re.compile(r"assets/[\w.-]+(?:/[\w.-]+)*")
DATA_URI = re.compile(r"data:[^\"')\s]+")
# A link carrying the standard hidden attribute, whatever its other attributes and their order; match it
# case-insensitively, like every HTML attribute name. The lookahead after the tag name leaves the whitespace before
# a first attribute to start the name of hidden, and the lookahead after hidden ends it, so that an href such as
# themes/hidden-x/ never matches.
HIDDEN_LINK_TAG = r'<a(?=\s)[^>]*\shidden(?=[\s>=])[^>]*>'
# A whole home page card of an unlisted theme, with its indentation and line break. Cards hold no nested <a>, so
# the card ends at the first </a>.
HIDDEN_CARD = re.compile(r'^[ \t]*' + HIDDEN_LINK_TAG + r'.*?</a>[ \t]*\n',
                         re.DOTALL | re.MULTILINE | re.IGNORECASE)
# The theme a home page card links to, e.g. themes/meet-temporal/.
CARD_THEME = re.compile(r'\shref="themes/([^/"]+)/"')

# Absolute paths from the site root, like the player's home button: the site is served at a domain root.
ICON_LINKS = """
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">"""

# The blocks of a theme's Markdown version (see export_markdown.py), separated by blank lines: the # title and the
# ## chapter headings, the "[Watch ...](/themes/...)" links to the player, and paragraphs of prose, the last of a
# chapter possibly its "Sources: [label](url), ..." line. A link to the player is told by its URL, an absolute path
# from the site root, rather than by its label, which another language translates.
MARKDOWN_HEADING = re.compile(r"(#+) (.+)")
PLAYER_LINK = re.compile(r"\[[^\]]*\]\(/themes/[^)]*\)")
# An inline link, [text](url), its text in group 1. Prose escapes its brackets (\[), which the lookbehind skips.
MARKDOWN_LINK = re.compile(r"(?<!\\)\[((?:\\.|[^\\\]])*)\]\([^)\s]*\)")
# A backslash escape: in CommonMark, a backslash before any ASCII punctuation character stands for that character.
MARKDOWN_ESCAPE = re.compile(r"\\([!-/:-@\[-`{-~])")
# The standard visually hidden pattern: the transcript takes no room on screen, yet screen readers and search engine
# crawlers read it, which display:none or the hidden attribute would prevent. The style is inline because the
# transcript exists in the built pages only: a rule in styles.css, a video input, would invalidate every MP4 and SRT.
TRANSCRIPT_STYLE = ("position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;"
                    "margin:-1px;padding:0;border:0")
TRANSCRIPT_TAG = '<article class="transcript"'


def data_uri(path):
    mime = MIME_TYPES.get(path.suffix)
    if mime is None:
        sys.exit(f"ERROR: no MIME type known for {path.name}")
    encoded = base64.b64encode(path.read_bytes()).decode("ascii")
    return f"data:{mime};base64,{encoded}"


def inline_assets(text):
    """Replace every assets/<file> reference with a data URI."""
    def replace(match):
        path = SRC / match.group(0)
        if not path.is_file():
            sys.exit(f"ERROR: missing asset {path}")
        return data_uri(path)

    return ASSET_REF.sub(replace, text)


def source_path(base_dir, relative_path):
    """Resolve a reference found in a file of base_dir; exit if it points outside src/."""
    path = (base_dir / relative_path).resolve()
    if not path.is_relative_to(SRC):
        sys.exit(f"ERROR: {relative_path} (from {base_dir}) points outside {SRC}")
    return path


def inline_fonts(css, css_dir):
    """Replace each fonts/<file> URL with a data URI."""
    def replace(match):
        path = source_path(css_dir, match.group(1))
        if not path.is_file():
            sys.exit(f"ERROR: missing font file {path}\nRun `bash scripts/fonts.sh` to download the fonts.")
        return f"url({data_uri(path)})"

    return FONT_URL.sub(replace, css)


def read_source(path):
    if not path.is_file():
        sys.exit(f"ERROR: missing source file {path}")
    return path.read_text(encoding="utf-8")


def inline_stylesheets(html, page_dir):
    """Replace each <link rel="stylesheet"> with an inline <style> block, its fonts and assets inlined."""
    def replace(match):
        stylesheet = source_path(page_dir, match.group(1))
        css = inline_fonts(inline_assets(read_source(stylesheet)), stylesheet.parent)
        return f"<style>\n{css}\n</style>"

    return STYLESHEET_TAG.sub(replace, html)


def inline_scripts(html, page_dir):
    """Replace each <script src="..."> with an inline <script> block holding the file content."""
    def replace(match):
        js = inline_assets(read_source(source_path(page_dir, match.group(1))))
        # A literal "</script" would close the inline block early; "<\/" means the same inside JS.
        js = js.replace("</script", "<\\/script")
        return f"<script>\n{js}\n</script>"

    return SCRIPT_TAG.sub(replace, html)


def site_url():
    """The root URL of the deployed site, from SITE_URL, without a trailing slash; empty when unset."""
    return os.environ.get("SITE_URL", "").strip().rstrip("/")


def drafts_allowed():
    """True when HTML_DRAFTS is 1, as in the builds of `make serve`: an incomplete language is left out of its page
    with a warning instead of stopping the build."""
    return os.environ.get("HTML_DRAFTS") == "1"


def public_url(source, site):
    """The URL of a page on the site: its folder, e.g. <site>/themes/<theme>/, never index.html."""
    folder = source.parent.relative_to(SRC)
    path = "".join(f"{part}/" for part in folder.parts)
    return f"{site}/{path}"


def page_text(html, source, pattern, what):
    """The text matched by pattern in the page, entities decoded and whitespace collapsed; exit if it is missing."""
    match = pattern.search(html)
    if match is None:
        sys.exit(f"ERROR: {source} has no {what}")
    # The page text is HTML already: unescape it first, so that an entity such as &amp; is not escaped twice.
    return head_key(unescape(match.group(1)))


def page_title(html, source):
    return page_text(html, source, TITLE_TAG, "<title>")


def attribute(text):
    """Plain text escaped for a double-quoted attribute."""
    # Inside double quotes, only " needs escaping on top of &, < and >: an apostrophe stays readable.
    return escape(text, quote=False).replace('"', "&quot;")


def insert_after_description(html, tags):
    """Insert tags right after the description, at the top of <head>.

    The tags start with a line break and end without one, to sit on their own lines.
    """
    description_end = DESCRIPTION_TAG.search(html).end()
    return html[:description_end] + tags + html[description_end:]


def incomplete_reason(theme, lang, html):
    """Why a language of a theme is not ready to publish, or None when it is complete: its dictionary parses, the
    page (html) lists it in place, every entry of the dictionary is translated, the page head texts have an entry,
    and its Markdown version exists."""
    # A dictionary that does not parse is a draft like any other: a translator may be editing it under `make serve`.
    try:
        translations = parse_translations(theme, lang)
    except ValueError as error:
        return str(error)
    tag_problem = dictionary_tag_problem(lang, SCRIPT_TAG.findall(html))
    if tag_problem:
        return tag_problem
    dictionary = theme_dictionary(theme, lang).relative_to(ROOT)
    empty = [key for key, value in translations.items() if not value.strip()]
    if empty:
        return f"{dictionary}: {len(empty)} empty translation(s), starting with {empty[0]!r}"
    absent = [key for key in page_head_keys(html) if key not in translations]
    if absent:
        return f"{dictionary}: no translation of the page head text {absent[0]!r}"
    markdown = theme_markdown(theme, lang)
    if not markdown.is_file():
        return f"missing Markdown version {markdown.relative_to(ROOT)}"
    return None


# Cached: the head, the Markdown links, the JSON block and the sitemap of a theme all ask, and the warning of a draft
# language must show once per build.
@functools.cache
def published_languages(theme):
    """The languages of a theme that its built page plays: English, then each complete language, in the order of
    its dictionary files.

    Exit on an incomplete language, naming it and the reason; with HTML_DRAFTS=1 (drafts_allowed()), leave it out
    with a warning instead. A dictionary file named after no language, such as a backup fr.bak.js, counts as an
    incomplete language.
    """
    html = read_source(theme_page(theme))
    languages = [SOURCE_LANG]
    for path in dictionary_files(theme):
        lang = path.stem
        try:
            dictionary_language(path)
        except ValueError as error:
            reason = str(error)
        else:
            reason = incomplete_reason(theme, lang, html)
        if reason is None:
            languages.append(lang)
        elif drafts_allowed():
            print(f"WARNING: left out {theme} in {lang}, a draft: {reason}", file=sys.stderr)
        else:
            sys.exit(f"ERROR: {theme} in {lang} is incomplete: {reason}\n"
                     f"Run `make i18n THEME={theme} LANGS={lang}` to list what is missing, and "
                     f"`make markdown THEME={theme} LANGS={lang}`; HTML_DRAFTS=1 leaves the language out, as "
                     f"`make serve` does.")
    return languages


def translated_languages(theme):
    """The published languages of a theme other than English (see published_languages())."""
    return [lang for lang in published_languages(theme) if lang != SOURCE_LANG]


def language_url(url, lang):
    """The URL of a theme page in a language: the page URL in English, else the page URL and ?lang=<lang>."""
    if lang == SOURCE_LANG:
        return url
    return f"{url}?lang={lang}"


def markdown_url(theme, lang=SOURCE_LANG):
    """The absolute path of a theme's Markdown version in a language: /themes/<theme>.md, /themes/<theme>.<lang>.md.

    An absolute path from the site root, like the player's home button: the site is served at a domain root.
    """
    return f"/themes/{theme}{lang_suffix(lang)}.md"


def markdown_links(theme):
    """The links to the theme's Markdown versions: the English one, then one per other language, with its hreflang.

    At the top of <head>, as an agent may read only the start of a page that the inlined fonts make large.
    """
    links = f'\n<link rel="alternate" type="text/markdown" href="{markdown_url(theme)}">'
    for lang in translated_languages(theme):
        links += f'\n<link rel="alternate" type="text/markdown" hreflang="{lang}" href="{markdown_url(theme, lang)}">'
    return links


def language_links(url, languages):
    """The hreflang links of a page that plays in several languages: one per language, then x-default, English."""
    links = ""
    for lang in languages:
        links += f'\n<link rel="alternate" hreflang="{lang}" href="{language_url(url, lang)}">'
    return links + f'\n<link rel="alternate" hreflang="x-default" href="{url}">'


def canonical_link(url):
    return f'\n<link rel="canonical" href="{url}">'


def social_tags(url, title, description):
    """The link preview tags of social networks (Open Graph, X card) of the page at url."""
    title = attribute(title)
    description = attribute(description)
    return f"""
<meta property="og:type" content="website">
<meta property="og:site_name" content="{SITE_NAME}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{description}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{url}{SOCIAL_IMAGE}">
<meta property="og:image:width" content="{SOCIAL_IMAGE_WIDTH}">
<meta property="og:image:height" content="{SOCIAL_IMAGE_HEIGHT}">
<meta property="og:image:alt" content="{title}">
<meta name="twitter:card" content="summary_large_image">"""


def home_structured_data(site, description):
    """The home page as a schema.org WebSite whose parts are the listed themes, named after their page <title>."""
    parts = []
    for theme in listed_themes():
        page = theme_page(theme)
        title = page_title(read_source(page), page)
        parts.append({"@type": "LearningResource", "name": title, "url": public_url(page, site)})
    return {
        "@context": SCHEMA_CONTEXT,
        "@type": "WebSite",
        "name": SITE_NAME,
        "url": public_url(HOME_PAGE, site),
        "description": description,
        "inLanguage": SOURCE_LANG,
        "author": AUTHOR,
        "publisher": AUTHOR,
        "hasPart": parts,
    }


def theme_structured_data(theme, site, title, description, audience, lang=SOURCE_LANG):
    """A theme page in a language as a schema.org LearningResource, part of the site, and the breadcrumb trail from
    the home page."""
    topics = THEME_TOPICS.get(theme)
    if topics is None:
        sys.exit(f"ERROR: {theme} has no entry in THEME_TOPICS (scripts/build_html.py): add the topics of its video")
    page_url = public_url(theme_page(theme), site)
    url = language_url(page_url, lang)
    home_url = public_url(HOME_PAGE, site)
    resource = {
        "@type": "LearningResource",
        "name": title,
        "description": description,
        "url": url,
        # One preview image for every language: link preview crawlers run no JavaScript.
        "image": f"{page_url}{SOCIAL_IMAGE}",
        "inLanguage": lang,
        "learningResourceType": LEARNING_RESOURCE_TYPE,
        "about": [{"@type": "Thing", "name": topic} for topic in ["Temporal", *topics]],
        "audience": {"@type": "Audience", "audienceType": audience},
        "isPartOf": {"@type": "WebSite", "name": SITE_NAME, "url": home_url},
        "author": AUTHOR,
    }
    breadcrumbs = {
        "@type": "BreadcrumbList",
        "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": SITE_NAME, "item": home_url},
            {"@type": "ListItem", "position": 2, "name": title, "item": url},
        ],
    }
    return {"@context": SCHEMA_CONTEXT, "@graph": [resource, breadcrumbs]}


def script_json(data):
    """JSON text safe inside an HTML <script> block."""
    # A literal "</script" would close the block early, and "<!--" would change how the browser parses the rest of
    # it; the escape \u003c means "<" to a JSON parser, and "<" appears in JSON in strings only.
    return json.dumps(data, indent=2, ensure_ascii=False).replace("<", "\\u003c")


def structured_data_script(data):
    """A JSON-LD block holding structured data for search engines."""
    return f'\n<script type="application/ld+json">\n{script_json(data)}\n</script>'


def head_tags(source, site, title, description, audience):
    """The tags the build adds right after the description, at the top of <head>; the ones with URLs need a site.

    In this order: the site icons, the theme's Markdown versions, the hreflang links of a theme with several
    languages, the canonical link and the link preview tags, then the structured data. They go ahead of the inlined
    fonts and scripts: link preview crawlers, such as Slack's, read only the start of a page.
    """
    tags = ICON_LINKS
    languages = [SOURCE_LANG]
    if source != HOME_PAGE:
        languages = published_languages(source.parent.name)
        tags += markdown_links(source.parent.name)
    if not site:
        return tags
    url = public_url(source, site)
    if len(languages) > 1:
        # One static page serves every language: the player sets the canonical link of the language it plays,
        # English included, from these hreflang links.
        tags += language_links(url, languages)
    else:
        tags += canonical_link(url)
    tags += social_tags(url, title, description)
    if source == HOME_PAGE:
        data = home_structured_data(site, description)
    else:
        data = theme_structured_data(source.parent.name, site, title, description, audience)
    return tags + structured_data_script(data)


def suffixed_title(title):
    """The title of a theme page in browser tabs and search results: "<title> | Temporal Shorts"."""
    return f"{title} | {SITE_NAME}"


def add_title_suffix(html, title):
    """Append the site name to the <title> of a theme page, in browser tabs and search results.

    The home page title starts with it already. The link preview tags and the structured data keep the bare title,
    next to their own site name.
    """
    suffixed = f"<title>{escape(suffixed_title(title), quote=False)}</title>"
    return TITLE_TAG.sub(lambda match: suffixed, html, count=1)


def markdown_version(theme, lang=SOURCE_LANG):
    """The theme's Markdown version in a language, written by `make markdown` and committed; exit if it is missing."""
    markdown = theme_markdown(theme, lang)
    if not markdown.is_file():
        sys.exit(f"ERROR: missing Markdown version {markdown}\n"
                 f"Run `make markdown THEME={theme} LANGS={lang}` to write it, then commit it.")
    return markdown


def head_translation(translations, text):
    """The translation of a page head text, whitespace collapsed; published_languages() made sure it exists."""
    return head_key(translations[head_key(text)])


def page_languages(theme, site, title, description, audience):
    """The head and transcript of a theme page in each published language other than English, by language code.

    The player of a page opened with ?lang=<lang> takes them from the JSON block of page_languages_script(). Each
    language holds its title with the site name, description, structured data (None without a site), the transcript
    built from its Markdown version. The canonical link is not part of it: the player takes it from the hreflang
    links of the page.
    """
    languages = {}
    for lang in translated_languages(theme):
        translations = read_translations(theme, lang)
        lang_title = head_translation(translations, title)
        lang_description = head_translation(translations, description)
        lang_audience = head_translation(translations, audience)
        structured_data = None
        if site:
            structured_data = theme_structured_data(theme, site, lang_title, lang_description, lang_audience, lang)
        languages[lang] = {
            "title": suffixed_title(lang_title),
            "description": lang_description,
            "structuredData": structured_data,
            "transcript": transcript_html(markdown_version(theme, lang)),
        }
    return languages


def page_languages_script(languages):
    """The JSON block of page_languages(), read by the player: data only, which inline_scripts() leaves alone."""
    return f'<script type="application/json" id="page-languages">\n{script_json(languages)}\n</script>\n'


def markdown_text(text):
    """The plain text of a Markdown block: whitespace collapsed, links reduced to their text, backslash escapes
    resolved."""
    text = MARKDOWN_LINK.sub(r"\1", " ".join(text.split()))
    return MARKDOWN_ESCAPE.sub(r"\1", text)


def transcript_html(markdown):
    """The text of a theme's Markdown version as a visually hidden <article>, for screen readers and search engines.

    The title becomes an <h1>, each chapter heading an <h2>, each paragraph a <p>. The links to the player are
    dropped, and the source links keep their text only: a link hidden from sight but reachable with the Tab key
    would trap keyboard users.
    """
    elements = []
    for block in markdown.read_text(encoding="utf-8").strip().split("\n\n"):
        if PLAYER_LINK.fullmatch(block):
            continue
        heading = MARKDOWN_HEADING.fullmatch(block)
        if heading is None:
            tag = "p"
            text = block
        elif len(heading.group(1)) <= 2:
            tag = f"h{len(heading.group(1))}"
            text = heading.group(2)
        else:
            sys.exit(f"ERROR: {markdown} holds a heading deeper than ##, which the transcript does not expect: "
                     f"{block!r}")
        elements.append(f"<{tag}>{escape(markdown_text(text), quote=False)}</{tag}>")
    if not elements or not elements[0].startswith("<h1>"):
        sys.exit(f"ERROR: {markdown} does not start with a # title")
    body = "\n".join(elements)
    return f'{TRANSCRIPT_TAG} style="{TRANSCRIPT_STYLE}">\n{body}\n</article>\n'


def add_transcript(html, source, markdown, languages=None):
    """Insert the transcript at the start of the scripts of <body>, after the stage, out of sight, followed by the
    JSON block of the other languages, if any.

    The scenes hold the text of a theme inside JavaScript, which search engines may not run: the transcript gives
    them that text as HTML. Only the built pages carry it: the frames are captured from src/, so it never shows in a
    video. The JSON block goes before the scripts too: boot(), in the last one, starts the player, which reads it.
    """
    body_start = html.find("<body")
    if body_start == -1:
        sys.exit(f"ERROR: {source} has no <body>")
    first_script = SCRIPT_TAG.search(html, body_start)
    if first_script is None:
        sys.exit(f"ERROR: {source} has no <script src> in its <body>, before which the transcript goes")
    insert_at = first_script.start()
    inserted = transcript_html(markdown)
    if languages:
        inserted += page_languages_script(languages)
    return html[:insert_at] + inserted + html[insert_at:]


def check_transcript(html):
    # Once, in <body>: a page without it would show search engines no text, a second copy would repeat it.
    if html.count(TRANSCRIPT_TAG) != 1 or html.find(TRANSCRIPT_TAG) < html.find("<body"):
        sys.exit("ERROR: the theme page does not hold exactly one transcript in its <body>")


def copy_social_image(source, out):
    """Copy the preview image of a page next to its build: it is linked by URL, never inlined."""
    image = source.parent / SOCIAL_IMAGE
    if not image.is_file():
        sys.exit(f"ERROR: missing social preview image {image}\nRun `make social` to write it, then commit it.")
    shutil.copyfile(image, out.parent / SOCIAL_IMAGE)


def copy_site_icons():
    """Copy the site icon and its PNG version for phones to the root of output/, where every page links to them."""
    for name in SITE_ICONS:
        icon = SRC / name
        if not icon.is_file():
            sys.exit(f"ERROR: missing site icon {icon}\nsrc/favicon.svg is a source file; `make social` writes "
                     "src/apple-touch-icon.png from it: run it, then commit the image.")
        shutil.copyfile(icon, OUTPUT / name)


def hidden_themes():
    """The unlisted themes: those whose home page card carries the hidden attribute."""
    themes = []
    for card in HIDDEN_CARD.finditer(read_source(HOME_PAGE)):
        link = CARD_THEME.search(card.group(0))
        if link is None:
            sys.exit(f"ERROR: a hidden card of {HOME_PAGE} links to no themes/<theme>/ folder")
        themes.append(link.group(1))
    return themes


def listed_themes():
    """The themes the home page lists: every theme but the unlisted ones."""
    hidden = hidden_themes()
    return [theme for theme in theme_names() if theme not in hidden]


def page_content_paths(source, lang=SOURCE_LANG):
    """The files and folders that hold a page's own content in a language, whose last commit dates the page in the
    sitemap.

    The home page is src/index.html; a theme page is its folder, src/themes/<theme>/ (its page, scenes, helpers and
    dictionaries), and its Markdown version in that language, src/themes/<theme>[.<lang>].md. The shared sources
    (engine.js, styles.css, shared.js, assets) are left out on purpose: <lastmod> tells of a change of the page's own
    content.
    """
    if source == HOME_PAGE:
        return [HOME_PAGE]
    theme = source.parent.name
    return [source.parent, theme_markdown(theme, lang)]


def git(*args):
    """The output of a git command run in the project, stripped; None if git is missing or the command fails."""
    try:
        result = subprocess.run(["git", *args], cwd=ROOT, capture_output=True, text=True)
    except FileNotFoundError:
        return None
    if result.returncode != 0:
        return None
    return result.stdout.strip()


def last_change_dates(entries):
    """The committer date of the last commit that changed each page's own content, by (page, language) entry; None
    without git history.

    Dates come from commits only: uncommitted changes are ignored, and a page whose content no commit touches gets
    None. A shallow clone, such as the default checkout of GitHub Actions, holds a single commit, whose date would
    stand for every file: no date beats a wrong one.
    """
    shallow = git("rev-parse", "--is-shallow-repository")
    if shallow is None:
        print("Skipped <lastmod> in sitemap.xml: no git repository, or no git")
        return None
    if shallow == "true":
        print("Skipped <lastmod> in sitemap.xml: the clone is shallow, its dates are not those of the last changes")
        return None
    dates = {}
    for page, lang in entries:
        paths = [str(path.relative_to(ROOT)) for path in page_content_paths(page, lang)]
        # Strict ISO 8601 with the committer's offset, e.g. 2026-10-13T10:15:00+02:00: a W3C datetime.
        dates[page, lang] = git("log", "-1", "--format=%cI", "--", *paths) or None
    return dates


def sitemap(site):
    """The sitemap of the home page and the listed theme pages, each in every language (?lang=<lang>); the unlisted
    themes stay out of search engines' way.

    Each URL carries the date of the last commit that changed the page's own content as <lastmod>, when the git
    history gives it (see last_change_dates()).
    """
    entries = [(HOME_PAGE, SOURCE_LANG)]
    for theme in listed_themes():
        entries += [(theme_page(theme), lang) for lang in published_languages(theme)]
    dates = last_change_dates(entries) or {}
    lines = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for page, lang in entries:
        lastmod = ""
        if dates.get((page, lang)):
            lastmod = f"<lastmod>{dates[page, lang]}</lastmod>"
        url = language_url(public_url(page, site), lang)
        lines.append(f"  <url><loc>{escape(url)}</loc>{lastmod}</url>")
    lines.append("</urlset>")
    return "\n".join(lines) + "\n"


def robots_txt(site):
    """Let every crawler in, and point it to the sitemap."""
    return f"User-agent: *\nAllow: /\n\nSitemap: {site}/sitemap.xml\n"


def write_crawler_files(site):
    """Write sitemap.xml and robots.txt at the root of output/; without a site, delete those of an earlier build.

    Both need absolute URLs, so they exist only on the deployed site: a stale pair left by a build with SITE_URL
    would point a local server to the deployed one.
    """
    if not site:
        for name in CRAWLER_FILES:
            (OUTPUT / name).unlink(missing_ok=True)
        return
    for name, text in (("sitemap.xml", sitemap(site)), ("robots.txt", robots_txt(site))):
        path = OUTPUT / name
        path.write_text(text, encoding="utf-8")
        print(path)


def check_self_contained(html):
    # Strip the data URIs first: a base64 payload could contain "fonts/" by pure chance.
    leftover = DATA_URI.sub("", html)
    for marker in ("fonts/", "assets/", "<script src=", 'rel="stylesheet"'):
        if marker in leftover:
            sys.exit(f"ERROR: the output still references {marker!r}")


def drop_hidden_cards(html):
    """Remove each home page card that carries the hidden attribute: the page keeps no link to an unlisted theme."""
    return HIDDEN_CARD.sub("", html)


def check_no_hidden_cards(html):
    # Searches for the opening tag alone: a card that drop_hidden_cards() missed, e.g. sharing a line with another
    # tag, would otherwise leak the link to an unlisted theme.
    if re.search(HIDDEN_LINK_TAG, html, re.IGNORECASE):
        sys.exit("ERROR: the home page still holds a link with the hidden attribute")


def check_social_tags_first(html):
    """Exit unless og:image comes before the first inline style or script, within reach of link preview crawlers."""
    image_tag = html.find('<meta property="og:image"')
    if image_tag == -1:
        sys.exit("ERROR: the output has no og:image tag")
    for block in ("<style", "<script"):
        block_start = html.find(block)
        if block_start != -1 and block_start < image_tag:
            sys.exit(f"ERROR: the og:image tag comes after the first {block}: link preview crawlers would miss it")


def build_page(source, site):
    """Write the self-contained build of a page of src/ to the same relative path under output/."""
    html = read_source(source)
    # Read with or without a site, so that a page missing one of them fails on pull requests too.
    title = page_title(html, source)
    description = page_text(html, source, DESCRIPTION_TAG, '<meta name="description" content="...">')
    languages = None
    if source == HOME_PAGE:
        audience = None
        markdown = None
        html = drop_hidden_cards(html)
        check_no_hidden_cards(html)
    else:
        theme = source.parent.name
        audience = page_text(html, source, AUDIENCE_TAG, '<meta name="audience" content="...">')
        markdown = markdown_version(theme)
        languages = page_languages(theme, site, title, description, audience)
    html = insert_after_description(html, head_tags(source, site, title, description, audience))
    if markdown is not None:
        html = add_title_suffix(html, title)
    html = inline_assets(html)
    # After the assets: a subtitle that mentions an assets/ path must stay text.
    if markdown is not None:
        html = add_transcript(html, source, markdown, languages)
        check_transcript(html)
    html = inline_stylesheets(html, source.parent)
    html = inline_scripts(html, source.parent)
    check_self_contained(html)
    if site:
        check_social_tags_first(html)

    out = built_page(source)
    out.parent.mkdir(parents=True, exist_ok=True)
    copy_social_image(source, out)
    if markdown is not None:
        shutil.copyfile(markdown, built_page(markdown))
        for lang in languages:
            translated = theme_markdown(source.parent.name, lang)
            shutil.copyfile(translated, built_page(translated))
    out.write_text(html, encoding="utf-8")
    print(f"{out} ({out.stat().st_size / 1024:.0f} KB)")


def main():
    site = site_url()
    if not site:
        print("Skipped the social tags, canonical links, sitemap.xml and robots.txt: SITE_URL is unset")
    # The files of the site root come first, and page_sources() lists the home page last, on purpose: the Makefile
    # uses output/index.html as the target of the whole build, so it must be written only once every other file is,
    # and never be older than any of them.
    OUTPUT.mkdir(exist_ok=True)
    copy_site_icons()
    write_crawler_files(site)
    for source in page_sources():
        build_page(source, site)


if __name__ == "__main__":
    main()
