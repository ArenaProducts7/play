import json,os,sys,time,subprocess,urllib.request,urllib.error
B=os.environ.get("SU_URL","https://serviceusage.googleapis.com/v1beta1");S=f"projects/{os.environ['NUM']}/services/translate.googleapis.com";CAP=int(os.environ["CAP"])
TOK=os.environ.get("TOK") or subprocess.run(["gcloud","auth","print-access-token"],capture_output=True,text=True).stdout.strip()
def call(path,body=None):
    q=urllib.request.Request(B+"/"+path,data=None if body is None else json.dumps(body).encode(),headers={"Authorization":"Bearer "+TOK,"Content-Type":"application/json","X-Goog-User-Project":os.environ["P"]})
    return json.load(urllib.request.urlopen(q,timeout=60))
def limits():
    out,tok=[],""
    while True:
        d=call(f"{S}/consumerQuotaMetrics?view=FULL&pageSize=100"+(f"&pageToken={tok}" if tok else ""))
        for m in d.get("metrics",[]):
            for l in m.get("consumerQuotaLimits",[]):
                if l.get("unit","").startswith("1/d/{project}"):
                    b=[x for x in l.get("quotaBuckets",[]) if not x.get("dimensions")]
                    out.append((m.get("displayName",""),m["metric"],l["unit"],int(b[0].get("effectiveLimit","-1")) if b else -1))
        tok=d.get("nextPageToken","")
        if not tok:return out
def chars(l):return not any(w in (l[0]+" "+l[1]).lower() for w in ("request","page","custom","document"))      # the limits counted in characters
last=""
for n in range(12):
    try:
        L=[l for l in limits() if chars(l) and l[2]=="1/d/{project}"]
        if not L:last="Google listed no daily character limit";print([l[:3] for l in limits()])
        else:
            bad=[l for l in L if l[3]<0 or l[3]>CAP]
            if not bad:
                for l in L:print("   limit on:",l[0],l[3],"a day")
                sys.exit(0)
            call(S+"/consumerQuotaMetrics:importConsumerOverrides",{"force":True,"inlineSource":{"overrides":[{"metric":l[1],"unit":l[2],"overrideValue":str(CAP)} for l in bad]}})
            last="waiting for Google to apply it"
    except urllib.error.HTTPError as e:last=f"{e.code} {e.read().decode()[:600]}"
    except Exception as e:last=repr(e)
    time.sleep(float(os.environ.get("NAP","10")))
print(last);sys.exit(1)
