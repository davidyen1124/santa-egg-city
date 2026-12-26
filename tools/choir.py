# Tunes sung ElevenLabs takes of 「噎——」 to the notes of Silent Night → public/audio/s/sing_<note>_1…3 (one snowman) and choir_<note> (all of them).
#   uv run --with numpy --with pyworld --with 'setuptools<81' python tools/choir.py
import json, subprocess, numpy as np, pyworld as pw
SR = 48000; SRC = '.local/sing/src/'; OUT = 'public/audio/s/'
HZ = {n: 440 * 2 ** ((m - 69) / 12) for n, m in dict(e4=64, f4=65, g4=67, a4=69, b4=71, c5=72, d5=74, e5=76, f5=77).items()}
VOICES = [('sa0-Tiffy-22', 1), ('sb0-YaoYuan-11', .5), ('sc0-Evan-22', .5), ('sd0-Chihiro-11', 1)]
def load(f): return np.frombuffer(subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', f'{SRC}{f}.mp3', '-ac', '1', '-ar', str(SR), '-f', 'f64le', '-'], capture_output=True, check=True).stdout, np.float64).copy()
A = []
for f, octave in VOICES:
    x = load(f); f0, t = pw.harvest(x, SR, f0_floor=70, f0_ceil=900, frame_period=5); a = int(np.argmax(f0 > 0)); f0, t = f0[a:], t[a:]; sp = pw.cheaptrick(x, f0, t, SR); ap = pw.d4c(x, f0, t, SR); m = np.median(f0[f0 > 0]); A.append((f0, sp, ap, m, octave))
def note(v, hz, sec, scoop=1.4, vib=.22, late=0., fade=.24):
    f0, sp, ap, m, o = A[v]; n = min(int(sec * 200), len(f0)); T = np.arange(n) / 200; F = f0[:n].copy(); on = F > 0
    drift = np.where(on, 12 * np.log2(np.maximum(F, 1) / m), 0) * .35; semis = drift - scoop * np.exp(-T / .045) + vib * np.sin(2 * np.pi * 5.6 * T) * np.clip((T - .3) / .3, 0, 1); g = np.where(on, hz * o * 2 ** (semis / 12), 0)
    y = pw.synthesize(g, sp[:n].copy(order='C'), ap[:n].copy(order='C'), SR, 5); k = int(fade * SR); y[-k:] *= np.linspace(1, 0, k) ** 1.5; i = int(np.argmax(np.abs(y) > .02 * np.abs(y).max())); y = y[max(0, i - 200):]; y /= np.sqrt(np.mean(y[: int(.6 * SR)] ** 2)) + 1e-9; return np.concatenate([np.zeros(int(late * SR)), y])
def write(name, y, lufs):
    r = np.sqrt(np.mean(y[: int(.6 * SR)] ** 2)); y = y / r * 10 ** (lufs / 20); y = np.tanh(y / .8) * .8; p = subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', 'highpass=f=90', '-c:a', 'aac', '-b:a', '80k', '-movflags', '+faststart', f'{OUT}{name}.m4a'], input=y.astype(np.float32).tobytes()); assert not p.returncode; idx[name] = dict(file=name + '.m4a', dur=round(len(y) / SR, 3))
idx = json.load(open(OUT + 'index.json')); idx = {k: v for k, v in idx.items() if not k.startswith(('sing_', 'choir_'))}
for n, hz in HZ.items():
    for i, v in enumerate([0, 1, 3]): write(f'sing_{n}_{i + 1}', note(v, hz, 1.2, fade=.42), -18)
    L = [note(0, hz, 1.5), note(3, hz * 1.004, 1.5, late=.03, scoop=1.9), note(1, hz * .997, 1.5, late=.012), note(2, hz * 1.003, 1.5, late=.045)]; N = max(map(len, L)); write('choir_' + n, sum(g * np.pad(y, (0, N - len(y))) for g, y in zip([1, .7, .8, .8], L)), -17)
json.dump(idx, open(OUT + 'index.json', 'w'), indent=1); print(len(HZ) * 4, 'notes')
