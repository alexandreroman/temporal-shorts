"""Print the computed timeline: scenes, chapters, subtitle start/end (absolute seconds) and cue indexes.
Use it to pick timestamps for preview.py and to see how a text edit shifted the timing. For a theme with a
voice-over, it marks each subtitle without an up-to-date clip, and counts the clips. In a language other than
English (--lang), the timings follow the translated text, and it counts the missing translations.

  python scripts/timeline.py --theme <theme> [--lang <lang>]
"""
import argparse, json, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from common import SOURCE_LANG, add_lang_argument, add_theme_argument, check_lang, open_page
from voice_track import clip_problem, voice_data
from playwright.sync_api import sync_playwright

ap = argparse.ArgumentParser()
add_theme_argument(ap)
add_lang_argument(ap)
a = ap.parse_args()
check_lang(a.theme, a.lang)
with sync_playwright() as pw:
    # A translation in progress still plays, its missing entries in English: the count below tells how far it is.
    browser, page = open_page(pw, a.theme, a.lang, require_translations=False)
    data = json.loads(page.evaluate("""JSON.stringify({total: TOTAL, scenes: scenes.map(s => ({
        chapter: s.chapter || null, start: s.start, end: s.end,
        subs: s.subs.map(x => [x.start, x.end, x.text.replace(/<[^>]+>/g, '')])}))})"""))
    voice = voice_data(page)
    missing = page.evaluate("i18nReport().missing.length") if a.lang != SOURCE_LANG else 0
    browser.close()

# The mark after each subtitle, in playing order: " (no clip)" or " (stale clip)" for a spoken subtitle of a voiced
# theme without an up-to-date clip, else nothing. Empty for a silent theme.
marks = []
spoken = 0
if voice:
    for sub in voice["subs"]:
        problem = clip_problem(a.theme, voice["config"], sub) if sub["spoken"] else None
        marks.append(f" ({problem})" if problem else "")
        spoken += bool(sub["spoken"])

if a.lang != SOURCE_LANG:
    print(f"language: {a.lang}")
next_mark = iter(marks)
for i, s in enumerate(data["scenes"]):
    print(f"\nScene {i}  chapter={s['chapter']}  {s['start']:.1f}s -> {s['end']:.1f}s")
    for k, (start, end, txt) in enumerate(s["subs"]):
        mark = next(next_mark, "")
        print(f"  c[{k}] {start:6.1f}-{end:6.1f}  (local {start - s['start']:.1f})  {txt}{mark}")
print(f"\nTOTAL {data['total']:.1f}s ({int(data['total'] // 60)}:{int(data['total'] % 60):02d})")
if voice:
    voiced = spoken - sum(1 for mark in marks if mark)
    langs = f" LANGS={a.lang}" if a.lang != SOURCE_LANG else ""
    hint = f", run make voice THEME={a.theme}{langs}" if voiced < spoken else ""
    print(f"voice: {voiced}/{spoken} subtitles voiced{hint}")
if missing:
    print(f"translations: {missing} missing in {a.lang}, run make i18n THEME={a.theme} LANGS={a.lang}")
