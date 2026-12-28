import shutil,re,os,sys
# 'python public.py noengine' leaves out engine.js (GitHub's key scanner flags it by mistake) and turns Listen and Photo off
NOENG='noengine' in sys.argv
S='/root/app/site/';D='/home/user/play/';T=D+'chamelingo/'
shutil.copytree(S,T,dirs_exist_ok=True,ignore=lambda d,f:['engine.js'] if NOENG else []); shutil.copy('/root/app/card.webp',D+'img/chamelingo.webp')
gate=re.search(r'<script data-gate-boot>.*?</script>',open(D+'lantern-isles/index.html').read(),re.S)[0]
h=open(T+'index.html').read()
h=re.sub(r'<meta name="claude:search".*?>\n','',h)
U='https://arenaproducts7.github.io/play/chamelingo/'
og=f"""<meta property="og:type" content="website"><meta property="og:title" content="Hiyalingo: learn 106 languages"><meta property="og:description" content="Hear it, say it, use it. 6 and 12-week courses, money tools, a sign reader and a translator. Free."><meta property="og:url" content="{U}"><meta property="og:image" content="{U}share.jpg?v=2"><meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="{U}">
"""
h=h.replace('<meta charset="utf-8">','<meta charset="utf-8">'+gate,1).replace('</head>',og+'</head>',1)
if NOENG:
    h=h.replace('money tools, a sign reader and a translator','money tools and a translator').replace(', a photo sign reader and',' and')
    m=open(T+'more.js').read(); assert m.count('ENGINE = true')==1; open(T+'more.js','w').write(m.replace('ENGINE = true','ENGINE = false'))
# the Install box for ?install=1 links from the home page; install.js itself lives only in ../chamelingo/
assert os.path.exists(T+'install.js'); h=h.replace('</body>','<script src="install.js" defer></script>\n</body>',1)
open(T+'index.html','w').write(h)
p=D+'index.html';i=open(p).read()
row='  ["lantern-isles","Count with Shyla"'
i2=i.replace('Ages 5 to adult: 92 languages','Ages 5 to adult: 106 languages').replace('Lessons, a travel phrasebook and a two-way translator.','Courses, money tools and a translator.' if NOENG else 'Courses, money tools, a sign reader and a translator.')
if NOENG: i2=i2.replace('Courses, money tools, a sign reader and a translator.','Courses, money tools and a translator.')
if i2!=i: open(p,'w').write(i2); i=i2
if 'chamelingo' not in i:
    i=i.replace('<nav class="con"','<nav class="con"',1)
    i=i.replace('const SITE = ','// Hiyalingo is built outside offline-games and has no one-file download\nconst APPS = [["chamelingo","Hiyalingo","Ages 5 to adult: 92 languages","Lessons, a travel phrasebook and a two-way translator."]];\nconst SITE = ',1)
    a='document.getElementById("first").href'
    i=i.replace(a,"""if (WEB) {
  document.getElementById("scr").insertAdjacentHTML("afterbegin", APPS.map(([f,t]) => `<a href="${f}/" title="Open ${t}"><img src="img/${f}.webp" alt="Open ${t}" width="288" height="288"></a>`).join(""));
  document.querySelector("#list ul").insertAdjacentHTML("afterbegin", APPS.map(([f,t,who,d]) => `<li id="${f}"><img src="img/${f}.webp" alt="" width="288" height="288"><div><h3>${t} <span>(${who})</span></h3><p>${d}</p></div><div class="b"><a class="ol" href="${f}/" aria-label="Open ${t}">Open now</a></div></li>`).join(""));
}
"""+a,1)
    i=i.replace('<p>13 free games. Tap one','<p>13 free games and a language app. Tap one',1)
    open(p,'w').write(i)
    r=open(D+'README.md').read()
    open(D+'README.md','w').write(r.rstrip()+"\n\n`chamelingo/` is a separate app (language lessons and translator), not built by `build.py`. Its card is the `APPS` list in `index.html`: keep that list when publishing a new build.\n")
