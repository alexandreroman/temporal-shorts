"""The voice-over helpers of the render and the exports: read a page's voice-over, check its clips, mix its audio track.

A theme opts in by calling voiceOver({...}) in its src/themes/<theme>/shared.js (see src/engine.js); `make voice`
(scripts/voice.py) generates its clips in src/themes/<theme>/voice/, named after clip_name(), and the manifest
voice/clips.js, whose durations drive the subtitle timings, and its optional music bed, named after music_name(), or
after ending_music_name() for a music bed with an ending (voiceOver() music `ending`).
Another language of the theme with a voice (voiceOver() `languages`) has its own clips, manifest and music bed in
voice/<lang>/ (voice_dir()): the page language, read by voice_data(), picks the folder, so the callers pass no
language.
This module holds only what the MP4, SRT and Markdown outputs depend on, apart from the ElevenLabs client: editing
the client rebuilds none of them (see the Makefile).
"""
import functools
import hashlib
import json
import math
import re
import subprocess
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from common import ROOT, SOURCE_LANG, THEMES_DIR

# eleven_multilingual_v2 infers the language from the text and accepts no language_code: none is sent, nor hashed.
MODELS_WITHOUT_LANGUAGE_CODE = {"eleven_multilingual_v2"}
# The output formats the render can mix, by their prefix (mp3_44100_128, wav_44100...), which is also the extension
AUDIO_FORMATS = {"mp3", "wav"}
# A clip file name: the first HASH_LENGTH hex characters of its hash, then its extension
HASH_LENGTH = 16
# A manifest duration more than this far from the clip's own, in seconds, is stale: ffprobe rounds to the millisecond
DURATION_TOLERANCE = 0.002
# The silence trim of a clip (voiceOver() `trim`). Under -50 dB counts as silence: low enough to spare the soft
# consonants at the ends of a sentence. A sound shorter than 0.02 s counts as silence too: some clips end on a click
# in their last milliseconds, which would otherwise keep their whole trailing silence. silenceremove keeps up to
# 0.07 s of silence, which comes out as about 0.03 to 0.05 s at each end of the clips tested: no word starts or stops
# abruptly.
TRIM_THRESHOLD = "-50dB"
TRIM_MIN_SOUND = 0.02
TRIM_KEEP = 0.07
# The music bed's ducking, in seconds: it starts going down MUSIC_DUCK_DOWN before a voiced span and is fully down
# when the voice starts, then comes back up over MUSIC_DUCK_UP after the span. Clips closer than MUSIC_SPAN_GAP
# make one span, so that the music does not pump between close sentences; the gap must stay longer than both ramps.
MUSIC_DUCK_DOWN = 0.15
MUSIC_DUCK_UP = 0.4
MUSIC_SPAN_GAP = 1.2
# A music bed with an ending is composed at the video's length, which its name records in milliseconds: it fits the
# video while the two lengths differ by at most this many seconds.
MUSIC_ENDING_TOLERANCE = 0.5
# The render lands the final chord of a music bed with an ending at the start of the final section of its composition
# plan, or MUSIC_CHORD_LEAD seconds before the end of the video without a plan, by delaying or trimming the start of
# the music, by MUSIC_MAX_SHIFT seconds at most: a composition whose chord sits further off plays unshifted, with a
# warning. Without a plan, a lead of 2.5 s covers a chord struck anywhere from 3.5 to 1.5 s before the end.
MUSIC_CHORD_LEAD = 2.5
MUSIC_MAX_SHIFT = 1.0
# The final chord's onset: the last window of MUSIC_LEVEL_WINDOW seconds whose RMS level rises MUSIC_ONSET_RISE dB
# above the quietest window of the MUSIC_ONSET_LOOKBACK seconds before it, while no more than MUSIC_ONSET_FLOOR dB
# under the level of the whole track: the ring-out after the chord only decays, and its small ripples stay under the
# floor.
MUSIC_LEVEL_WINDOW = 0.05
MUSIC_ONSET_LOOKBACK = 0.2
MUSIC_ONSET_RISE = 4.0
MUSIC_ONSET_FLOOR = 6.0
# The ducking gain is computed once per audio frame: frames of 256 samples (5 ms) make its ramps smooth, without the
# steps of ffmpeg's default frames of about 20 ms.
DUCK_FRAME_SAMPLES = 256
# ffmpeg's expression parser accepts about 100 terms in one sum: the spans go into chained volume filters of at most
# this many spans each, whose gains multiply.
DUCK_SPANS_PER_FILTER = 40
# How many offending subtitles require_clips() lists before "and N more"
LISTED_PROBLEMS = 5

