import json,os,sys,time,urllib.request,urllib.error
U=os.environ["URL"];H={"Content-Type":"application/json","Origin":"https://arenaproducts7.github.io"}
def post(p,b):return urllib.request.urlopen(urllib.request.Request(U+p,data=json.dumps(b).encode(),headers=H),timeout=40).read()
ok=True;NAP=float(os.environ.get("NAP","15"))
for g,n in (("sw","Swahili"),("am","Amharic"),("ak","Twi")):
    e="";t=None
    for i in range(12):      # new rights can take a couple of minutes to reach every part of Google
        try:t=json.loads(post("/t",{"q":"Good morning, how are you?","from":"en","to":g}));break
        except urllib.error.HTTPError as x:e=f"{x.code} {x.read().decode()[:200]}"
        except Exception as x:e=repr(x)
        time.sleep(NAP)
    if not t:print("  ",n,"translation: FAILED",e);ok=False;continue
    v="FAILED"
    for i in range(4):
        try:v=f"voice works ({len(post('/say',{'t':t['t'],'to':g,'k':t['k']}))//1024} KB)";break
        except urllib.error.HTTPError as x:v=f"voice FAILED {x.code} {x.read().decode()[:200]}"
        except Exception as x:v="voice FAILED "+repr(x)
        time.sleep(NAP)
    print("  ",n+":",t["t"],"|",v)
sys.exit(0 if ok else 1)
