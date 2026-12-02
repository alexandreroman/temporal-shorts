"""Generate the voice-over clips of a theme with the ElevenLabs API: `make voice`.

A theme opts in by calling voiceOver({...}) in its src/themes/<theme>/shared.js (see src/engine.js): each subtitle
then gets one clip, spoken from its text, or from its `say`, with the lexicon applied; `say: ''` keeps it silent.
The clips are committed in src/themes/<theme>/voice/, named after a hash of everything that shapes their audio, next
to the generated voice/clips.js, which lists them with their durations: the page loads it, and the durations drive
the subtitle timings. The theme page loads it with <script src="voice/clips.js"></script>, after its shared.js.

Another language of the theme (--lang) has a voice when voiceOver() has a `languages` entry for it, else it is
skipped. Its clips, music bed and manifest live in voice/<lang>/, and its manifest, voice/<lang>/clips.js, which calls
voiceClips({...}, '<lang>'), is loaded by the theme page too: <script src="voice/<lang>/clips.js"></script>. A run
writes and deletes files in the folder of its own language only: never in another language's, and for English never
in a subfolder of voice/.

  python scripts/voice.py --theme <theme>                 # generate the missing clips, rewrite voice/clips.js
  python scripts/voice.py --theme <theme> --lang fr       # the same in French: voice/fr/, voice/fr/clips.js
  python scripts/voice.py --theme <theme> --dry-run       # list what would be generated: no API key, no write
  python scripts/voice.py --theme <theme> --force         # regenerate every clip, and the music bed
  python scripts/voice.py --theme <theme> --force-music   # regenerate the music bed only

A theme with a voiceOver() `music` also gets one instrumental track per language with a voice,
voice/[<lang>/]music-<hash>.<ext>, composed once a little longer than the video, and composed again under the same name
only when the video outgrows it. A music bed with an ending (music `ending: true`),
voice/[<lang>/]music-<hash>-<length>ms.<ext>, is composed at the video's length, and composed again only when the
video's length moves more than MUSIC_ENDING_TOLERANCE away from the length in its name; with a music `plan`, from a
composition plan: a main part, then a final section that holds the ending.

The API key comes from ELEVENLABS_API_KEY, in the environment or in the git-ignored .env at the repository root.
What the render and the exports need (reading the page's voice-over, checking the clips, mixing the audio track)
lives in scripts/voice_track.py, so that editing this API client rebuilds no MP4, SRT or Markdown file.
"""
import argparse
import http.client
import json
import math
import os
import re
import socket
import sys
import tempfile
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from common import (ROOT, SOURCE_LANG, add_lang_argument, add_theme_argument, check_lang, check_translations, open_page,
                    theme_page)
from voice_track import (AUDIO_FORMATS, HASH_LENGTH, MUSIC_ENDING_TOLERANCE, clip_duration, clip_filter, clip_name,
                         clip_problem, config_dir, ending_music_name, ending_music_tracks, fitting_ending_track,
                         language_code, music_name, probe_duration, spoken_subs, voice_data, voice_dir, voice_label)
from playwright.sync_api import sync_playwright

API_URL = "https://api.elevenlabs.io/v1/text-to-speech/{voice_id}?output_format={output_format}"
MUSIC_URL = "https://api.elevenlabs.io/v1/music?output_format={output_format}"
API_KEY_NAME = "ELEVENLABS_API_KEY"
ENV_FILE = ROOT / ".env"
# eleven_v3 has no request stitching: no previous_text / next_text
MODELS_WITHOUT_STITCHING = {"eleven_v3"}
# A clip file: HASH_LENGTH hex characters, then an audio extension; a music bed: the same after "music-", with its
# composed length ("-60000ms") before the extension for a music bed with an ending. Only these files are ever deleted,
# and only in the voice folder of the language run.
CLIP_EXTENSIONS = "|".join(sorted(AUDIO_FORMATS))
GENERATED_FILE = re.compile(rf"([0-9a-f]{{{HASH_LENGTH}}}|music-[0-9a-f]{{{HASH_LENGTH}}}(-[0-9]+ms)?)"
                            rf"\.({CLIP_EXTENSIONS})")
