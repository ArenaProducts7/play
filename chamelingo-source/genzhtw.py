# Chinese clips: the voice adds stray sounds at the start and end of a recording, so say the
# word between two short sentences and keep only the part between the two pauses.
# python genzh.py <voice> <outdir> <part> <parts> [ids]
import os,sys,numpy as np,soundfile as sf,kokoro_onnx,onnxruntime as ort
from misaki import zh
V,out,P,N=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]); only=sys.argv[5].split(',') if len(sys.argv)>5 else None
os.makedirs(out,exist_ok=True); o=ort.SessionOptions(); o.intra_op_num_threads=1
k=kokoro_onnx.Kokoro.from_session(ort.InferenceSession('/root/kok/kokoro-v1.1-zh.onnx',o,providers=['CPUExecutionProvider']),'/root/kok/voices-v1.1-zh.bin',vocab_config='/root/kok/config.json'); g=zh.ZHG2P(version='1.1')
ids=[l.split('|')[0] for l in open('src/master.txt') if l.strip() and l[0]!='#']; tx=[l.split('|')[0].replace(' ','').replace('Sam','山姆') for l in open('/tmp/zhtw.txt') if l.strip()]
L=[(i,t) for i,t in zip(ids,tx) if not only or i in only][P::N]
for i,t in L:
    q=t if t[-1] in '？！' else t+'。'; got=None
    for a,z in (('请听一听。','请再听一次。'),('请跟我说。','请再说一次。'),('你听听看。','我们继续。'),('大家好。','谢谢大家。')):
        w,sr=k.create(g(a+q+z)[0],voice=V,speed=.85,is_phonemes=True); n=int(.02*sr); e=np.sqrt(np.convolve(w**2,np.ones(n)/n,'same')); on=np.flatnonzero(e>e.max()*.03)
        j=np.flatnonzero(np.diff(on)>.19*sr); s=np.r_[on[0],on[j+1]]; f=np.r_[on[j],on[-1]]
        if len(s)==3+('，' in t): got=(s[1],f[-2]); break
    if got is None: print('RETRY',i,t,len(s),flush=True); continue
    w=w[got[0]-int(.07*sr):got[1]+int(.08*sr)].astype(np.float32); f=int(.02*sr); w[:f]*=np.linspace(0,1,f); w[-f:]*=np.linspace(1,0,f)
    x=np.abs(w); r=np.sqrt((w[x>x.max()*.05]**2).mean()); sf.write(f'{out}/{i}.wav',w*min(.13/r,.95/x.max()),sr)
