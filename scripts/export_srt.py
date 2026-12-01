"""Write output/<theme>.srt from the subtitle timings of the theme's scenes (src/themes/<theme>/scenes/), or
output/<theme>.<lang>.srt in another language of the theme (--lang), which must have all its translations.

  python scripts/export_srt.py --theme <theme> [--lang <lang>]
"""
import argparse, json, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from common import OUTPUT, add_lang_argument, add_theme_argument, check_lang, lang_suffix, open_page, subtitle_text
from voice_track import require_clips, voice_data
from playwright.sync_api import sync_playwright

def ts(t):
    ms = int(round(t * 1000))
    return f"{ms // 3600000:02}:{ms // 60000 % 60:02}:{ms // 1000 % 60:02},{ms % 1000:03}"

ap = argparse.ArgumentParser()
add_theme_argument(ap)
add_lang_argument(ap)
args = ap.parse_args()
check_lang(args.theme, args.lang)
with sync_playwright() as pw:
    browser, page = open_page(pw, args.theme, args.lang)
    subs = json.loads(page.evaluate("JSON.stringify(scenes.flatMap(s => s.subs.map(x => [x.start, x.end, x.text])))"))
    voice = voice_data(page)
    browser.close()
# A voiced theme's subtitles follow its clips: without them, the timings would not match the video.
if voice:
    require_clips(args.theme, voice)
OUTPUT.mkdir(exist_ok=True)
out = OUTPUT / f"{args.theme}{lang_suffix(args.lang)}.srt"
cues = [f"{i}\n{ts(a)} --> {ts(b)}\n{subtitle_text(t)}\n\n" for i, (a, b, t) in enumerate(subs, 1)]
out.write_text("".join(cues), encoding="utf-8")
print(out)
