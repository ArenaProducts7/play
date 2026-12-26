# voices for a country's own words: python genvar.py es,pt,...  writes wav/<variant>/<id>.wav with the main language's voice
import sys,os,re,json,numpy as np
sys.argv,A=[sys.argv[0]],sys.argv; import soundfile as sf
from supertonic import TTS
from importlib import util
exec(open('gen2.py').read().split("def finish")[0].split("SV=dict")[0].replace("K,GS=sys.argv[1],sys.argv[2].split(',')",'')); src=open('gen2.py').read(); exec(src[src.index('def finish'):src.index("if K=='super'")])
V=dict(es='F1',fr='F2',de='F3',it='F4',pt='M1',ar='M2'); T=TTS(model='supertonic-3',intra_op_num_threads=1,inter_op_num_threads=1)
for v in A[1].split(','):
    g=v.split('-')[0]; d=json.load(open(f'site/lang/{v}.json')); os.makedirs(f'wav/{v}',exist_ok=True); st=T.get_voice_style(V[g])
    for i in d['own']:
        f=f'wav/{v}/{i}.wav'
        if os.path.exists(f): continue
        t=d['t'][i][0]; t=t if re.search(r'[.!?؟]$',t) else t+'.'
        w,_=T.synthesize(t,voice_style=st,lang=g,speed=.88,total_steps=12); finish(np.asarray(w.squeeze(),np.float32),T.sample_rate,f)
    print(v,len(os.listdir(f'wav/{v}')),flush=True)