# EBU R128 loudness of the voice-over track: -16 LUFS integrated, the usual target of web and podcast audio, true
# peaks under -1.5 dBTP
TARGET_LOUDNESS = -16.0
TARGET_TRUE_PEAK = -1.5
# The limiter's ceiling sits this far under the true peak target: the AAC encoding overshoots the peaks a little
CODEC_PEAK_MARGIN = 0.5
SAMPLE_RATE = 48000
# The limiter runs 4x oversampled, so that it catches the true peaks between the samples, as loudnorm does
OVERSAMPLED_RATE = 4 * SAMPLE_RATE
AUDIO_BITRATE = "192k"

# The voice-over of the page: its settings with the language the page plays in, the video length and every subtitle
# in playing order, or null for a page without a voice.
READ_VOICE = """VOICE && JSON.stringify({
  config: {...VOICE, lang: i18nReport().lang},
  total: TOTAL,
  subs: scenes.flatMap(sc => sc.subs.map(s => ({start: s.start, spoken: s.spoken, voice: s.voice}))),
})"""


# ---------- the page's voice-over

def voice_data(page):
    """The voice-over of the theme open in `page`: None when it has none in the page language (voiceOver() not
    called, or no `languages` entry for it), else a dict with its `config` (VOICE in engine.js, plus `lang`, the
    language the page plays in, which picks the folder of the clips), the video length `total` in seconds, and its
    `subs`, every subtitle in playing order: start, spoken ('' for a silent one) and voice ({file, dur} of the clip
    the page used, or None)."""
    raw = page.evaluate(READ_VOICE)
    return None if raw is None else json.loads(raw)


def voice_dir(theme, lang="en"):
    """The folder of a theme's clips, music bed and manifest in a language: voice/ in English, voice/<lang>/ in
    another one. The subfolders of voice/ belong to the other languages, never to English."""
    folder = THEMES_DIR / theme / "voice"
    return folder if lang == SOURCE_LANG else folder / lang


def config_dir(theme, config):
    """The voice folder of the language a voice_data() config speaks."""
    return voice_dir(theme, config["lang"])


def voice_command(theme, config):
    """The command that generates the clips of the config's language: LANGS=<lang> outside English."""
    lang = config["lang"]
    return f"make voice THEME={theme}" + ("" if lang == SOURCE_LANG else f" LANGS={lang}")


def voice_label(theme, config):
    """The theme as the messages name it: with its language outside English, e.g. "security (fr)"."""
    lang = config["lang"]
    return theme if lang == SOURCE_LANG else f"{theme} ({lang})"


def spoken_subs(data):
    """The subtitles that have a voice, in playing order: the silent ones aside."""
    return [sub for sub in data["subs"] if sub["spoken"]]


# ---------- clip identity

def extension(config):
    """The clip file extension for the configured output format; exit on a format the render cannot mix."""
    output_format = config["outputFormat"]
    prefix = output_format.split("_", 1)[0]
    if prefix not in AUDIO_FORMATS:
        sys.exit(f"ERROR: voiceOver() outputFormat '{output_format}' is not supported: use an mp3_* format, such "
                 "as mp3_44100_128 (every plan), or a wav_* format (Pro plan for 44.1 kHz and up)")
    return "." + prefix


def language_code(config):
    """The language_code sent to the API: None when unset, or when the model does not accept one."""
    if config["modelId"] in MODELS_WITHOUT_LANGUAGE_CODE:
        return None
    return config.get("language")


def clip_hash(config, spoken):
    """The identity of a clip: a SHA-256 over exactly the request fields that shape its audio.

    previous_text and next_text are left out on purpose: they are a prosody hint from the neighbouring subtitles, and
    with them in the hash, editing one subtitle would regenerate three clips instead of one.
    """
    fields = {
        "text": spoken,
        "voice_id": config["voiceId"],
        "model_id": config["modelId"],
        "language_code": language_code(config),
        "voice_settings": config.get("settings"),
        "seed": config["seed"],
        "output_format": config["outputFormat"],
    }
    canonical = json.dumps(fields, sort_keys=True, ensure_ascii=False, separators=(",", ":"))
    return hashlib.sha256(canonical.encode("utf-8")).hexdigest()


