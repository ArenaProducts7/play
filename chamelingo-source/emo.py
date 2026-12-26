import emoji,re,os,json
names={}
for ch,d in emoji.EMOJI_DATA.items():
    n=d['en'].strip(':').replace('_',' ').lower()
    if n not in names or len(ch)>len(names[n]): names[n]=ch
alias={'fork and knife with plate':'fork and knife with plate','sos button':'sos button','input numbers':'input numbers','police car':'police car','mobile phone':'mobile phone','people hugging':'people hugging','globe showing europe-africa':'globe showing europe-africa','convenience store':'convenience store','passport control':'passport control'}
A='/root/ft/package/assets/'
fs={f[:-5]:f for f in os.listdir(A)}
out={};miss=[]
for l in open('/root/app/src/master.txt'):
    l=l.strip()
    if not l: continue
    p=l.split('|')[-1]
    if p[0]=='*': continue
    ch=names.get(p.lower())
    if not ch: miss.append((p,'name'));continue
    c='-'.join(f'{ord(x):x}' for x in ch); c2='-'.join(f'{ord(x):x}' for x in ch if ord(x)!=0xfe0f)
    f=fs.get(c) or fs.get(c2)
    if not f: miss.append((p,c));continue
    out[p]=f
print(len(out),miss); json.dump(out,open('/root/app/emo.json','w'))