# 429 (rate limit or too many concurrent requests), 5xx and network errors are worth retrying; any other is not.
RETRIES = 3
RETRY_DELAY = 2.0
REQUEST_TIMEOUT = 120
# Composing a few minutes of music takes much longer than speaking a sentence
MUSIC_TIMEOUT = 600
# The music bed is composed MUSIC_EXTRA seconds longer than the video, so that small text edits never outgrow it,
# and composed again once the video comes closer than MUSIC_MARGIN to its end; a music bed with an ending is composed
# at the video's length instead (MUSIC_ENDING_TOLERANCE). The API composes up to 10 min.
MUSIC_EXTRA = 10
MUSIC_MARGIN = 2
MUSIC_MAX_LENGTH = 600
# The API's bounds of a section of a composition plan, in ms: a longer main part is split into equal sections
PLAN_SECTION_MIN_MS = 3000
PLAN_SECTION_MAX_MS = 120000
# A plan has no force_instrumental: the section names say that no one sings, and the styles keep the vocals out
PLAN_MAIN_TEXT = "[Instrumental]"
PLAN_ENDING_TEXT = "[Instrumental Outro]"
# What to do when a music request fails after reaching the server: it may have been billed
MAYBE_BILLED = ("the composition may have been billed: check the history of the ElevenLabs account before running "
                "make voice again")

# {folder} is the voice folder of the manifest's language, relative to the theme: voice/ or voice/<lang>/
MANIFEST_HEADER = """\
// Generated by `make voice` (scripts/voice.py): do not edit. The voice-over clips of this theme, in {folder}, keyed by
// their spoken text, with their durations in seconds, which drive the subtitle timings (see voiceClips() in engine.js).
"""


def manifest_path(theme, lang):
    """The manifest of a language's clips: voice/clips.js in English, voice/<lang>/clips.js in another language."""
    return voice_dir(theme, lang) / "clips.js"


def manifest_src(lang):
    """The URL of a language's manifest, relative to the theme page."""
    return "voice/clips.js" if lang == SOURCE_LANG else f"voice/{lang}/clips.js"


# ---------- ElevenLabs API

def env_file_value(path, name):
    """The value of `name` in a .env file of KEY=VALUE lines (optional quotes, `#` comments), or None."""
    if not path.is_file():
        return None
    for line in path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if line.startswith("export "):
            line = line[len("export "):].lstrip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        if key.strip() != name:
            continue
        value = value.strip()
        if len(value) >= 2 and value[0] == value[-1] and value[0] in "\"'":
            return value[1:-1]
        # An unquoted value ends at a comment
        return value.split(" #", 1)[0].strip()
    return None


def api_key():
    """The ElevenLabs API key, from the environment, else from .env; never printed."""
    key = os.environ.get(API_KEY_NAME) or env_file_value(ENV_FILE, API_KEY_NAME)
    if not key:
        sys.exit(f"ERROR: no ElevenLabs API key: set {API_KEY_NAME} in the environment, or in a .env file at the "
                 f"repository root ({API_KEY_NAME}=...), which git ignores")
    return key


def request_body(config, text, previous_text, next_text):
    """The JSON body of a text-to-speech request, without the fields the model does not accept."""
    body = {"text": text, "model_id": config["modelId"], "seed": config["seed"]}
    if config.get("settings") is not None:
        body["voice_settings"] = config["settings"]
    code = language_code(config)
    if code:
        body["language_code"] = code
    if config["modelId"] not in MODELS_WITHOUT_STITCHING:
        if previous_text:
            body["previous_text"] = previous_text
        if next_text:
            body["next_text"] = next_text
    return body


