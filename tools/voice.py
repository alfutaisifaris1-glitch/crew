#!/usr/bin/env python3
"""Turn a generated voice clip into a voice note for the app: tighten long pauses, trim, level, write a mono MP3 and the bar heights the player draws.
usage: voice.py <in.wav> <out.mp3> <out.json> [max_pause_seconds]"""
import json, subprocess, sys
import numpy as np

src, mp3, meta = sys.argv[1:4]
MAXP = float(sys.argv[4]) if len(sys.argv) > 4 else 0.38
SR = 44100
raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', src, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
x = np.frombuffer(raw, dtype=np.float32).astype(np.float64)

# speech / silence per 10 ms frame, from a smoothed level
H = SR // 100
n = len(x) // H
rms = np.sqrt((x[:n * H].reshape(n, H) ** 2).mean(axis=1))
thr = max(rms.max() * 0.035, 0.004)
loud = rms > thr
# close gaps shorter than 120 ms so consonants are not chopped
seg, i = [], 0
while i < n:
    if loud[i]:
        j = i
        while j < n and loud[j]: j += 1
        seg.append([i, j]); i = j
    else: i += 1
merged = []
for s in seg:
    if merged and s[0] - merged[-1][1] < 12: merged[-1][1] = s[1]
    else: merged.append(s)
merged = [s for s in merged if s[1] - s[0] >= 4]

# rebuild: keep each stretch of speech with 40 ms of air either side, and cap the pause between stretches
PAD, FADE = int(0.04 * SR), int(0.012 * SR)
out = []
for k, (a, b) in enumerate(merged):
    s0, s1 = max(0, a * H - PAD), min(len(x), b * H + PAD)
    piece = x[s0:s1].copy()
    piece[:FADE] *= np.linspace(0, 1, FADE); piece[-FADE:] *= np.linspace(1, 0, FADE)
    if k:
        gap = (a - merged[k - 1][1]) * H / SR
        out.append(np.zeros(int(max(0.0, min(gap, MAXP) - 0.08) * SR)))
    out.append(piece)
y = np.concatenate(out)
tmp = mp3 + '.tmp.wav'
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', tmp], input=y.astype(np.float32).tobytes(), check=True)
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', tmp, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', str(SR), '-ac', '1', '-b:a', '96k', mp3], check=True)
subprocess.run(['rm', '-f', tmp])

# bar heights from the finished file
raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', mp3, '-ac', '1', '-ar', '8000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
z = np.abs(np.frombuffer(raw, dtype=np.float32))
dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', mp3], capture_output=True, text=True).stdout)
B = 48
edges = np.linspace(0, len(z), B + 1).astype(int)
pk = np.array([np.sqrt((z[edges[i]:edges[i + 1]] ** 2).mean()) for i in range(B)])
pk = pk / pk.max()
peaks = [round(float(max(0.08, min(1.0, p ** 0.7))), 2) for p in pk]
json.dump({'duration': round(dur, 2), 'peaks': peaks}, open(meta, 'w'))
print('speech stretches:', len(merged), '| in %.2f s -> out %.2f s' % (len(x) / SR, dur), '| pauses now <= %.2f s' % MAXP)
