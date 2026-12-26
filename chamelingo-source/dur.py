# odd clip lengths and silent clips
import os,sys,soundfile as sf,numpy as np
ids=[l.split('|')[0] for l in open('src/master.txt') if l.strip() and l[0]!='#']
for g in sorted(x for x in os.listdir('wav') if '-' not in x):
    T=[l.split('|')[0] for l in open(f'src/{g}.txt') if l.strip()]; X=[];Y=[];N=[]
    for i,t in zip(ids,T):
        f=f'wav/{g}/{i}.wav'
        if not os.path.exists(f): continue
        try: w,sr=sf.read(f)
        except Exception: print(g,i,'unreadable'); continue
        X.append(len(t));Y.append(len(w)/sr);N.append((i,t,float(np.sqrt((w**2).mean()))))
    if len(X)<156: print(g,'partial',len(X))
    a,b=np.polyfit(X,Y,1); r=np.array(Y)-(a*np.array(X)+b); s=r.std()
    o=[f'{n[0]}:{n[1]} {y:.2f}s' for n,y,q in zip(N,Y,r) if abs(q)>max(4*s,.6) or y<.18 or n[2]<.02]
    print(g,round(b,2),round(s,2),o)
