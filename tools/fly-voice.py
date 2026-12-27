"""Make the fly voice in sounds/fly/ from the recordings in sounds/syllables/ and sounds/letters/.

Smaller mouth, higher and livelier pitch, slightly faster, plus a soft wing buzz.
Needs ffmpeg and: pip install praat-parselmouth numpy
Run from the project folder: python3 tools/fly-voice.py
"""
import glob
import os
import subprocess

import numpy as np
import parselmouth
from parselmouth.praat import call

RATE = 44100
MOUTH = 1.32        # formants, above 1 is a smaller mouth
PITCH = 390         # median in Hz
LIVELINESS = 1.5    # pitch range
DURATION = 0.95
BUZZ_PITCH = 118    # wing beat in Hz
BUZZ = 0.2
FLUTTER = 0.28
LOUDNESS = -19      # dB, like the task voice


def read(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(RATE), '-f', 'f32le', '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, '<f4').astype(float)


def write(path, x):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(RATE), '-ac', '1', '-i', '-',
                    '-b:a', '64k', '-map_metadata', '-1', path], input=x.astype('<f4').tobytes(), check=True)


def small_voice(x):
    sound = parselmouth.Sound(x, RATE)
    pitch = sound.to_pitch(pitch_floor=75, pitch_ceiling=500).selected_array['frequency']
    voiced = (pitch > 0).sum() >= 8
    return call(sound, 'Change gender', 75, 500, MOUTH, PITCH if voiced else 0, LIVELINESS if voiced else 1,
                DURATION).values[0]


def add_wings(x):
    t = np.arange(len(x)) / RATE
    phase = 2 * np.pi * np.cumsum(BUZZ_PITCH + 10 * np.sin(2 * np.pi * 5 * t)) / RATE
    buzz = sum(np.sin(n * phase) / n for n in range(1, 9))
    envelope = np.convolve(abs(x), np.ones(1500) / 1500, 'same')
    return x * (1 - FLUTTER * (.5 + .5 * np.sin(phase))) + BUZZ * envelope * buzz


def trim(x):
    loud = np.where(abs(x) > abs(x).max() * .012)[0]
    x = x[max(0, loud[0] - 440):loud[-1] + 1800].copy()
    x[:176] *= np.linspace(0, 1, 176)
    x[-1323:] *= np.linspace(1, 0, 1323)
    return x


def level(x):
    window = int(.05 * RATE)
    power = np.convolve(x ** 2, np.ones(window) / window, 'valid')[::200]
    power = power[power > power.max() * .05].mean()
    x = x * 10 ** ((LOUDNESS - 10 * np.log10(power)) / 20)
    return x * min(1, .95 / abs(x).max())


for source in glob.glob('sounds/syllables/*.mp3') + glob.glob('sounds/letters/*.mp3'):
    padded = np.concatenate([np.zeros(2205), read(source), np.zeros(4410)])
    write(source.replace('sounds/', 'sounds/fly/', 1), level(trim(add_wings(small_voice(padded)))))
