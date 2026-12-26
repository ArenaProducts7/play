# tries each speaker of a piper voice on short words and scores them with whisper
import sys,json,glob,re,difflib,numpy as np,unicodedata
from piper import PiperVoice,SynthesisConfig
from faster_whisper import WhisperModel
g,k=sys.argv[1:3]; V=PiperVoice.load(f'/root/pv/{k}.onnx'); n=json.load(open(f'/root/pv/{k}.onnx.json'))['num_speakers']; print(k,n,flush=True)
ids=[l.split('|')[0] for l in open('src/master.txt') if l.strip() and l[0]!='#']; T=dict(zip(ids,[l.split('|')[0] for l in open(f'src/{g}.txt')]))
W=['house','door','street','shop','bird','horse','now','night','tea','bread','chair','phone','family','ticket','police','myname','howmuch','wherestation']
m=WhisperModel('large-v3-turbo',device='cpu',compute_type='int8',cpu_threads=1)
N=lambda s: re.sub(r'\W','',unicodedata.normalize('NFKC',s.lower()))
for s in range(min(n,9)):
    A=[];sr=22050
    for w in W:
        c=list(V.synthesize(T[w]+'.',SynthesisConfig(length_scale=1.25,speaker_id=s if n>1 else None))); a=np.concatenate([x.audio_float_array for x in c]); sr=c[0].sample_rate; a=a/abs(a).max()*.7; A+=[a,np.zeros(int(.7*sr))]
    a=np.concatenate(A); a=np.interp(np.arange(0,len(a),sr/16000),np.arange(len(a)),a).astype(np.float32)
    h=' '.join(x.text for x in m.transcribe(a,language=g,beam_size=1,condition_on_previous_text=False)[0]); print(s,round(difflib.SequenceMatcher(None,N(''.join(T[w] for w in W)),N(h),autojunk=False).ratio(),3),h[:160],flush=True)