def api_error_message(error):
    """The error message of an API response: its `detail`, as ElevenLabs spells it, else the raw body."""
    raw = error.read().decode("utf-8", errors="replace")
    try:
        detail = json.loads(raw).get("detail")
    except (ValueError, AttributeError):
        return raw[:500] or error.reason
    if isinstance(detail, dict) and detail.get("message"):
        return detail["message"]
    if isinstance(detail, str):
        return detail
    return json.dumps(detail, ensure_ascii=False)[:500]


def composition_plan(label, plan, length_ms):
    """The composition_plan of a music request, `length_ms` long, from the music `plan` of voiceOver(): the main
    part, in as many equal sections as the API's longest section requires, then the final section of the ending.
    `label` names the theme and its language in the error of a video too short for the ending."""
    ending_ms = round(plan["endingDuration"] * 1000)
    main_ms = length_ms - ending_ms
    if main_ms < PLAN_SECTION_MIN_MS:
        sys.exit(f"ERROR: {label}: the video ({length_ms / 1000:.1f}s) leaves less than "
                 f"{PLAN_SECTION_MIN_MS / 1000:g}s of music before its {ending_ms / 1000:g}s ending: shorten the "
                 "plan's endingDuration")
    count = math.ceil(main_ms / PLAN_SECTION_MAX_MS)
    chunks = []
    for i in range(count):
        # The milliseconds left over by the division go to the first sections, one each
        duration_ms = main_ms // count + (1 if i < main_ms % count else 0)
        chunks.append({"text": PLAN_MAIN_TEXT, "duration_ms": duration_ms, "positive_styles": plan["styles"],
                       "negative_styles": plan["negativeStyles"]})
    chunks.append({"text": PLAN_ENDING_TEXT, "duration_ms": ending_ms, "positive_styles": plan["endingStyles"],
                   "negative_styles": plan["endingNegativeStyles"]})
    return {"chunks": chunks}


def music_body(theme, config, length_ms):
    """The JSON body of a music request: an instrumental composed from the prompt, or from the composition plan of
    the music `plan`. No seed: the API accepts one only with a composition plan, and the prompt path never had one."""
    music = config["music"]
    if music["plan"] is not None:
        plan = composition_plan(voice_label(theme, config), music["plan"], length_ms)
        return {"composition_plan": plan, "model_id": music["modelId"]}
    return {
        "prompt": music["prompt"],
        "music_length_ms": length_ms,
        "model_id": music["modelId"],
        "force_instrumental": True,
    }


def synthesize(key, config, text, previous_text, next_text):
    """The audio bytes of `text`, spoken by the configured voice."""
    url = API_URL.format(voice_id=urllib.parse.quote(config["voiceId"], safe=""),
                         output_format=urllib.parse.quote(config["outputFormat"], safe=""))
    return post_audio(key, url, request_body(config, text, previous_text, next_text), REQUEST_TIMEOUT,
                      retry_after_send=True)


def compose_music(key, theme, config, length_ms):
    """The audio bytes of the music bed of the config's language, `length_ms` milliseconds long."""
    url = MUSIC_URL.format(output_format=urllib.parse.quote(config["outputFormat"], safe=""))
    # A composition costs far more than a sentence: never retried once the request may have reached the server
    return post_audio(key, url, music_body(theme, config, length_ms), MUSIC_TIMEOUT, retry_after_send=False)


def never_sent(error):
    """Whether a network error happened before the request left: the server refused the connection or the name did
    not resolve, so nothing can have been billed."""
    reason = error.reason if isinstance(error, urllib.error.URLError) else error
    return isinstance(reason, (ConnectionRefusedError, socket.gaierror))


