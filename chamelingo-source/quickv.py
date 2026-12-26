# listens to 24 finished clips a language, as one passage, and scores them
import sys,re,difflib,unicodedata,subprocess,numpy as np
from faster_whisper import WhisperModel
m=WhisperModel('large-v3-turbo',device='cpu',compute_type='int8',cpu_threads=1)
W='price bank cheap meat chicken fruit sugar t15 b100 b1000 pless pnot cmine ccount cwrong raddr rstop hungry gm photo scard sbag'.split()
ids=[l.split('|')[0] for l in open('src/master.txt') if l.strip() and l[0]!='#']; N=lambda s: re.sub(r'\W','',unicodedata.normalize('NFKC',s.lower()))
for g in sys.argv[1].split(','):
    import json; dd=json.load(open(f'site/lang/{g}.json')); T={i:dd['t'][i][0] for i in dd['own']}; A=[]
    w=list(T)[:30]
    for i in w: A+=[np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'wav/{g}/{i}.wav','-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,np.float32),np.zeros(11000,np.float32)]
    h=' '.join(x.text for x in m.transcribe(np.concatenate(A),language=g.split('-')[0],beam_size=1,condition_on_previous_text=False)[0]); print(g,round(difflib.SequenceMatcher(None,N(''.join(T[i] for i in w)),N(h),autojunk=False).ratio(),2),h[:420],flush=True)
