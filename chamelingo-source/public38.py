# makes the public copy: python3 public.py <play repo>. Same files as the private copy (one sound file a language), plus the password, update and install parts of the public page.
import json,os,re,sys,shutil
R='/home/user/chk/r22/';D=sys.argv[1].rstrip('/')+'/';T=D+'chamelingo/';C=T+'classic/'
def rd(p):return open(p,encoding='utf8').read()
def wr(p,s):
  os.makedirs(os.path.dirname(p),exist_ok=True);open(p,'w',encoding='utf8').write(s)
def one(s,a,b):
  assert s.count(a)==1,(s.count(a),a[:80]);return s.replace(a,b)
old=rd(T+'index.html')
if os.path.exists(T+'more.js'):      # first time: the older app moves to classic/
  names=[f for f in os.listdir(T) if f!='install.js'];os.makedirs(C)
  for f in names:shutil.move(T+f,C+f)
  h=rd(C+'index.html');h=one(h,'var B = "../", R','var B = "../../", R');h,n=re.subn(r'S = B \? location\.pathname[^;]*?: "", siteOk, was;','S = "chamelingo", siteOk, was;',h);assert n==1
  h=one(h,'<script src="install.js" defer></script>\n','');h=one(h,'<link rel="manifest" href="manifest.webmanifest">\n','');h=re.sub(r'<link rel="canonical"[^>]*>','<meta name="robots" content="noindex">',h);h=one(h,'<title>Hollaloo</title>','<title>Hollaloo: classes, homework and money</title>');wr(C+'index.html',h);os.remove(C+'manifest.webmanifest')
  s=rd(C+'sw.js').replace('"chamelingo-6"','"hollalooold-6"').replace('startsWith("chamelingo-")','startsWith("hollalooold-")');s=one(s,', "manifest.webmanifest"]',']');assert 'chamelingo-' not in s;wr(C+'sw.js',s)
  a=one(rd(C+'app.js'),'const KEY = "chamelingo-1";','const KEY = "chamelingo-classic-1";');a=one(a,'<p class="foot sm"><b class="brand">Hollaloo</b><br>','<p class="foot sm"><a class="btn lt" href="../">Open the new Hollaloo: 253 languages</a><br><b class="brand">Hollaloo</b><br>');wr(C+'app.js',a)
sc=lambda k:re.search(r'<script data-'+k+r'>.*?</script>',old,re.S)[0]
for f in os.listdir(T):
  if f in('classic','install.js'):continue
  p=T+f;shutil.rmtree(p) if os.path.isdir(p) else os.remove(p)
U=[u['id'] for u in json.loads(re.search(r'"units":(\[.*?\]),"langs"',rd(R+'data.js'),re.S)[1])]
top=[g for g in os.listdir(R+'audio') if g not in('pb','course')]
for d,_,fs in os.walk(R):
  for f in fs:
    p=os.path.relpath(os.path.join(d,f),R);q=p.split('/')
    if q[0]=='audio' and q[1] in top or q[0]=='shots':continue
    os.makedirs(os.path.dirname(T+p),exist_ok=True);shutil.copy(R+p,T+p)
for g in top:
  fs=[f'{R}audio/{g}/{u}.mp3' for u in U];open(f'{T}audio/{g}.mp3','wb').write(b''.join(open(x,'rb').read() for x in fs))
  j=json.loads(rd(f'{R}lang/{g}.json'));j['pack']=[os.path.getsize(x) for x in fs];wr(f'{T}lang/{g}.json',json.dumps(j,ensure_ascii=False,separators=(',',':')))
m=json.loads(rd(R+'manifest.webmanifest'));m['id']='/play/chamelingo/';m['description']='Learn words and phrases in 253 languages and get by abroad.';wr(T+'manifest.webmanifest',json.dumps(m,ensure_ascii=False,indent=1))
u='https://arenaproducts7.github.io/play/chamelingo/';d='Hear it, say it, use it. Words and phrases in 253 languages, with sound, a travel phrasebook and games. Free.'
h=re.sub(r'<meta name="claude:search".*?>\n','',rd(R+'index.html'));h=one(h,'<meta charset="utf-8">','<meta charset="utf-8">'+sc('gate-boot')+sc('update-kit'));h=re.sub(r'<meta name="description"[^>]*>',f'<meta name="description" content="{d}">',h)
h=one(h,'</head>',f'<meta property="og:type" content="website"><meta property="og:title" content="Hollaloo: learn 253 languages"><meta property="og:description" content="{d}"><meta property="og:url" content="{u}"><meta property="og:image" content="{u}share.jpg?v=3"><meta name="twitter:card" content="summary_large_image">\n<link rel="canonical" href="{u}">\n</head>');h=one(h,'</body>','<script src="install.js" defer></script>\n</body>');wr(T+'index.html',h)
s=rd(R+'sw.js');s=one(s,'!u.href.startsWith(self.registration.scope)) return;','!u.href.startsWith(self.registration.scope) || u.href.startsWith(self.registration.scope + "classic/")) return;      // the older app has its own worker')
s=s.rstrip()+'\n/* arena update check */\nfor (const t of ["sync", "periodicsync"]) self.addEventListener(t, e => { if (e.tag === "arena-update") e.waitUntil(self.registration.update().catch(() => {})); });\n';wr(T+'sw.js',s)
shutil.copy('/home/user/chk/new/share38.jpg',T+'share.jpg')
i=rd(D+'index.html');i=re.sub(r'\["chamelingo","Hollaloo","[^"]*","","[^"]*"\]','["chamelingo","Hollaloo","Ages 5 to adult: 253 languages","","Hear it, say it, use it: words and phrases with sound, and a travel phrasebook."]',i);wr(D+'index.html',i)
n=sum(len(f) for _,_,f in os.walk(T));print('files',n,'audio',len(top))