def post_audio(key, url, body, timeout, retry_after_send):
    """POST a JSON body to an ElevenLabs endpoint and return the audio bytes of the response; exit on an error that
    is not worth retrying, with the API's message.

    A rate limit (429) and a request that never left are always retried. Server errors (5xx), timeouts and responses
    cut short are retried only with retry_after_send: the server may have done, and billed, the work.
    """
    data = json.dumps(body).encode("utf-8")
    headers = {"xi-api-key": key, "Content-Type": "application/json", "Accept": "audio/*"}
    billed = "" if retry_after_send else f"; {MAYBE_BILLED}"
    for attempt in range(RETRIES + 1):
        request = urllib.request.Request(url, data=data, headers=headers, method="POST")
        try:
            with urllib.request.urlopen(request, timeout=timeout) as response:
                return response.read()
        except urllib.error.HTTPError as error:
            message = api_error_message(error)
            server_error = error.code >= 500
            retryable = error.code == 429 or (server_error and retry_after_send)
            if not retryable or attempt == RETRIES:
                sys.exit(f"ERROR: ElevenLabs API: HTTP {error.code}: {message}{billed if server_error else ''}")
            problem = f"HTTP {error.code}: {message}"
        # OSError covers URLError, timeouts and reset connections; HTTPException a response cut short
        except (OSError, http.client.HTTPException) as error:
            if not (retry_after_send or never_sent(error)):
                sys.exit(f"ERROR: ElevenLabs API: {error!r}{billed}")
            if attempt == RETRIES:
                sys.exit(f"ERROR: ElevenLabs API unreachable: {error}")
            problem = str(error)
        delay = RETRY_DELAY * 2 ** attempt
        print(f"  {problem}; retrying in {delay:g}s", flush=True)
        time.sleep(delay)


def current_umask():
    """The process umask, which can only be read by setting it: it is set back at once."""
    umask = os.umask(0)
    os.umask(umask)
    return umask


def write_atomically(path, data, check=None):
    """Write bytes to path through a temporary file in the same folder: an interrupted run never leaves a partial
    clip under a valid name, which would pass for generated. The file gets the mode of a plain new file (0644 under
    the usual umask), not the 0600 of a temporary file. check(temporary path), if given, runs before the file takes
    its name, and may exit: the temporary file is then removed, and path left as it was."""
    fd, tmp = tempfile.mkstemp(dir=path.parent, prefix=".", suffix=".part")
    try:
        with os.fdopen(fd, "wb") as file:
            file.write(data)
        os.chmod(tmp, 0o666 & ~current_umask())
        if check:
            check(Path(tmp))
        os.replace(tmp, path)
    except BaseException:
        Path(tmp).unlink(missing_ok=True)
        raise


# ---------- make voice

def unique_texts(data):
    """The distinct spoken texts in playing order, each with the spoken texts before and after its first occurrence
    (None at either end): the context of request stitching, across scenes, the silent subtitles aside."""
    texts = [sub["spoken"] for sub in spoken_subs(data)]
    result = {}
    for i, text in enumerate(texts):
        if text not in result:
            previous_text = texts[i - 1] if i > 0 else None
            next_text = texts[i + 1] if i + 1 < len(texts) else None
            result[text] = (previous_text, next_text)
    return result


def manifest(entries, lang):
    """The content of a language's clips.js: one entry per spoken text, in playing order, keys JSON-encoded. In a
    language other than English, voiceClips() gets the language too, so that the page keeps only the clips of the
    language it plays in."""
    header = MANIFEST_HEADER.format(folder=manifest_src(lang).removesuffix("clips.js"))
    # English keeps its one-argument call, so that its existing manifests stay unchanged
    lang_argument = "" if lang == SOURCE_LANG else f", '{lang}'"
    lines = [f"  {json.dumps(text, ensure_ascii=False)}: {{ file: {json.dumps(name)}, dur: {dur} }},"
             for text, name, dur in entries]
    if not lines:
        return header + f"voiceClips({{}}{lang_argument});\n"
    return header + "voiceClips({\n" + "\n".join(lines) + f"\n}}{lang_argument});\n"


def write_if_changed(path, content):
    """Write a text file only when its content changes, so that an unchanged run keeps its timestamp (Make)."""
    if path.is_file() and path.read_text(encoding="utf-8") == content:
        return False
    path.write_text(content, encoding="utf-8")
    return True