def clip_name(config, spoken):
    """The file name of a clip in the voice folder of its language."""
    return clip_hash(config, spoken)[:HASH_LENGTH] + extension(config)


def clip_filter(config):
    """The ffmpeg filter chain applied to each clip when it is mixed: the silence trim at both ends, then the tempo.
    '' when trim is off and tempo is 1.

    They are applied at mix time, never to the committed clip, so tuning them costs no API call; for the same
    reason they are not part of clip_hash().
    """
    filters = []
    if config["trim"]:
        # silenceremove trims the start only: the clip is reversed to trim its end the same way, then put back
        trim_start = (f"silenceremove=start_periods=1:start_threshold={TRIM_THRESHOLD}"
                      f":start_duration={TRIM_MIN_SOUND}:start_silence={TRIM_KEEP}")
        filters += [trim_start, "areverse", trim_start, "areverse"]
    if config["tempo"] != 1:
        filters.append(f"atempo={config['tempo']}")
    return ",".join(filters)


def probe_duration(path):
    """The duration of an audio file in seconds, from ffprobe."""
    result = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                             "-of", "default=noprint_wrappers=1:nokey=1", str(path)],
                            capture_output=True, text=True)
    if result.returncode != 0:
        sys.exit(f"ERROR: ffprobe cannot read {path}:\n{result.stderr.strip()}")
    return float(result.stdout.strip())


# Cached: a clip spoken by several subtitles is measured once per run
@functools.cache
def clip_duration(path, filters):
    """The duration of a clip as it plays in the mix, through the filter chain of clip_filter(), in seconds, rounded
    to the millisecond: the duration that times its subtitle."""
    if not filters:
        return round(probe_duration(path), 3)
    with tempfile.TemporaryDirectory() as tmp:
        processed = Path(tmp) / "clip.wav"
        run_ffmpeg(["-i", str(path), "-af", filters, "-c:a", "pcm_f32le", str(processed)])
        return round(probe_duration(processed), 3)


def clip_problem(theme, config, sub):
    """Why a spoken subtitle has no up-to-date clip, or None when it has one.

    The file must exist, and the page must have timed the subtitle with that same file and its actual duration: a
    manifest entry that names another file (e.g. the voice settings changed since `make voice`), or another duration
    (a clip replaced by an interrupted --force run or by hand, or a tempo or trim changed since), is stale, and so
    are the subtitle timings.
    """
    name = clip_name(config, sub["spoken"])
    path = config_dir(theme, config) / name
    if not path.is_file():
        return "no clip"
    if sub["voice"] is None or sub["voice"]["file"] != name:
        return "stale clip"
    if abs(sub["voice"]["dur"] - clip_duration(path, clip_filter(config))) > DURATION_TOLERANCE:
        return "stale clip"
    return None


def music_hash(config):
    """The identity of the music bed: a SHA-256 over what shapes the music, its length aside.

    The length is left out so that the track survives text edits: `make voice` regenerates it under the same name
    only when the video outgrows it, and a music bed with an ending records its length in its name instead
    (ending_music_name()). level, duck and the fades apply at mix time, and are left out too. A composition plan
    (music `plan`) takes the place of the prompt.
    """
    music = config["music"]
    if music["plan"] is None:
        fields = {
            "prompt": music["prompt"],
            "model_id": music["modelId"],
            "force_instrumental": True,
            "output_format": config["outputFormat"],
        }
    else:
        fields = {
            "composition_plan": music["plan"],
            "model_id": music["modelId"],
            "output_format": config["outputFormat"],
        }
    canonical = json.dumps(fields, sort_keys=True, ensure_ascii=False, separators=(",", ":"))
    return hashlib.sha256(canonical.encode("utf-8")).hexdigest()


def music_name(config):
    """The file name of the music bed without an ending in the voice folder of its language, or None without
    music."""
    if config["music"] is None:
        return None
    return f"music-{music_hash(config)[:HASH_LENGTH]}{extension(config)}"


