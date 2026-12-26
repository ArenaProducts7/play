import json,os,subprocess,sys,numpy as np,soundfile as sf
from PIL import Image
sys.path.insert(0,'/root/app')
S='/root/app/site/'
CAN=dict(hello='I can greet someone and say who I am',food='I can name everyday food and order a coffee',doing='I can say what I want, need and do',home='I can name things at home and say where they are',people='I can talk about my family and friends',numbers='I can count to ten',town='I can name things out in town',colours='I can describe colours and clothes',nature='I can name animals and nature',time='I can talk about today and tomorrow',getby='I can get by when I’m stuck',around='I can find my way and buy a ticket',eatout='I can eat out and pay the bill',hotel='I can check in to a hotel',buying='I can shop and ask the price',emergency='I can get help in an emergency',hear='I can understand what people ask me',teens='I can count to twenty',big='I can say prices up to ten thousand',cash='I can talk about cash and change',price='I can ask a price and bring it down',change='I can get the right change',till='I can understand what sellers say',ride='I can take a taxi and read the signs',social='I can make small talk',market='I can shop at a food market')
C=dict(es=['#FFC42E','#4A1503','#CF2716','#E8452C','#FFE08A'],fr=['#A9CBFF','#14235E','#C81E52','#2F5BE0','#FFB3C5'],de=['#FFA56B','#47160A','#8E1C9C','#7C3AD6','#FFD9A0'],it=['#86DFA8','#0B3B2A','#C62A30','#12935A','#E9F7B0'],pt=['#62DEC4','#053F44','#C23A12','#FF7A2E','#FFE36B'],zh=['#FF9384','#5A0A12','#A80F1C','#D81E2C','#FFD45C'],ja=['#FFC3DA','#5A1038','#B8124E','#E8488A','#FFF0C2'],ko=['#BDBBFF','#241A66','#B81E56','#5B4BE0','#FFC2DC'],ar=['#F4D38C','#4B2A08','#0B6B60','#0FA396','#FFF0B8'],hi=['#FFB555','#5B1D00','#A81068','#D81F86','#FFE27A'])
N=dict(es=('Spanish','Español','es-ES'),fr=('French','Français','fr-FR'),de=('German','Deutsch','de-DE'),it=('Italian','Italiano','it-IT'),pt=('Portuguese','Português','pt-BR'),zh=('Chinese','中文','zh-CN'),ja=('Japanese','日本語','ja-JP'),ko=('Korean','한국어','ko-KR'),ar=('Arabic','العربية','ar-SA'),hi=('Hindi','हिन्दी','hi-IN'))
TIP=dict(es='Spanish here is understood everywhere. In Spain, “z” and soft “c” sound like “th”.',fr='French vowels marked “nasal”, and most “n” sounds before a consonant, go through the nose.',de='The “kh” in German is a soft breath at the back of the mouth, not a hard k.',it='Double letters in Italian are held a little longer.',pt='This is Brazilian Portuguese. A woman says “obrigada” for thank you.',zh='This is Mandarin. The marks over the letters show the tone: flat, rising, dipping or falling.',ja='A line over a vowel means hold it twice as long. This is polite, everyday Japanese.',ko='This is polite, everyday Korean. Count things with these numbers; prices use a second set.',ar='This is Modern Standard Arabic, understood across the Arab world. Local speech differs from place to place.',hi='A woman says -tee where a man says -taa, as in “boltee hoon”. The phrases here use the man’s form.')
from langs import *
import colorsys,subprocess as sp
OLD=list(N); REG={g:'Popular' for g in N}
def hx(h,l,sa): r=colorsys.hls_to_rgb(h%1,l,sa); return '#%02X%02X%02X'%tuple(round(x*255) for x in r)
for k,(g,e,o,c,r) in enumerate(NEW):
    N[g]=(e,o,c); REG[g]=r; h=(k*.618034+.05)%1; C[g]=[hx(h,.78,.8),'','',hx(h,.42,.68),hx(h+.12,.82,.85)]
    TIP[g]='These words were written and checked by computer. A native speaker has not checked them yet.'+(' Where men and women speak differently, the phrases use the man’s form.' if g in MAN else '')