def write_manifest(theme, config, texts, names):
    """Rewrite the clips.js of the config's language from the clips present on disk, in playing order, with their
    durations as they play (trim and tempo applied): a change of trim or tempo rewrites it without any API call. True
    if it changed."""
    folder = config_dir(theme, config)
    filters = clip_filter(config)
    entries = [(text, names[text], clip_duration(folder / names[text], filters))
               for text in texts if (folder / names[text]).is_file()]
    path = manifest_path(theme, config["lang"])
    if not write_if_changed(path, manifest(entries, config["lang"])):
        return False
    print(f"  wrote {path.relative_to(ROOT)}")
    return True


def unreferenced_clips(folder, names):
    """The clip and music files directly in `folder` that are not in `names` any more. Its subfolders are left out:
    the subfolders of voice/ hold the other languages."""
    if not folder.is_dir():
        return []
    return sorted(path for path in folder.iterdir()
                  if path.is_file() and GENERATED_FILE.fullmatch(path.name) and path.name not in names)


def check_manifest_tag(theme, lang):
    """Warn when the theme page does not load the manifest of the language."""
    page = theme_page(theme)
    tag = f'<script src="{manifest_src(lang)}"></script>'
    if tag not in page.read_text(encoding="utf-8"):
        print(f"WARNING: {page.relative_to(ROOT)} does not load the {lang} clips: add {tag} after the theme's "
              '<script src="shared.js"></script>')


def generate_clips(theme, data, dry_run, force):
    """Generate the missing clips (all with force), then rewrite the manifest and delete the unused clips and music.
    Returns True when the timings may have changed: a clip generated or the manifest rewritten."""
    config = data["config"]
    label = voice_label(theme, config)
    folder = config_dir(theme, config)
    texts = unique_texts(data)
    names = {text: clip_name(config, text) for text in texts}
    todo = [text for text in texts if force or not (folder / names[text]).is_file()]
    characters = sum(len(text) for text in todo)
    stale = unreferenced_clips(folder, {*names.values(), *music_names(theme, config)})

    if dry_run:
        for text in todo:
            print(f"  would generate {(folder / names[text]).relative_to(ROOT)} ({len(text)} chars): {text}")
        for path in stale:
            print(f"  would delete {path.relative_to(ROOT)}")
        print(f"{label}: {len(todo)} clip(s) to generate, {len(texts) - len(todo)} reused, "
              f"{characters} characters to bill (dry run, nothing written)")
        check_manifest_tag(theme, config["lang"])
        return False

    key = api_key() if todo else None
    folder.mkdir(parents=True, exist_ok=True)
    try:
        for text in todo:
            previous_text, next_text = texts[text]
            audio = synthesize(key, config, text, previous_text, next_text)
            write_atomically(folder / names[text], audio)
            print(f"  generated {(folder / names[text]).relative_to(ROOT)} ({len(text)} chars): {text}", flush=True)
    finally:
        # Even when the generation stops part-way: a clip regenerated by an interrupted --force run may differ in
        # length, and its old duration in the manifest would time its subtitle wrong.
        rewritten = write_manifest(theme, config, texts, names)
    for path in stale:
        path.unlink()
        print(f"  deleted {path.relative_to(ROOT)}")
    print(f"{label}: {len(todo)} clip(s) generated, {len(texts) - len(todo)} reused, {characters} characters billed")
    check_manifest_tag(theme, config["lang"])
    return bool(todo) or rewritten


def music_names(theme, config):
    """The music files of the config's voice folder that the config uses: its music bed, or with an ending every
    track of the config, whatever the length it was composed at: generate_ending_music() deletes those it replaces,
    once the new one is written."""
    music = config["music"]
    if music is None:
        return set()
    if music["ending"]:
        return {path.name for path in ending_music_tracks(theme, config).values()}
    return {music_name(config)}


def music_length(total):
    """The length to compose the music bed at, in whole seconds: MUSIC_EXTRA past the video, within the API limit."""
    return min(MUSIC_MAX_LENGTH, math.ceil(total + MUSIC_EXTRA))


