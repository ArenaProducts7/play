# voices for the extra languages. python gen2.py super|piper <langs>
import sys,os,re,json,numpy as np,soundfile as sf
K,GS=sys.argv[1],sys.argv[2].split(',')
ids=[l.split('|')[0] for l in open('src/master.txt') if l.strip() and l[0]!='#']
SV=dict(nl='F1',da='F2',sv='F3',fi='F4',et='M1',lv='F5',lt='F1',pl='F2',cs='M2',sk='F3',sl='F4',hr='M3',hu='F5',ro='F1',tr='F2',id='F3',vi='F4',el='F5',bg='M4',ru='F1',uk='F2')
LS=dict(kk=1.25,ur=1.3)
PV=dict(af='google-medium',bn='google-medium',ca='upc_ona-medium',cy='bu_tts-medium',eu='maider-medium',fa='ganji-medium',gu='google-medium',hy='gor-medium',**{'is':'talromur-medium'},kk='issai-high',kn='google-medium',ml='google-medium',mr='google-medium',ne='google-medium',no='talesyntese-medium',si='google-medium',sq='edon-medium',st='google-medium',ta='google-medium',te='padmavathi-medium',tn='google-medium',tt='issai_female-medium',ur='aegis_female-medium',xh='google-medium')
OV=json.load(open('ov.json')); PS=json.load(open('spk.json')) if os.path.exists('spk.json') else {}
def finish(w,sr,f):
    n=int(sr*.01); e=np.sqrt(np.convolve(w**2,np.ones(n)/n,'same')); on=np.where(e>max(e.max()*.02,.002))[0]
    w=w[max(0,on[0]-int(.04*sr)):on[-1]+int(.09*sr)]; a=np.abs(w); r=np.sqrt((w[a>a.max()*.05]**2).mean()); sf.write(f,w*min(.13/r,.95/a.max()),sr)
if K=='super':
    from supertonic import TTS
    T=TTS(model='supertonic-3',intra_op_num_threads=1,inter_op_num_threads=1)
else:
    import urllib.request,time,warnings; warnings.filterwarnings('ignore')
    from piper import PiperVoice,SynthesisConfig
    J=json.load(open('/tmp/pv.json'))
for g in GS:
    d=f'wav/{g}'; os.makedirs(d,exist_ok=True); tx=[l.split('|')[0] for l in open(f'src/{g}.txt') if l.strip()]
    try:
        if K=='super': st=T.get_voice_style(SV[g])
        else:
            k=[x for x in J if x.split('_')[0]==g and x.endswith('-'+PV[g])][0]; p=f'/root/pv/{k}.onnx'
            for q in J[k]['files']:
                if q.endswith(('.onnx','.onnx.json')) and not os.path.exists('/root/pv/'+os.path.basename(q)):
                    for t in range(5):
                        try: urllib.request.urlretrieve('https://huggingface.co/rhasspy/piper-voices/resolve/main/'+q,'/root/pv/'+os.path.basename(q)); break
                        except Exception as e: time.sleep(15)
            V=PiperVoice.load(p)
        for i,t in zip(ids,tx):
            f=f'{d}/{i}.wav'
            if os.path.exists(f): continue
            t=OV.get(g,{}).get(i,t)
            if not re.search(r'[.!?؟।;։]$',t): t+='۔' if g=='ur' else '.'
            if K=='super': w,_=T.synthesize(t,voice_style=st,lang=g,speed=.88,total_steps=12); w=w.squeeze(); sr=T.sample_rate
            else:
                cs=list(V.synthesize(t,SynthesisConfig(length_scale=LS.get(g,1.18),speaker_id=PS.get(g,0) if J[k]['num_speakers']>1 else None))); w=np.concatenate([c.audio_float_array for c in cs]); sr=cs[0].sample_rate
            finish(np.asarray(w,np.float32),sr,f)
        print(g,'done',len(os.listdir(d)),flush=True)
    except Exception as e: print(g,'FAIL',repr(e)[:200],flush=True)
