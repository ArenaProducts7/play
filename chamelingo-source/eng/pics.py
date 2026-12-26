import json,urllib.request,urllib.parse
def g(u): return urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'sign-test/1.0'}),timeout=25).read()
for i,q in enumerate(['señal prohibido aparcar España','restaurant menu board spanish','Parigi panneau rue sortie interdit','japan station sign exit 出口','egypt arabic shop sign street']):
    d=json.loads(g('https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(dict(action='query',generator='search',gsrsearch=q+' filetype:bitmap',gsrnamespace=6,gsrlimit=2,prop='imageinfo',iiprop='url',iiurlwidth=1280,format='json'))))
    for j,p in enumerate(d.get('query',{}).get('pages',{}).values()):
        try: open(f't/{i}{j}.jpg','wb').write(g(p['imageinfo'][0]['thumburl'])); print(i,j,p['title'])
        except Exception as e: print(e)