def untimed_subs(theme, data):
    """The spoken subtitles the page did not time with their up-to-date clip: autoDur() timed them instead."""
    return [sub for sub in spoken_subs(data) if clip_problem(theme, data["config"], sub)]


def generate_music(theme, data, dry_run, force):
    """Compose the music bed when it is missing, too short for the video, or forced. `data` must hold the timings of
    the current clips: the video length decides."""
    config = data["config"]
    total = data["total"]
    label = voice_label(theme, config)
    if total > MUSIC_MAX_LENGTH:
        sys.exit(f"ERROR: {label}: the video ({total:.1f}s) is longer than the longest music the API composes "
                 f"({MUSIC_MAX_LENGTH}s): remove the voiceOver() music")
    if config["music"]["ending"]:
        generate_ending_music(theme, data, dry_run, force)
        return
    path = config_dir(theme, config) / music_name(config)
    relative = path.relative_to(ROOT)
    needed = min(total + MUSIC_MARGIN, MUSIC_MAX_LENGTH)
    if path.is_file() and not force:
        current = probe_duration(path)
        if current >= needed:
            print(f"{label}: music bed {relative} reused ({current:.1f}s for a {total:.1f}s video)")
            return
        reason = f"{current:.1f}s, too short for the {total:.1f}s video"
    else:
        reason = "forced" if path.is_file() else "missing"
    seconds = music_length(total)
    untimed = untimed_subs(theme, data)
    if dry_run:
        if untimed:
            basis = f"estimate: {len(untimed)} clip(s) missing, fallback timings"
        else:
            basis = "video length from the current clips"
        print(f"  would compose {relative} ({reason}): {seconds}s")
        print(f"{label}: about {seconds} s of music to bill (dry run, {basis})")
        return
    # The length must come from the clips: a page that does not load the manifest times them with autoDur()
    if untimed:
        sys.exit(f"ERROR: {label}: {len(untimed)} spoken subtitle(s) not timed by their clip, so the video length is "
                 f"unknown: no music composed. Check that the theme page loads {manifest_src(config['lang'])}")

    def check_length(tmp):
        composed = probe_duration(tmp)
        if composed < needed:
            sys.exit(f"ERROR: {label}: the API composed {composed:.1f}s of music instead of {seconds}s, shorter than "
                     f"the {needed:.1f}s needed: nothing written (the composition was billed)")

    audio = compose_music(api_key(), theme, config, seconds * 1000)
    write_atomically(path, audio, check=check_length)
    print(f"  composed {relative} ({reason}): {seconds}s")
    print(f"{label}: about {seconds} s of music billed")


