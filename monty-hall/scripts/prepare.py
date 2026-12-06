"""Build the original score and SRT from the approved frame timeline."""
from array import array
from json import loads
from math import exp, sin, tau
from pathlib import Path
import sys
import wave

PROJECT = Path(__file__).resolve().parents[1]
timeline = loads((PROJECT / "src/timeline.json").read_text())
fps, frames = timeline["fps"], timeline["totalFrames"]
sample_rate = 48_000
assert sample_rate % fps == 0
samples_per_frame = sample_rate // fps
sample_count = frames * samples_per_frame

for track in ("shots", "captions"):
    last = 0
    for item in timeline[track]:
        assert item["from"] == last < item["to"] <= frames, (track, item)
        last = item["to"]
    assert last == frames, track

beat_frames = fps * 60 // timeline["music"]["bpm"]
assert beat_frames * timeline["music"]["bpm"] == fps * 60
for cue in timeline["music"]["cues"]:
    assert 0 <= cue["frame"] < frames and cue["frame"] % beat_frames == 0

mix = [0.0] * sample_count

def tone(frame, midi, gain, duration, decay):
    start = frame * samples_per_frame
    frequency = 440 * (2 ** ((midi - 69) / 12))
    for offset in range(min(round(duration * sample_rate), sample_count - start)):
        t = offset / sample_rate
        phase = tau * frequency * t
        envelope = min(1.0, t / 0.012, (duration - t) / 0.045) * exp(-t / decay)
        mix[start + offset] += gain * envelope * (sin(phase) + 0.18 * sin(2 * phase))

chords = [(45, 57, 60, 64), (41, 57, 60, 65), (48, 55, 60, 64), (43, 55, 59, 62)]
for beat, frame in enumerate(range(0, frames, beat_frames)):
    root, *notes = chords[(beat // 4) % len(chords)]
    tone(frame, notes[beat % len(notes)], 0.105, 0.58, 0.20)
    if beat % 2 == 0:
        tone(frame, root, 0.12, 1.1, 0.42)

motifs = {"open": (81,), "lose": (52, 55), "win": (72, 76), "answer": (72, 76, 79, 84)}
for cue in timeline["music"]["cues"]:
    for midi in motifs[cue["kind"]]:
        tone(cue["frame"], midi, 0.09, 0.9, 0.29)

peak = max(abs(value) for value in mix)
assert 0.1 < peak < 0.9, peak
pcm = array("h", (round(32767 * value * min(1, (sample_count - i) / (sample_rate * .7)))
                  for i, value in enumerate(mix)))
if sys.byteorder != "little":
    pcm.byteswap()
score = PROJECT / "public/score.wav"
score.parent.mkdir(exist_ok=True)
with wave.open(str(score), "wb") as output:
    output.setparams((1, 2, sample_rate, 0, "NONE", "not compressed"))
    output.writeframes(pcm.tobytes())

def timestamp(frame):
    seconds, millis = divmod(round(frame * 1000 / fps), 1000)
    minutes, second = divmod(seconds, 60)
    hour, minute = divmod(minutes, 60)
    return f"{hour:02d}:{minute:02d}:{second:02d},{millis:03d}"

renders = PROJECT / "renders"
renders.mkdir(exist_ok=True)
subtitles = "\n\n".join(f'{i}\n{timestamp(c["from"])} --> {timestamp(c["to"])}\n{c["text"]}'
                         for i, c in enumerate(timeline["captions"], 1))
(renders / "monty-hall.srt").write_text(subtitles + "\n", encoding="utf-8")
print(f"Prepared {sample_count / sample_rate:.3f}s original score and {len(timeline['captions'])} subtitles")
