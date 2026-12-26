import sys,re,os,json,numpy as np,soundfile as sf
os.environ['OMP_NUM_THREADS']='1'
g=sys.argv[1]; outd=sys.argv[2]; vo=sys.argv[3] if len(sys.argv)>3 else None; only=set(sys.argv[4].split(',')) if len(sys.argv)>4 else None
ids=[l.split('|')[0] for l in open('src/master.txt') if l.strip() and l[0]!='#']
tx=[l.split('|')[0] for l in open(f'src/{g}.txt') if l.strip()]
V=dict(es='F1',fr='F2',de='F3',it='F4',pt='M1',ja='F1',ko='F2',ar='M2',hi='M3',zh='zf_001')
OV=json.load(open('ov.json')).get(g,{}) if os.path.exists('ov.json') else {}
os.makedirs(outd,exist_ok=True)
if g=='zh':
    import kokoro_onnx,onnxruntime as ort
    from misaki import zh
    k=kokoro_onnx.Kokoro('/root/kok/kokoro-v1.1-zh.onnx','/root/kok/voices-v1.1-zh.bin',vocab_config='/root/kok/config.json')
    g2p=zh.ZHG2P(version='1.1')
    def say(t):
        # the model adds a stray sound before the first word, so say it twice and keep the second
        top=(0,0,None)
        for v in (t+t,t[:-1]+'，，'+t,t+'……'+t,t+'！'+t):
            w,sr=k.create(g2p(v)[0],voice=vo or V[g],speed=.85,is_phonemes=True); n=int(.02*sr); e=np.sqrt(np.convolve(w**2,np.ones(n)/n,'same')); q=e<e.max()*.1
            on=np.where(~q)[0]; a,b=on[0],on[-1]; st=None
            for i in range(int(a+(b-a)*.3),int(a+(b-a)*.78),40):
                if q[i]: st=i if st is None else st
                else:
                    if st is not None and i-st>top[0]: top=(i-st,i,w)
                    st=None
            if top[0]>.13*sr: break
        if top[0]<.05*sr: print('GAP',t,top[0]/sr); return k.create(g2p(t)[0],voice=vo or V[g],speed=.85,is_phonemes=True)
        return top[2][max(0,top[1]-int(.05*sr)):],sr
else:
    from supertonic import TTS
    t0=TTS(model='supertonic-3',intra_op_num_threads=1,inter_op_num_threads=1); st=t0.get_voice_style(vo or V[g])
    def say(t):
        w,d=t0.synthesize(t,voice_style=st,lang=g,speed=.88,total_steps=12); return w.squeeze(),t0.sample_rate
for i,t in zip(ids,tx):
    if only and i not in only: continue
    f=f'{outd}/{i}.wav'
    if os.path.exists(f) and not only: continue
    if g in('zh','ja'): t=t.replace(' ','')
    t=OV.get(i,t)
    if not re.search(r'[.!?。！？؟।]$',t): t+= '。' if g in('zh','ja') else '।' if g=='hi' else '.'
    w,sr=say(t); w=np.asarray(w,dtype=np.float32)
    n=int(sr*.01); e=np.sqrt(np.convolve(w**2,np.ones(n)/n,'same')); on=np.where(e>max(e.max()*.02,.002))[0]
    w=w[max(0,on[0]-int(.04*sr)):on[-1]+int(.09*sr)]
    a=np.abs(w); r=np.sqrt((w[a>a.max()*.05]**2).mean()); w=w*min(.13/r,.95/a.max())
    sf.write(f,w,sr)
print(g,'done')