TIP.update({**{g:'This is a short course: the everyday phrases that differ from English. Most other words are the same as in English. Spelling varies, and a native speaker has not checked it yet.' for g in ('bjs','gcl','svc')},'jam':'Patois is a language of its own with no single everyday spelling. English also works across Jamaica. A native speaker has not checked these words yet.','la':'Classical Latin. Words for modern things are left out. A specialist has not checked it yet.','grc':'Attic Greek, as in Plato’s Athens. The guide shows the older sounds, not today’s Greek. A specialist has not checked it yet.','sa':'Modern spoken Sanskrit, as taught today, with the man’s form. A specialist has not checked it yet.','gez':'Ge’ez is the church language of Ethiopia and Eritrea. This is a short starter course of words we could stand behind. A specialist has not checked it yet.','fj':'Standard Bauan Fijian. In Fijian spelling, c sounds like “th”, d like “nd”, b like “mb” and q like “ng-g”. A native speaker has not checked these words yet.','gsw':'Zürich German. Every valley says it a little differently. A native speaker has not checked these words yet.'})
SAY=json.load(open('say.json'))
units=[]
for l in open('src/master.txt'):
    l=l.strip()
    if not l: continue
    a=l.split('|')
    if l[0]=='#': units.append(dict(id=a[0][1:],n=a[1],path=a[2],pic=a[3],can=CAN[a[0][1:]],items=[]))
    else: units[-1]['items'].append(a)