def generate_ending_music(theme, data, dry_run, force):
    """Compose the music bed with an ending at the video's length, when it is missing, composed for a length more than
    MUSIC_ENDING_TOLERANCE away from the video's, or forced; then delete the tracks it replaces, in the voice folder
    of the config's language only. The render lands its final chord shortly before the end of the video
    (voice_track.ending_offset())."""
    config = data["config"]
    total = data["total"]
    label = voice_label(theme, config)
    tracks = ending_music_tracks(theme, config)
    fitting = fitting_ending_track(tracks, total)
    if fitting is not None and not force:
        print(f"{label}: music bed {fitting.relative_to(ROOT)} reused (composed for a {total:.1f}s video, within "
              f"{MUSIC_ENDING_TOLERANCE:g}s)")
        return
    if fitting is not None:
        reason = "forced"
    elif tracks:
        lengths = ", ".join(f"{length_ms / 1000:.1f}s" for length_ms in sorted(tracks))
        reason = f"composed for {lengths}, the video lasts {total:.1f}s"
    else:
        reason = "missing"
    length_ms = round(total * 1000)
    seconds = length_ms / 1000
    path = config_dir(theme, config) / ending_music_name(config, length_ms)
    relative = path.relative_to(ROOT)
    replaced = sorted(track for track in tracks.values() if track != path)
    untimed = untimed_subs(theme, data)
    # The length must come from the clips: a page that does not load the manifest times them with autoDur(). Checked
    # before the plan, so that a missing clip is reported as the cause, not a plan error or a plan for a wrong length.
    if untimed and not dry_run:
        sys.exit(f"ERROR: {label}: {len(untimed)} spoken subtitle(s) not timed by their clip, so the video length is "
                 f"unknown: no music composed. Check that the theme page loads {manifest_src(config['lang'])}")
    # Built before any call, so that a plan the video cannot hold stops the run, dry or not
    body = music_body(theme, config, length_ms)
    if "composition_plan" in body:
        sections = ", ".join(f"{chunk['text']} {chunk['duration_ms'] / 1000:.3f}s"
                             for chunk in body["composition_plan"]["chunks"])
        print(f"  composition plan: {sections}")
    if dry_run:
        if untimed:
            basis = f"estimate: {len(untimed)} clip(s) missing, fallback timings"
        else:
            basis = "video length from the current clips"
        print(f"  would compose {relative} ({reason}): {seconds:.3f}s, with its ending")
        for track in replaced:
            print(f"  would delete {track.relative_to(ROOT)}")
        print(f"{label}: about {seconds:.1f} s of music to bill (dry run, {basis})")
        return

    # A track much shorter than asked would land its ending before the end of the video
    def check_length(tmp):
        composed = probe_duration(tmp)
        if composed < seconds - MUSIC_ENDING_TOLERANCE:
            sys.exit(f"ERROR: {label}: the API composed {composed:.1f}s of music instead of {seconds:.3f}s, more than "
                     f"{MUSIC_ENDING_TOLERANCE:g}s short: nothing written (the composition was billed)")

    audio = compose_music(api_key(), theme, config, length_ms)
    write_atomically(path, audio, check=check_length)
    print(f"  composed {relative} ({reason}): {seconds:.3f}s asked, {probe_duration(path):.3f}s received")
    # Only once the new track is written: a failed composition leaves the old one in place
    for track in replaced:
        track.unlink()
        print(f"  deleted {track.relative_to(ROOT)}")
    print(f"{label}: about {seconds:.1f} s of music billed")


def read_voice(theme, lang):
    """The voice-over of the theme's page in a language (voice_data()), read in headless Chromium. A missing
    translation stops the run in a language with a voice, where its clip would speak the English text; a language
    without a voice is skipped whatever the state of its translation, so that `make voice` passes over it."""
    with sync_playwright() as pw:
        browser, page = open_page(pw, theme, lang, require_translations=False)
        data = voice_data(page)
        if data is not None and lang != SOURCE_LANG:
            check_translations(page, theme, lang, require_translations=True)
        browser.close()
    return data


def main():
    parser = argparse.ArgumentParser(description="Generate the voice-over clips of a theme with ElevenLabs.")
    add_theme_argument(parser)
    add_lang_argument(parser)
    parser.add_argument("--dry-run", action="store_true",
                        help="list the clips to generate and the characters to bill, without calling the API")
    parser.add_argument("--force", action="store_true",
                        help="regenerate every clip and the music bed, even the existing ones")
    parser.add_argument("--force-music", action="store_true", help="regenerate the music bed, even an existing one")
    args = parser.parse_args()
    check_lang(args.theme, args.lang)
    data = read_voice(args.theme, args.lang)
    if data is None:
        if args.lang == SOURCE_LANG:
            print(f"{args.theme}: no voice-over (voiceOver() not called), skipped")
        else:
            print(f"{args.theme}: no voice-over in {args.lang} (no voiceOver() languages.{args.lang} entry), skipped")
        return
    timings_changed = generate_clips(args.theme, data, args.dry_run, args.force)
    if data["config"]["music"] is None:
        return
    # The video length follows the clips just written: the page reloads with the new clips.js. A dry run writes
    # nothing, and keeps the current timings.
    if timings_changed:
        data = read_voice(args.theme, args.lang)
    generate_music(args.theme, data, args.dry_run, args.force or args.force_music)


if __name__ == "__main__":
    main()
