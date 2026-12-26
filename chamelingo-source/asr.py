# listen back to every clip and compare with the text
import os,sys,re,json,unicodedata,difflib,numpy as np,soundfile as sf
from faster_whisper import WhisperModel
from faster_whisper.audio import decode_audio
m=WhisperModel(sys.argv[1],device='cpu',compute_type='int8',cpu_threads=int(os.environ.get("T","2")))
ids=[l.split('|')[0] for l in open('src/master.txt') if l.strip() and l[0]!='#']
import subprocess
def rd(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,np.float32)
def n(s): return re.sub(r'[^\w\u0900-\u097f]','',unicodedata.normalize('NFKC',s.lower()))
only=json.load(open(sys.argv[3])) if len(sys.argv)>3 else None
D={}
for g in sys.argv[2].split(','):
    tx=[l.split('|')[0] for l in open(f'src/{g}.txt') if l.strip()]; bad=[]
    items=[(i,t) for i,t in zip(ids,tx) if not only or i in only.get(g,[])]
    for k in range(0,len(items),11):
        ch=items[k:k+11]; A=[];sp=[];p=0
        for i,t in ch:
            w=rd(f'wav/{g}/{i}.wav'); A+=[w,np.zeros(14400,np.float32)]; sp.append((p,p+len(w)/16000)); p+=len(w)/16000+.9
        segs,_=m.transcribe(np.concatenate(A),language=g,beam_size=1,word_timestamps=True,condition_on_previous_text=False,initial_prompt=None)
        ws=[w for s in segs for w in (s.words or [])]
        for (i,t),(a,b) in zip(ch,sp):
            h=''.join(w.word for w in ws if a-.45<=(w.start+w.end)/2<=b+.45); r=difflib.SequenceMatcher(None,n(t),n(h)).ratio()
            if r<.75: bad.append((i,t,h.strip(),round(r,2)))
    D[g]=[b[0] for b in bad]; print('##',g,len(bad)); [print(*b,sep=' | ') for b in bad]; sys.stdout.flush()
json.dump(D,open('bad_'+sys.argv[2].replace(',','')[:8]+'.json','w'))