def ending_music_name(config, length_ms):
    """The file name of a music bed with an ending, composed `length_ms` milliseconds long: the length it was asked
    for, not the one the API returned, which may differ by a second, so that whether it fits the video never depends
    on the API."""
    return f"music-{music_hash(config)[:HASH_LENGTH]}-{length_ms}ms{extension(config)}"


def ending_music_tracks(theme, config):
    """The music beds with an ending of this config in the voice folder of its language, whatever their length:
    {composed length in ms: path}."""
    folder = config_dir(theme, config)
    if not folder.is_dir():
        return {}
    pattern = re.compile(rf"music-{music_hash(config)[:HASH_LENGTH]}-([0-9]+)ms{re.escape(extension(config))}")
    tracks = {}
    for path in folder.iterdir():
        match = pattern.fullmatch(path.name)
        if match:
            tracks[int(match.group(1))] = path
    return tracks


def fitting_ending_track(tracks, total):
    """The path of the track of `tracks` (ending_music_tracks()) composed closest to the video's length `total`, in
    seconds, if within MUSIC_ENDING_TOLERANCE of it, else None."""
    fitting = [length_ms for length_ms in tracks if abs(length_ms / 1000 - total) <= MUSIC_ENDING_TOLERANCE]
    if not fitting:
        return None
    return tracks[min(fitting, key=lambda length_ms: abs(length_ms / 1000 - total))]


def music_path(theme, data):
    """The path of the music bed of the config's language, which require_music() guarantees."""
    config = data["config"]
    if config["music"]["ending"]:
        return fitting_ending_track(ending_music_tracks(theme, config), data["total"])
    return config_dir(theme, config) / music_name(config)


def require_music(theme, data):
    """Exit unless a theme with a music bed has its track, at least as long as the video, and a voice to lay it
    under. Only the render needs it: the music changes no timing, so the SRT and Markdown exports do not check it."""
    config = data["config"]
    if config["music"] is None:
        return
    label = voice_label(theme, config)
    if not spoken_subs(data):
        sys.exit(f"ERROR: {label}: a music bed plays under the voice, and no subtitle is spoken: remove the "
                 "voiceOver() music, or give a subtitle a voice")
    if config["music"]["ending"]:
        require_ending_music(theme, data)
        return
    path = config_dir(theme, config) / music_name(config)
    if not path.is_file():
        sys.exit(f"ERROR: {label}: no music bed {path.relative_to(ROOT)}\nrun: {voice_command(theme, config)}")
    duration = probe_duration(path)
    if duration + DURATION_TOLERANCE < data["total"]:
        sys.exit(f"ERROR: {label}: the music bed {path.relative_to(ROOT)} lasts {duration:.1f}s, shorter than the "
                 f"video ({data['total']:.1f}s)\nrun: {voice_command(theme, config)}")


def require_ending_music(theme, data):
    """Exit unless a music bed with an ending was composed for the video's length, within MUSIC_ENDING_TOLERANCE:
    its ending must land on the last frame."""
    config = data["config"]
    total = data["total"]
    label = voice_label(theme, config)
    tracks = ending_music_tracks(theme, config)
    if fitting_ending_track(tracks, total) is not None:
        return
    folder = config_dir(theme, config).relative_to(ROOT)
    if not tracks:
        sys.exit(f"ERROR: {label}: no music bed with an ending in {folder}\nrun: {voice_command(theme, config)}")
    lengths = ", ".join(f"{length_ms / 1000:.1f}s" for length_ms in sorted(tracks))
    sys.exit(f"ERROR: {label}: the music bed with an ending in {folder} was composed for a {lengths} video, the video "
             f"lasts {total:.1f}s\nrun: {voice_command(theme, config)}")


def require_clips(theme, data):
    """Exit with the list of offending subtitles unless every spoken subtitle of a voiced theme has its clip: the
    video, SRT and Markdown timings must be the voiced ones."""
    config = data["config"]
    problems = []
    for sub in spoken_subs(data):
        problem = clip_problem(theme, config, sub)
        if problem:
            problems.append(f"  {sub['start']:7.2f}s  {problem}: {sub['spoken']}")
    if not problems:
        return
    listed = problems[:LISTED_PROBLEMS]
    if len(problems) > LISTED_PROBLEMS:
        listed.append(f"  ... and {len(problems) - LISTED_PROBLEMS} more")
    sys.exit(f"ERROR: {voice_label(theme, config)}: {len(problems)} subtitle(s) without an up-to-date voice clip:\n"
             + "\n".join(listed) + f"\nrun: {voice_command(theme, config)}")


