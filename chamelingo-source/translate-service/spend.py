import json,os,sys,time,subprocess,urllib.request,urllib.error
B=os.environ.get("BB_URL","https://billingbudgets.googleapis.com/v1");ACC=os.environ["ACC"];PR="projects/"+os.environ["NUM"]
TOK=os.environ.get("TOK") or subprocess.run(["gcloud","auth","print-access-token"],capture_output=True,text=True).stdout.strip()
def call(path,body=None):
    q=urllib.request.Request(f"{B}/billingAccounts/{ACC}/budgets{path}",data=None if body is None else json.dumps(body).encode(),headers={"Authorization":"Bearer "+TOK,"Content-Type":"application/json","X-Goog-User-Project":os.environ["P"]})
    return json.load(urllib.request.urlopen(q,timeout=60))
def have(svc):      # only a spending stop for this project and this service counts
    tok=""
    while True:
        d=call("?pageSize=100"+(f"&pageToken={tok}" if tok else ""))
        for b in d.get("budgets",[]):
            f=b.get("budgetFilter",{})
            if b.get("spendCap") and f.get("projects")==[PR] and f.get("services")==["services/"+svc]:return b
        tok=d.get("nextPageToken","")
        if not tok:return None
# must: the setup stops without it. The second is an extra, because Google doesn't say which service its Amharic voice is billed under; the service's own daily limit covers that voice
for name,svc,must in (("Hiyalingo server stop","152E-C115-5142",1),("Hiyalingo AI stop","C7E2-9256-1C43",0)):
    last="";done=False
    for n in range(12 if must else 2):
        try:
            b=have(svc)
            if not b:
                call("",{"displayName":name,"budgetFilter":{"projects":[PR],"services":["services/"+svc],"creditTypesTreatment":"EXCLUDE_ALL_CREDITS","calendarPeriod":"MONTH"},"amount":{"specifiedAmount":{"units":"3"}},"thresholdRules":[{"thresholdPercent":x} for x in (.5,.8,1.0)],"notificationsRule":{"enableProjectLevelRecipients":True},"spendCap":{"inputState":"CONFIGURED"}})
                b=have(svc)
            if b:
                a=b["amount"]["specifiedAmount"];print("  ",name+": pauses it for the rest of the month at",a.get("units"),a.get("currencyCode",""));done=True;break
            last="Google did not list it afterwards"
        except urllib.error.HTTPError as e:last=f"{e.code} {e.read().decode()[:600]}"
        except Exception as e:last=repr(e)
        time.sleep(float(os.environ.get("NAP","10")))
    if not done:
        if must:print(last);sys.exit(1)
        print("   Note: the extra AI stop could not be set. The daily voice limit is still on.")
