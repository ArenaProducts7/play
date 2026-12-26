# a pretend microphone recording for lis.js: a Spanish sentence, a pause, then a French one
import soundfile as sf, numpy as np
w = [np.zeros(24000)]
for g, i in (('es', 'wherestation'), ('fr', 'wifipass')):
    a, sr = sf.read(f'wav/{g}/{i}.wav')
    w += [np.interp(np.arange(0, len(a), sr / 24000), np.arange(len(a)), a), np.zeros(48000)]
w.append(np.zeros(24000 * 25))
sf.write('/tmp/mic.wav', np.concatenate(w).astype(np.float32), 24000, subtype='PCM_16')