# ---------- audio track

def run_ffmpeg(args):
    """Run ffmpeg quietly and return its stderr; exit with it if ffmpeg fails."""
    result = subprocess.run(["ffmpeg", "-y", "-hide_banner", "-nostats", *args], capture_output=True, text=True)
    if result.returncode != 0:
        sys.exit(f"ERROR: ffmpeg failed:\n{result.stderr.strip()}")
    return result.stderr


def mix_filtergraph(starts, length, filters):
    """The filtergraph that passes input i through `filters` (clip_filter()), lays it at starts[i] seconds, and mixes
    them all into one track of `length` seconds: the voice. The music bed joins it afterwards (music_filtergraph()).
    """
    per_clip = f"{filters}," if filters else ""
    # asetpts renumbers the timestamps from the samples: after atempo, silenceremove or areverse, adelay leaves the
    # clip's frames at their old timestamps, amix then plays the clip without its delay, and the WAV loses the lead.
    chains = [f"[{i}:a]{per_clip}aresample={SAMPLE_RATE},adelay={round(start * 1000)}:all=1,asetpts=N/SR/TB[c{i}]"
              for i, start in enumerate(starts)]
    labels = "".join(f"[c{i}]" for i in range(len(starts)))
    # normalize=0: the clips never overlap, each one keeps its level; apad then atrim give the track its length
    mix = f"{labels}amix=inputs={len(starts)}:normalize=0,apad,atrim=end={length:.3f}[mix]"
    return ";".join([*chains, mix])


def measure_loudness(path):
    """The integrated loudness of a track in LUFS, from a loudnorm measurement pass (its last JSON block)."""
    stderr = run_ffmpeg(["-i", str(path), "-af", f"loudnorm=I={TARGET_LOUDNESS}:TP={TARGET_TRUE_PEAK}"
                         ":print_format=json", "-f", "null", "-"])
    blocks = re.findall(r"\{[^{}]*\}", stderr)
    if not blocks:
        sys.exit(f"ERROR: no loudnorm measurement in the ffmpeg output:\n{stderr.strip()}")
    return float(json.loads(blocks[-1])["input_i"])


def voice_spans(data):
    """The [start, end] windows in seconds where the voice speaks, in playing order, the clips closer than
    MUSIC_SPAN_GAP merged into one span."""
    spans = []
    for sub in spoken_subs(data):
        start, end = sub["start"], sub["start"] + sub["voice"]["dur"]
        if spans and start - spans[-1][1] < MUSIC_SPAN_GAP:
            spans[-1][1] = end
        else:
            spans.append([start, end])
    return spans


def duck_expression(spans, duck):
    """The ffmpeg expression of the music's ducking gain at time t over these spans, as a linear factor: 0 dB away
    from the voice, -duck dB inside each span, with linear ramps in dB around it. The spans are far enough apart for
    their ramps never to overlap, so each one adds its own term."""
    terms = []
    for start, end in spans:
        down = f"clip((t-{start - MUSIC_DUCK_DOWN:.3f})/{MUSIC_DUCK_DOWN},0,1)"
        up = f"clip(({end + MUSIC_DUCK_UP:.3f}-t)/{MUSIC_DUCK_UP},0,1)"
        terms.append(f"{down}*{up}")
    # t is NaN when the filter first evaluates the expression, before any frame: a gain of 1 then, not a warning
    return f"if(isnan(t),1,pow(10,-{duck}*({'+'.join(terms)})/20))"


def duck_filters(spans, duck):
    """The volume filters that duck the music under the spans, one per DUCK_SPANS_PER_FILTER spans: as the ramps of
    two spans never overlap, the product of their gains is the ducking of all the spans."""
    filters = []
    for i in range(0, len(spans), DUCK_SPANS_PER_FILTER):
        chunk = spans[i:i + DUCK_SPANS_PER_FILTER]
        filters.append(f"volume='{duck_expression(chunk, duck)}':eval=frame")
    return filters


