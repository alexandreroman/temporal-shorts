"""The voice-over helpers of the render and the exports: read a page's voice-over, check its clips, mix its audio track.

A theme opts in by calling voiceOver({...}) in its src/themes/<theme>/shared.js (see src/engine.js); `make voice`
(scripts/voice.py) generates its clips in src/themes/<theme>/voice/, named after clip_name(), and the manifest
voice/clips.js, whose durations drive the subtitle timings. This module holds only what the MP4, SRT and Markdown
outputs depend on, apart from the ElevenLabs client: editing the client rebuilds none of them (see the Makefile).
"""
import functools
import hashlib
import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from common import ROOT, THEMES_DIR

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

# The voice-over of the page: its settings and every subtitle in playing order, or null for a silent theme.
READ_VOICE = """VOICE && JSON.stringify({
  config: VOICE,
  subs: scenes.flatMap(sc => sc.subs.map(s => ({start: s.start, spoken: s.spoken, voice: s.voice}))),
})"""


# ---------- the page's voice-over

def voice_data(page):
    """The voice-over of the theme open in `page`: None when it has none (voiceOver() not called), else a dict with
    its `config` (VOICE in engine.js) and its `subs`, every subtitle in playing order: start, spoken ('' for a silent
    one) and voice ({file, dur} of the clip the page used, or None)."""
    raw = page.evaluate(READ_VOICE)
    return None if raw is None else json.loads(raw)


def voice_dir(theme):
    """The folder of a theme's clips and their manifest."""
    return THEMES_DIR / theme / "voice"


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
    """The file name of a clip in the theme's voice folder."""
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
    path = voice_dir(theme) / name
    if not path.is_file():
        return "no clip"
    if sub["voice"] is None or sub["voice"]["file"] != name:
        return "stale clip"
    if abs(sub["voice"]["dur"] - clip_duration(path, clip_filter(config))) > DURATION_TOLERANCE:
        return "stale clip"
    return None


def require_clips(theme, data):
    """Exit with the list of offending subtitles unless every spoken subtitle of a voiced theme has its clip: the
    video, SRT and Markdown timings must be the voiced ones."""
    problems = []
    for sub in spoken_subs(data):
        problem = clip_problem(theme, data["config"], sub)
        if problem:
            problems.append(f"  {sub['start']:7.2f}s  {problem}: {sub['spoken']}")
    if not problems:
        return
    listed = problems[:LISTED_PROBLEMS]
    if len(problems) > LISTED_PROBLEMS:
        listed.append(f"  ... and {len(problems) - LISTED_PROBLEMS} more")
    sys.exit(f"ERROR: {theme}: {len(problems)} subtitle(s) without an up-to-date voice clip:\n" + "\n".join(listed)
             + f"\nrun: make voice THEME={theme}")


# ---------- audio track

def run_ffmpeg(args):
    """Run ffmpeg quietly and return its stderr; exit with it if ffmpeg fails."""
    result = subprocess.run(["ffmpeg", "-y", "-hide_banner", "-nostats", *args], capture_output=True, text=True)
    if result.returncode != 0:
        sys.exit(f"ERROR: ffmpeg failed:\n{result.stderr.strip()}")
    return result.stderr


def mix_filtergraph(starts, length, filters):
    """The filtergraph that passes input i through `filters` (clip_filter()), lays it at starts[i] seconds, and mixes
    them all into one track of `length` seconds.

    Hook for an optional music bed: one more input, ducked under the voice with sidechaincompress, mixed in here,
    before the loudness normalization.
    """
    per_clip = f"{filters}," if filters else ""
    # asetpts renumbers the timestamps from the samples: after atempo, silenceremove or areverse, adelay leaves the
    # clip's frames at their old timestamps, amix then plays the clip without its delay, and the WAV loses the lead.
    chains = [f"[{i}:a]{per_clip}aresample={SAMPLE_RATE},adelay={round(start * 1000)}:all=1,asetpts=N/SR/TB[c{i}]"
              for i, start in enumerate(starts)]
    labels = "".join(f"[c{i}]" for i in range(len(starts)))
    # normalize=0: the clips never overlap, each one keeps its level; apad then atrim give the track its length
    mix = (f"{labels}amix=inputs={len(starts)}:normalize=0:dropout_transition=0,"
           f"apad,atrim=end={length:.3f}[mix]")
    return ";".join([*chains, mix])


def measure_loudness(path):
    """The integrated loudness of a track in LUFS, from a loudnorm measurement pass (its last JSON block)."""
    stderr = run_ffmpeg(["-i", str(path), "-af", f"loudnorm=I={TARGET_LOUDNESS}:TP={TARGET_TRUE_PEAK}"
                         ":print_format=json", "-f", "null", "-"])
    blocks = re.findall(r"\{[^{}]*\}", stderr)
    if not blocks:
        sys.exit(f"ERROR: no loudnorm measurement in the ffmpeg output:\n{stderr.strip()}")
    return float(json.loads(blocks[-1])["input_i"])


def build_audio_track(theme, data, total, out_path, start, end, workdir):
    """Write the voice-over track of a voiced theme to out_path (.m4a, AAC) and return it: each clip at its subtitle
    start, at -16 LUFS, trimmed to the [start, end] window of the frames rendered.

    Returns None, writing nothing, when the theme has no spoken subtitle: its video stays silent. Call require_clips()
    first: it guarantees every clip file.
    """
    subs = spoken_subs(data)
    if not subs:
        return None
    folder = voice_dir(theme)
    inputs = []
    for sub in subs:
        inputs += ["-i", str(folder / sub["voice"]["file"])]
    mix = Path(workdir) / "voice-mix.wav"
    # The frame-rounded end of the video may pass TOTAL by up to half a frame: the track covers it too.
    length = max(total, end)
    # A float WAV, already in stereo, between the passes: no clipping, no loss, and the peaks measured are those of
    # the final channels (the upmix of a mono clip lowers its peaks by 3 dB, not its loudness).
    graph = mix_filtergraph([sub["start"] for sub in subs], length, clip_filter(data["config"]))
    run_ffmpeg([*inputs, "-filter_complex", graph,
                "-map", "[mix]", "-c:a", "pcm_f32le", "-ar", str(SAMPLE_RATE), "-ac", "2", str(mix)])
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
