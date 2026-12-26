# makes say.json: rough Latin-letter guides and word breaks for scripts most learners can't read yet
import json,uroman as ur,ToJyutping
from langs import *
ids=[l.split('|')[0] for l in open('src/master.txt') if l.strip() and l[0]!='#']
iso=dict(bg='bul',ru='rus',uk='ukr',be='bel',mk='mkd',sr='srp',el='ell',am='amh',ti='tir',th='tha',lo='lao',km='khm',my='mya',bn='ben',gu='guj',mr='mar',ne='npi',pa='pan',ta='tam',te='tel',kn='kan',ml='mal',si='sin',hy='hye',ka='kat',kk='kaz',tt='tat',mn='mon',sa='san',grc='grc')
U=ur.Uroman(); seg=json.load(open('/tmp/seg.json')); out={}
import re,unicodedata as ud
CO=dict(SZ='s',HH='h',X='h',XW='hw',Q="k'",QH="k'",QW="k'w",GLOTTAL='',PHARYNGEAL='',C='ch',CH="ch'",TH="t'",PH="p'",TS="ts'",TZ="ts'",KX='h',KXW='hw',S='s')
def geez(t):
    def w(x):
        r=''
        for k,c in enumerate(x):
            n=ud.name(c,'')
            m=re.match(r'ETHIOPIC SYLLABLE (?:(GLOTTAL|PHARYNGEAL) )?([A-Z]*?)(AA|EE|A|U|I|E|O)$',n)
            if not m: r+=c if ord(c)<128 else ''; continue
            co=CO[m[1]] if m[1] else CO.get(m[2],m[2].lower()); v=dict(A='e',U='u',I='i',AA='a',EE='ay',E='i',O='o')[m[3]]
            if m[3]=='A' and (m[1] or m[2] in('H','HH','X')): v='a'
            if m[3]=='E' and k and (k==len(x)-1 or not ud.name(x[k+1],'').startswith('ETHIOPIC')) and co: v=''
            r+=co+v
        return r
    return ' '.join(map(w,t.split(' ')))
def anc(t):      # Attic sounds, not modern Greek
    M=dict(zip('αβγδεζηθικλμνξοπρσςτυφχψω',['a','b','g','d','e','zd','ē','th','i','k','l','m','n','ks','o','p','r','s','s','t','ü','ph','kh','ps','ō']))
    out=[]
    for w in t.split(' '):
        d=ud.normalize('NFD',w.lower()); rough='\u0314' in d; sub=d; r=''; b=[c for c in d if not ud.combining(c)]
        i=0
        while i<len(b):
            c=b[i]; n=b[i+1] if i+1<len(b) else ''
            if c+n=='ου': r+='oo'; i+=2; continue
            if c+n in('αι','ει','οι','υι'): r+={'αι':'ai','ει':'ei','οι':'oi','υι':'üi'}[c+n]; i+=2; continue
            if c+n in('αυ','ευ'): r+={'αυ':'au','ευ':'eu'}[c+n]; i+=2; continue
            if c=='γ' and n in 'γκχξ' and n: r+='n'; i+=1; continue
            r+=M.get(c,'' if c in "’'·;," else c); i+=1
        if rough: r=('rh'+r[1:]) if r[:1]=='r' else 'h'+r
        out.append(r)
    return ' '.join(out)
def iast(t):
    C=dict(zip('कखगघङचछजझञटठडढणतथदधनपफबभमयरलवशषसह',['k','kh','g','gh','ng','ch','chh','j','jh','ny','t','th','d','dh','n','t','th','d','dh','n','p','ph','b','bh','m','y','r','l','v','sh','sh','s','h']))
    V=dict(zip('अआइईउऊऋएऐओऔ',['a','aa','i','ee','u','oo','ri','ay','ai','oh','au'])); S=dict(zip('ािीुूृेैोौ',['aa','i','ee','u','oo','ri','ay','ai','oh','au'])); r=''
    for k,c in enumerate(t):
        n=t[k+1] if k+1<len(t) else ''
        if c in C: r+=C[c]+('' if n and (n in S or n=='्') else 'a')
        elif c in V: r+=V[c]
        elif c in S: r+=S[c]
        elif c=='ं': r+='m'
        elif c=='ः': r+='ha'
        elif c=='ँ': r+='n'
        elif c=='्': pass
        else: r+=c
    return r
for g in sorted(GUIDE|{'yue','he'}):
    T=[l.split('|')[0] for l in open(f'src/{g}.txt') if l.strip()]
    if g=='grc': S=[anc(t) for t in T]
    elif g=='sa': S=[iast(t) for t in T]
    elif g=='he': S=[x.strip() for l in open('w/he_say.txt') for x in l.strip().split('|')]
    elif g=='yue': S=[' '.join(p for c,p in ToJyutping.get_jyutping_list(t) if p) for t in T]
    elif g in('am','ti','gez'): S=[geez(t) for t in T]
    else: S=[re.sub(r'\s+',' ',str(U.romanize_string(x,lcode=iso[g]))).strip() for x in (seg[g] if g in seg else T)]
    if g in seg: T=seg[g]
    assert len(S)==len(T)==len(ids),(g,len(S)); out[g]={i:[a,b] for i,a,b in zip(ids,T,S)}
json.dump(out,open('say.json','w'),ensure_ascii=False)
for g in out: print(g,[out[g][i] for i in ('nice','wouldlike')])
