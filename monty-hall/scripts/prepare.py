"""Prepare the selected BGM excerpt and subtitles from the approved timeline."""
from argparse import ArgumentParser
from array import array
from hashlib import sha256
from json import loads
from math import cos, pi
from pathlib import Path
import os
import subprocess
import sys
from tempfile import TemporaryDirectory
import wave

PROJECT = Path(__file__).resolve().parents[1]
ROOT = PROJECT.parent
preset = loads((ROOT / "music/default.json").read_text())
films = loads((PROJECT / "src/films.json").read_text())
parser = ArgumentParser()
parser.add_argument("--film", choices=films, default="monty-hall")
film_id = parser.parse_args().film
film = films[film_id]
timeline = loads((PROJECT / film["timeline"]).read_text())
fps, frames = timeline["fps"], timeline["totalFrames"]
music = timeline["music"]
sample_rate = 48_000
sample_count = frames * sample_rate // fps
duration = frames / fps

for track in ("shots", "captions"):
    last = 0
    for item in timeline[track]:
        assert item["from"] == last < item["to"] <= frames, (track, item)
        last = item["to"]
    assert last == frames, track

beat_frames = {beat["frame"] for beat in music["beats"]}
cut_frames = {shot["from"] for shot in timeline["shots"][1:]}
cue_frames = {cue["frame"] for cue in music["cues"]}
assert cut_frames | cue_frames <= beat_frames
for beat in music["beats"]:
    assert 0 <= beat["frame"] < frames
    assert abs(beat["frame"] / fps - (beat["sourceSeconds"] - music["startSeconds"])) <= 0.5 / fps + 1e-6

accents = [cue for cue in music["cues"] if "accent" in cue]
last_accent_end = 0
for cue in accents:
    hit, accent = cue["frame"], cue["accent"]
    lead, move, hold = (accent[key] for key in ("leadFrames", "riseFrames", "holdFrames"))
    assert all(type(value) is int for value in (lead, move, hold)), cue
    assert lead >= 0 and move > 0 and hold > 0, cue
    assert accent.get("camera") in {None, "push", "pull"}, cue
    if "prepareFrame" in accent:
        prepare = accent["prepareFrame"]
        assert last_accent_end <= prepare < hit - lead, cue
        assert {prepare, hit + move, hit + move + hold} <= beat_frames, cue
    chapter = next(item for item in timeline["shots"] if item["from"] <= hit < item["to"])
    event = next(item for item in timeline["captions"] if item["from"] == hit)
    assert any(item.get("age") == accent["referenceAge"] and item["from"] < hit for item in timeline["captions"]), cue
    assert last_accent_end <= hit - lead and chapter["from"] <= hit - lead, cue
    last_accent_end = hit + move + hold
    assert last_accent_end <= min(event["to"], chapter["to"]), cue
    if "duckDb" in accent:
        assert lead >= 2 and -24 <= accent["duckDb"] < 0, cue

source = Path(os.environ.get("VIBE_BGM", str(ROOT / preset["localFile"]))).expanduser()
if not source.is_file():
    raise SystemExit(f'请提供「{preset["artist"]} - {preset["title"]}」的音频文件。默认路径为 {source}')
if sha256(source.read_bytes()).hexdigest() != preset["sha256"]:
    raise SystemExit("音频与本片的节拍记录不匹配。更换音频版本后请重新核对片段起点和节拍。")

score = PROJECT / f"public/score-{film_id}.wav"
score.parent.mkdir(exist_ok=True)
cli = PROJECT / "node_modules/@remotion/cli/remotion-cli.js"
with TemporaryDirectory(dir=score.parent) as directory:
    temp = Path(directory)
    decoded = temp / "decoded.wav"
    subprocess.run([
        "node", str(cli), "ffmpeg", "-nostdin", "-v", "error",
        "-i", str(source), "-ss", str(music["startSeconds"]), "-t", str(duration),
        "-map", "0:a:0", "-ar", str(sample_rate), "-ac", "2",
        "-af", "volume=-3dB", "-c:a", "pcm_s16le", str(decoded),
    ], check=True, cwd=PROJECT)
    with wave.open(str(decoded), "rb") as wav:
        assert (wav.getnchannels(), wav.getsampwidth(), wav.getframerate()) == (2, 2, sample_rate)
        assert wav.getnframes() == sample_count, "音频片段时长不足以覆盖视频"
        pcm = array("h", wav.readframes(sample_count))
    if sys.byteorder != "little":
        pcm.byteswap()
    for cue in accents:
        accent = cue["accent"]
        if "duckDb" not in accent:
            continue
        end = cue["frame"] * sample_rate // fps
        start = (cue["frame"] - accent["leadFrames"]) * sample_rate // fps
        edge = (end - start) // 3
        minimum = 10 ** (accent["duckDb"] / 20)
        for sample in range(start, end):
            position = min(sample - start, end - 1 - sample, edge) / edge
            gain = 1 - (1 - minimum) * (1 - cos(pi * position)) / 2
            for channel in range(2):
                index = 2 * sample + channel
                pcm[index] = round(pcm[index] * gain)
    fade_end_samples = int(sample_rate * 0.65) * 2
    for i in range(fade_end_samples):
        index = len(pcm) - fade_end_samples + i
        pcm[index] = round(pcm[index] * (fade_end_samples - 1 - i) / (fade_end_samples - 1))
    if sys.byteorder != "little":
        pcm.byteswap()
    prepared = temp / "score.wav"
    with wave.open(str(prepared), "wb") as wav:
        wav.setparams((2, 2, sample_rate, 0, "NONE", "not compressed"))
        wav.writeframes(pcm.tobytes())
    prepared.replace(score)


def timestamp(frame):
    seconds, millis = divmod(round(frame * 1000 / fps), 1000)
    minutes, second = divmod(seconds, 60)
    hour, minute = divmod(minutes, 60)
    return f"{hour:02d}:{minute:02d}:{second:02d},{millis:03d}"


renders = PROJECT / film["output"]
renders.mkdir(parents=True, exist_ok=True)
subtitles = "\n\n".join(f'{i}\n{timestamp(c["from"])} --> {timestamp(c["to"])}\n{c["text"]}'
                         for i, c in enumerate(timeline["captions"], 1))
(renders / f"{film_id}.srt").write_text(subtitles + "\n", encoding="utf-8")
print(f'Prepared {duration:.3f}s of {preset["artist"]} - {preset["title"]} from {music["startSeconds"]:.3f}s')
