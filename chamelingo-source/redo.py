# new takes of clips that came out wrong: python redo.py lt:cwrong,ckeep ...  writes wav2/<lang>/<id>.wav, which build.py uses first
import sys, os, re, json, numpy as np, soundfile as sf
from supertonic import TTS
src = open('gen2.py').read()
exec(src[src.index('def finish'):src.index("if K=='super'")])
SV = eval(re.search(r'SV=(dict\(.*?\))\n', src)[1])
T = TTS(model='supertonic-3', intra_op_num_threads=1, inter_op_num_threads=1)
for a in sys.argv[1:]:
    g, ids = a.split(':')
    d = json.load(open(f'site/lang/{g}.json'))
    os.makedirs(f'wav2/{g}', exist_ok=True)
    st = T.get_voice_style(SV[g])
    for i in ids.split(','):
        t = d['t'][i][0]
        t = t if t[-1] in '.!?' else t + '!'
        w, _ = T.synthesize(t, voice_style=st, lang=g, speed=.92, total_steps=16)
        f = f'wav2/{g}/{i}.wav'
        finish(np.asarray(w.squeeze(), np.float32), T.sample_rate, f)
        x, sr = sf.read(f)
        print(g, i, round(len(x) / sr, 2))