ids=[i[0] for u in units for i in u['items']]
emo=json.load(open('emo.json')); emo['fly']='1fab0.webp'
pics=sorted(emo); cols=11; cell=132; rows=-(-len(pics)//cols)
sheet=Image.new('RGBA',(cols*cell,rows*cell))
for i,p in enumerate(pics):
    im=Image.open('/root/ft/package/assets/'+emo[p]).convert('RGBA').resize((120,120),Image.LANCZOS); sheet.paste(im,(i%cols*cell+6,i//cols*cell+6))
sheet.save(S+'pics.webp',quality=86,method=6)
langs={};times={}; packs={}
from pypinyin import pinyin,Style
for g in N:
    t={}
    for i,l in zip(ids,[x.strip() for x in open(f'src/{g}.txt') if x.strip()]):
        a,b=l.split('|')
        if a=='-': continue
        if g in SAY: a,b=SAY[g][i]
        t[i]=[a,b]
        if g=='zh': t[i].append(' '.join(''.join(y[0] for y in pinyin(w,style=Style.TONE)) for w in a.split(' ')).replace('， ',', '))
    packs[g]=t
SR=24000
if '-na' not in sys.argv:
  import concurrent.futures as cf
  def one(a):
    g,u=a; out=[];tm=[];pos=0;tmp=f'/tmp/p_{g}_{u["id"]}'
    def add(w):
        nonlocal pos; s=pos/SR; out.append(w); pos+=len(w); e=pos/SR; out.append(np.zeros(int(.22*SR),np.float32)); pos+=int(.22*SR); return s,e
    out.append(np.zeros(int(.1*SR),np.float32)); pos=len(out[0])
    for it in u['items']:
        r=[]
        for f in ('anull','atempo=0.66'):
            w=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',(lambda q: q if os.path.exists(q) else f'wav/{g}/{it[0]}.wav')(f'wav3/{g}/{it[0]}.wav'),'-af',f+',highpass=f=60','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32); r+=add(w)
        tm.append([round(r[0]-.02,3),round(r[1]+.1,3),round(r[2]-.02,3),round(r[3]+.1,3)])
    sf.write(tmp+'.wav',np.concatenate(out),SR); os.makedirs(S+f'audio/{g}',exist_ok=True)
    subprocess.run(['ffmpeg','-v','error','-y','-i',tmp+'.wav','-c:a','libmp3lame','-b:a','40k',S+f'audio/{g}/{u["id"]}.mp3'],check=True); os.remove(tmp+'.wav')
    return g,u['id'],tm
  only=[a for a in sys.argv[1:] if a in N] or list(N)       # python build.py sv fi: only these voices again
  if os.path.exists('times.json'): times=json.load(open('times.json'))
  with cf.ThreadPoolExecutor(4) as ex:
    for g,u,tm in ex.map(one,[(g,u) for g in only for u in units if (u['id'] not in times.get(g,{}) or '-f' in sys.argv) and all(os.path.exists(f'wav/{g}/{i[0]}.wav') for i in u['items'])]): times.setdefault(g,{})[u]=tm
  json.dump(times,open('times.json','w'))
else: times=json.load(open('times.json'))
# country versions: only the words that differ, in lang/<code>.json, with one sound file each
VAR={}; cur=None
for l in open('w2/vars.txt'):
    l=l.strip()
    if not l or l[0]=='#': continue
    if l[0]=='@': cur=l[1:].split('|'); VAR[cur[0]]=dict(b=cur[1],n=cur[2],code=cur[3],cc=cur[4].split(),tip=cur[5],t={})
    else: VAR[cur[0]]['t'].update({k:v for k,v in (x.split('=',1) for x in l.split('|')) if k in ids})
VS=json.load(open('w2/var_say.json')) if os.path.exists('w2/var_say.json') else {}
vt=json.load(open('w2/var_times.json')) if os.path.exists('w2/var_times.json') else {}
if '-na' not in sys.argv or '-v' in sys.argv:
    for v,d in VAR.items():
        out=[np.zeros(int(.1*SR),np.float32)];pos=len(out[0]);tm={}
        for i in d['t']:
            f=f'wav/{v}/{i}.wav'
            if not os.path.exists(f): continue
            r=[]
            for q in ('anull','atempo=0.66'):
                w=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-af',q+',highpass=f=60','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32); r+=[pos/SR-.02,(pos+len(w))/SR+.1]; out+=[w,np.zeros(int(.22*SR),np.float32)]; pos+=len(w)+int(.22*SR)
            tm[i]=[round(x,3) for x in r]
        if tm:
            os.makedirs(S+f'audio/{v}',exist_ok=True); sf.write(f'/tmp/{v}.wav',np.concatenate(out),SR); subprocess.run(['ffmpeg','-v','error','-y','-i',f'/tmp/{v}.wav','-c:a','libmp3lame','-b:a','40k',S+f'audio/{v}/v.mp3'],check=True); vt[v]=tm
    json.dump(vt,open('w2/var_times.json','w'))
LANGV=lambda g: (2 if g in OLD or g in SUPER else 1) if len(times.get(g,{}))==len(units) or g in times and '-part' in sys.argv else 0
SUPER=set('nl da sv fi et lv lt pl cs sk sl hr hu ro tr id vi el bg ru uk'.split())
ask=dict(l.strip().split(' ',1) for l in open('w/ask.txt') if l.strip())
for g in N:
    langs[g]=dict(en=N[g][0],own=N[g][1],code=N[g][2],c=[C[g][0],C[g][3],C[g][4]],r=REG[g],v=LANGV(g),h=packs[g]['hello'][:2],tip=TIP[g])
    if g in ask: langs[g]['ask']=ask[g]
    if g in ALIAS: langs[g]['a']=ALIAS[g]
for v,d in VAR.items(): langs[d['b']].setdefault('vs',{})[v]={k:d[k] for k in ('n','code','cc','tip')}
for g in N:
    if len(packs[g])<len(ids): langs[g]['k']=len(packs[g])
gl=json.load(open('gl.json'))['tl']; same={'iw':'he','jw':'jv','zh-CN':'zh'}
for c,e in gl.items():
    if same.get(c,c) in N or c=='en': continue
    langs[c]=dict(en=e,own=OWN.get(c,''),code=c,c=['#D9D4E8','#6B6480','#D9D4E8'],r='Translate only')
    if c in ALIAS: langs[c]['a']=ALIAS[c]
os.makedirs(S+'lang',exist_ok=True)
for g in N: json.dump(dict(t=packs[g],times=times.get(g)),open(S+f'lang/{g}.json','w'),ensure_ascii=False,separators=(',',':'))
for v,d in VAR.items():
    t={}
    for i,x in d['t'].items():
        y=VS.get(v,{}).get(i,['',''])
        t[i]=[x,y[0]]+([y[1]] if y[1] else [])
    if v=='zh-TW':
        from opencc import OpenCC
        q=OpenCC('s2twp'); own=list(t)
        for i,x in packs['zh'].items():
            if i not in t: t[i]=[q.convert(x[0].replace(' ','\u2060')).replace('\u2060',' '),x[1],x[2]]
        json.dump(dict(t=t,times=vt.get(v,{}),own=own),open(S+f'lang/{v}.json','w'),ensure_ascii=False,separators=(',',':'))
    else: json.dump(dict(t=t,times=vt.get(v,{}),own=list(t)),open(S+f'lang/{v}.json','w'),ensure_ascii=False,separators=(',',':'))
CTRY=[l.strip().split('|') for l in open('w2/countries.txt') if l.strip()]; CUR=sorted({c[1] for c in CTRY})
rj=json.load(open('/tmp/cur/package/v1/currencies/gbp.min.json')); rates={c:float('%.6g'%rj['gbp'][c.lower()]) for c in CUR}
cred=json.load(open('credits.json'))
D=dict(count=len(ids),google=len(gl),cols=cols,fly='fly',pics=pics,units=units,langs=langs,cred=cred,ctry=CTRY,rates=dict(date=rj['date'],r=rates))
open(S+'data.js','w').write('/* Built from the word lists by build.py. Each language with lessons has its words and sound times in lang/ */\nconst DATA = '+json.dumps(D,ensure_ascii=False,separators=(',',':'))+';\n')
print(len(langs),'languages,',len(N),'with lessons,',sum(1 for g in N if LANGV(g)),'recorded; pics',len(pics),os.path.getsize(S+'data.js'))
