# makes the copy for the Claude artifact: each language's 26 sound files become one (audio/xx.mp3), because an upload takes 256 files at most
import json,os,shutil
S='/root/app/site/';D='/home/user/chamelingo5/'; SKIP=('engine.js','ort-wasm-simd-threaded.mjs','ort-wasm-simd-threaded.wasm','ocr','sw.js')
shutil.copytree(S,D,ignore=lambda d,f:[x for x in f if x in SKIP or os.path.basename(d)=='audio' and '-' not in x])
U=[u for u in json.loads(open(S+'data.js').read().split('const DATA = ',1)[1].rstrip().rstrip(';'))['units']]
for g in os.listdir(S+'audio'):
    if '-' in g: continue
    b=[open(S+f'audio/{g}/{u["id"]}.mp3','rb').read() for u in U]; open(D+f'audio/{g}.mp3','wb').write(b''.join(b))
    j=json.load(open(D+f'lang/{g}.json')); j['pack']=[len(x) for x in b]; json.dump(j,open(D+f'lang/{g}.json','w'),ensure_ascii=False,separators=(',',':'))
a=open(D+'app.js').read()
x='fetch("audio/" + k + ".mp3").then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); })'; assert a.count(x)==1
a=a.replace(x,'clip(g, u)'); y='function load(g, u)'
a=a.replace(y,'''const packs = {}, bytes = f => fetch("audio/" + f + ".mp3").then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); });
function clip(g, u) { const n = LG[g]?.pack; if (!n) return bytes(g + "/" + u); const i = DU.findIndex(x => x.id === u), at = n.slice(0, i).reduce((a, b) => a + b, 0); return (packs[g] || (packs[g] = bytes(g).catch(e => { delete packs[g]; throw e; }))).then(b => b.slice(at, at + n[i])); }
'''+y,1)
x='LG[g].times = d.times;'; assert a.count(x)==1; a=a.replace(x,x+' LG[g].pack = d.pack;')
open(D+'app.js','w').write(a)