def music_levels(path, workdir):
    """The RMS level of a music track over consecutive windows of MUSIC_LEVEL_WINDOW seconds: [(start, dB)], -inf
    for a silent window."""
    levels_file = Path(workdir) / "music-levels.txt"
    window = round(MUSIC_LEVEL_WINDOW * SAMPLE_RATE)
    measure = (f"aresample={SAMPLE_RATE},asetnsamples=n={window},astats=metadata=1:reset=1,"
               f"ametadata=print:key=lavfi.astats.Overall.RMS_level:file={levels_file}")
    run_ffmpeg(["-i", str(path), "-af", measure, "-f", "null", "-"])
    # ametadata prints two lines per window: "frame:N pts:P pts_time:T", then "lavfi.astats.Overall.RMS_level=L"
    levels = []
    time = None
    for line in levels_file.read_text(encoding="utf-8").splitlines():
        if line.startswith("frame:"):
            time = float(line.rsplit("pts_time:", 1)[1])
        elif "RMS_level=" in line:
            levels.append((time, float(line.split("=", 1)[1])))
    return levels


def final_chord_onset(levels):
    """The start in seconds of the last loud onset of a music track, its final chord, from music_levels(); None if
    the track has none."""
    energies = [10 ** (level / 10) for _, level in levels]
    track_level = 10 * math.log10(sum(energies) / len(energies))
    floor = track_level - MUSIC_ONSET_FLOOR
    lookback = round(MUSIC_ONSET_LOOKBACK / MUSIC_LEVEL_WINDOW)
    onset = None
    for i in range(lookback, len(levels)):
        start, level = levels[i]
        quietest = min(previous for _, previous in levels[i - lookback:i])
        if level >= floor and level - quietest >= MUSIC_ONSET_RISE:
            onset = start
    return onset


def ending_offset(theme, config, track, total, workdir):
    """The seconds to delay (or, negative, to trim) the start of a music bed with an ending, so that its final chord
    lands `lead` seconds before the end of the video: the length of the plan's final section, else MUSIC_CHORD_LEAD.
    0, with a warning, when that takes more than MUSIC_MAX_SHIFT seconds: the track, composed at the video's length,
    then ends with it as composed."""
    music = config["music"]
    label = voice_label(theme, config)
    relative = track.relative_to(ROOT)
    lead = music["plan"]["endingDuration"] if music["plan"] is not None else MUSIC_CHORD_LEAD
    onset = final_chord_onset(music_levels(track, workdir))
    if onset is None:
        print(f"WARNING: {label}: no final chord found in {relative}: the music plays unshifted", flush=True)
        return 0.0
    offset = round(total - lead - onset, 3)
    if abs(offset) > MUSIC_MAX_SHIFT:
        print(f"WARNING: {label}: the final chord of {relative} starts at {onset:.2f}s, {offset:+.2f}s from "
              f"{lead:g}s before the end of the video, more than the {MUSIC_MAX_SHIFT:g}s the render "
              f"shifts the music: it plays unshifted, compose it again ({voice_command(theme, config)} "
              "VOICE_ARGS=--force-music)", flush=True)
        return 0.0
    print(f"  music {relative}: {probe_duration(track):.3f}s, final chord at {onset:.2f}s, shifted {offset:+.3f}s: "
          f"the chord lands at {onset + offset:.2f}s of the {total:.2f}s video", flush=True)
    return offset


