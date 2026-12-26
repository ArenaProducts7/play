import json,re,sys
from pypinyin import pinyin,Style
VS={};V={};cur=None
for l in open('w2/arsay.txt'):
    l=l.strip()
    if l[0]=='@': cur=VS.setdefault(l[1:],{})
    else: cur.update({k:[v,''] for k,v in (x.split('=',1) for x in l.split('|'))})
def es(w,sh=False):
    m=re.match(r"^([¿¡(]*)(.*?)([?!.,)]*)$",w); w0=m[2].lower()
    if not w0: return w
    if re.search(r'\d|sam$|wifi',w0): return w0
    v='aeiouáéíóúü'; t=w0
    t=t.replace('qu','k').replace('gü','gw')
    t=re.sub('g(?=u[eiéí])u?','G',t); t=re.sub('gu(?=[eiéí])','G',t); t=t.replace('Gu','G')
    t=re.sub('g(?=[eiéí])','H',t).replace('j','H'); t=t.replace('h','').replace('H','h').replace('G','g')
    t=t.replace('ch','C').replace('ll','L').replace('rr','R').replace('ñ','N'); t=re.sub('c(?=[eiéí])','s',t).replace('c','k').replace('z','s').replace('v','b')
    t=re.sub('y$','Y',t) if len(t)>1 else 'i'; t=re.sub('y','L',t)
    # nuclei
    syl=[];cons=''
    toks=re.findall(r'[iuü]?[aeoáéó][iuY]?|[iuü][íúiu]|[aeiouáéíóúü]|[^aeiouáéíóúü]+',t); parts=[]
    for x in toks: parts.append(('V' if re.search('[aeiouáéíóúü]',x) else 'C',x))
    ons='';out=[]
    for i,(k,x) in enumerate(parts):
        if k=='V': out.append([ons,x,'']); ons=''
        else:
            last=i==len(parts)-1
            if not out: ons=x
            elif last: out[-1][2]=x
            elif len(x)==1: ons=x
            elif re.search('[pbtdkgf][rl]$',x): out[-1][2]=x[:-2]; ons=x[-2:]
            else: out[-1][2]=x[:-1]; ons=x[-1]
    st=next((i for i,s in enumerate(out) if re.search('[áéíóú]',s[1])),None)
    if st is None: st=len(out)-1 if len(out)==1 or not re.search('[aeiouns]$',w0) else len(out)-2
    A=str.maketrans('áéíóú','aeiou'); r=[]
    for i,(o,n,c) in enumerate(out):
        n=n.translate(A); g=''
        if len(n)>1 and n[0] in 'iuü': g='y' if n[0]=='i' else 'w'; n=n[1:]
        f=n[0]; tail='y' if len(n)>1 and n[1] in 'iY' else 'w' if len(n)>1 else ''
        vw={'a':'ah','e':'eh','i':'ee','o':'oh','u':'oo','ü':'oo'}[f]
        if tail=='y': vw={'a':'eye','e':'ay','o':'oy'}.get(f,vw)
        if tail=='w': vw={'a':'ow','e':'eh-oo'}.get(f,vw)
        q=lambda x:''.join({'C':'ch','L':'sh' if sh else 'y','R':'rr','N':'ny','x':'ks','Y':'y'}.get(z,z) for z in x)
        s=q(o)+g+vw+q(c); r.append(s.upper() if i==st and len(out)>1 else s)
    return '-'.join(r)+m[3].replace('?','').replace('!','')
cur=None
for l in open('w2/vars.txt'):
    l=l.strip()
    if not l or l[0]=='#': continue
    if l[0]=='@': a=l[1:].split('|'); cur=a[0]; b=a[1]; continue
    for x in l.split('|'):
        k,t=x.split('=',1)
        if b=='es': VS.setdefault(cur,{})[k]=[' '.join(es(w,cur=='es-AR') for w in t.split()),'']
        if b=='zh': VS[cur].setdefault(k,['','']); VS[cur][k][1]=' '.join(''.join(y[0] for y in pinyin(w,style=Style.TONE)) for w in t.split(' '))
json.dump(VS,open('w2/var_say.json','w'),ensure_ascii=False)
for v in ('es-CO','es-AR','zh-TW'): print(v,list(VS[v].items())[:14])