def music_filtergraph(music, gain, spans, total, length, offset=0.0):
    """The filtergraph that mixes the music bed (input 1) under the voice (input 0) into one track of `length`
    seconds: the music starting `offset` seconds into the video (delayed by it, or its start trimmed when negative),
    at `gain` dB, ducked under the voiced spans, faded in from its start in the video, faded out to end at `total`."""
    chain = [
        # timestamps from the samples, so that t, the fades and the trims count from the start of the track
        f"aresample={SAMPLE_RATE}", "aformat=channel_layouts=stereo", "asetpts=N/SR/TB",
    ]
    # The shifted music gets its timestamps from the samples again, so that t counts from the start of the video
    if offset > 0:
        chain += [f"adelay={round(offset * 1000)}:all=1", "asetpts=N/SR/TB"]
    elif offset < 0:
        chain += [f"atrim=start={-offset:.3f}", "asetpts=N/SR/TB"]
    chain.append(f"volume={gain:.2f}dB")
    if music["duck"]:
        chain += [f"asetnsamples=n={DUCK_FRAME_SAMPLES}", *duck_filters(spans, music["duck"])]
    if music["fadeIn"]:
        chain.append(f"afade=t=in:st={max(0.0, offset):g}:d={music['fadeIn']}")
    if music["fadeOut"]:
        chain.append(f"afade=t=out:st={max(0.0, total - music['fadeOut']):.3f}:d={music['fadeOut']}")
    # The music stops with the video, faded, or ringing out with an ending; then silence pads it to the length
    chain.append(f"atrim=end={total:.3f},apad,atrim=end={length:.3f}")
    # normalize=0: the voice keeps its level; duration=first: the voice track already has the track length
    return f"[1:a]{','.join(chain)}[music];[0:a][music]amix=inputs=2:normalize=0:duration=first[mix]"


def build_audio_track(theme, data, out_path, start, end, workdir):
    """Write the audio track of a voiced theme to out_path (.m4a, AAC) and return it: each clip at its subtitle
    start, the optional music bed under them, at -16 LUFS, trimmed to the [start, end] window of the frames rendered.

    Returns None, writing nothing, when the theme has no spoken subtitle: its video stays silent. Call require_clips()
    and require_music() first: they guarantee every file.
    """
    config = data["config"]
    total = data["total"]
    subs = spoken_subs(data)
    if not subs:
        return None
    folder = config_dir(theme, config)
    workdir = Path(workdir)
    # The frame-rounded end of the video may pass TOTAL by up to half a frame: the track covers it too.
    length = max(total, end)
    # Float WAVs, already in stereo, between the passes: no clipping, no loss, and the peaks measured are those of
    # the final channels (the upmix of a mono clip lowers its peaks by 3 dB, not its loudness).
    wav = ["-c:a", "pcm_f32le", "-ar", str(SAMPLE_RATE), "-ac", "2"]
    inputs = []
    for sub in subs:
        inputs += ["-i", str(folder / sub["voice"]["file"])]
    mix = workdir / "voice-mix.wav"
    graph = mix_filtergraph([sub["start"] for sub in subs], length, clip_filter(config))
    run_ffmpeg([*inputs, "-filter_complex", graph, "-map", "[mix]", *wav, str(mix)])
    if config["music"] is not None:
        voice_mix = mix
        track = music_path(theme, data)
        # The music sits `level` dB from the voice's loudness
        gain = measure_loudness(voice_mix) + config["music"]["level"] - measure_loudness(track)
        offset = 0.0
        if config["music"]["ending"]:
            offset = ending_offset(theme, config, track, total, workdir)
        graph = music_filtergraph(config["music"], gain, voice_spans(data), total, length, offset)
        mix = workdir / "music-mix.wav"
        run_ffmpeg(["-i", str(voice_mix), "-i", str(track), "-filter_complex", graph, "-map", "[mix]", *wav,
                    str(mix)])
    # One linear gain to the target loudness, then a limiter for the peaks it pushes over the ceiling. A second
    # loudnorm pass would do the same in linear mode, but it falls back to its dynamic mode as soon as the gain
    # pushes a peak over the target, which on sparse speech lands short of the target (-16.8 LUFS on a test track).
    # The whole track is normalized before the trim, so a partial render sounds as loud as the full video.
    gain = TARGET_LOUDNESS - measure_loudness(mix)
    ceiling = 10 ** ((TARGET_TRUE_PEAK - CODEC_PEAK_MARGIN) / 20)
    filters = (f"volume={gain:.2f}dB,aresample={OVERSAMPLED_RATE},alimiter=limit={ceiling:.4f}:level=disabled,"
               f"aresample={SAMPLE_RATE},atrim=start={start:.3f}:end={end:.3f},asetpts=PTS-STARTPTS")
    run_ffmpeg(["-i", str(mix), "-af", filters, "-c:a", "aac", "-b:a", AUDIO_BITRATE, "-ar", str(SAMPLE_RATE),
                "-ac", "2", str(out_path)])
    return out_path
