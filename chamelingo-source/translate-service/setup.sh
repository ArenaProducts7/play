#!/usr/bin/env bash
# Sets up Hiyalingo's translation service in your own Google Cloud account. Paste one line into Cloud Shell; safe to run again.
# It makes one small service, gives it only the rights it needs, and will not go live unless Google has accepted the limits.
set -uo pipefail
CAP=16000   # characters a day: 31 days x 16,000 = 496,000, inside Google's free 500,000 a month
# This runs on a paid account, so three things hold the cost down: Google's daily translation limit, Google's monthly spending stop on the server,
# and the service's own daily voice limit, counted in a small database so that a restart can't clear it. Without the first two it won't start.
REGION=europe-west1; NAME=hiyalingo; SA=hiyalingo-translate
say() { printf '\n%s\n' "$*"; }; stop() { say "STOPPED: $*"; say "Nothing is broken. Copy everything above and send it to Claude."; exit 1; }
main() {
  local acct p num billing open out url sa sign
  acct=$(gcloud config get-value account 2>/dev/null); [ -n "$acct" ] || stop "Google didn't say who you are. Close Cloud Shell, open it again, press Authorize when asked, and paste the line again."
  # Only ever a project whose id starts with "hiyalingo". Whatever project Cloud Shell has open is left alone.
  p=$(gcloud projects list --filter='projectId:hiyalingo* AND lifecycleState=ACTIVE' --sort-by=createTime --limit=1 --format='value(projectId)' 2>/dev/null)
  open=$(gcloud billing accounts list --filter=open=true --limit=1 --format='value(name.basename())' 2>/dev/null)
  [ -n "$open" ] || stop "Your Google billing account is closed, so nothing was made. Go to https://console.cloud.google.com/billing , press Upgrade, finish Google's steps, then paste the line again."
  if [ -z "$p" ]; then p="hiyalingo-$(python3 -c 'import secrets;print(secrets.randbelow(90000000)+10000000)')"; gcloud projects create "$p" --name=Hiyalingo --quiet || stop "The Hiyalingo project could not be made."; fi
  case "$p" in hiyalingo*) ;; *) stop "The project is not Hiyalingo's own.";; esac
  export CLOUDSDK_CORE_PROJECT="$p"   # for this script only: your Cloud Shell setting stays as it was
  say "1 of 6. Using Hiyalingo's own project: $p. Your other projects are not touched."
  if [ "$(gcloud billing projects describe "$p" --format='value(billingEnabled)' 2>/dev/null)" != "True" ]; then
    for i in 1 2 3 4; do gcloud billing projects link "$p" --billing-account="$open" --quiet >/dev/null && break; [ $i = 4 ] && stop "The project could not be joined to your billing account."; sleep "${NAP:-10}"; done
  fi
  open=$(gcloud billing projects describe "$p" --format='value(billingAccountName.basename())' 2>/dev/null); [ -n "$open" ] || stop "Google didn't confirm the billing account."
  say "2 of 6. Switching on Google's translation and voices. This takes a minute or two."
  gcloud services enable serviceusage.googleapis.com iam.googleapis.com translate.googleapis.com texttospeech.googleapis.com aiplatform.googleapis.com run.googleapis.com firestore.googleapis.com billingbudgets.googleapis.com --project="$p" --quiet || stop "Google's services could not be switched on."
  num=$(gcloud projects describe "$p" --format='value(projectNumber)'); [ -n "$num" ] || stop "The project number is missing."
  say "3 of 6. Setting the limits: $CAP characters a day, and a monthly spending stop."
  CAP=$CAP NUM=$num P=$p python3 - <<'PY' || stop "The daily limit could not be confirmed, so the service was not started."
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
PY
  ACC=$open NUM=$num P=$p python3 - <<'PY' || stop "Google's spending stop could not be confirmed, so the service was not started."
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
PY
  say "4 of 6. Making a helper identity that can only translate and speak."
  sa="$SA@$p.iam.gserviceaccount.com"; gcloud iam service-accounts describe "$sa" --project="$p" >/dev/null 2>&1 || gcloud iam service-accounts create "$SA" --display-name="Hiyalingo translation" --project="$p" --quiet || stop "The helper identity could not be made."
  for i in 1 2 3 4 5 6; do
    gcloud firestore databases describe --database='(default)' --project="$p" >/dev/null 2>&1 && break
    gcloud firestore databases create --database='(default)' --location=europe-west1 --type=firestore-native --project="$p" --quiet >/dev/null 2>/tmp/hiya.err && break
    [ $i = 6 ] && { cat /tmp/hiya.err; stop "The counter for the voice limit could not be made."; }; sleep "${NAP:-10}"
  done
  for r in roles/datastore.user roles/cloudtranslate.user roles/aiplatform.user roles/serviceusage.serviceUsageConsumer; do
    for i in 1 2 3 4 5 6; do gcloud projects add-iam-policy-binding "$p" --member="serviceAccount:$sa" --role="$r" --condition=None --quiet >/dev/null 2>/tmp/hiya.err && break; [ $i = 6 ] && { cat /tmp/hiya.err; stop "The right $r could not be given."; }; sleep "${NAP:-8}"; done
  done
  say "5 of 6. Starting the service."
  sign=$(python3 -c 'import secrets;print(secrets.token_hex(24))')
  gcloud run deploy "$NAME" --project="$p" --region="$REGION" --image=docker.io/library/node:22-alpine --command=node --args='^@^-e@eval(Buffer.from(process.env.CODE,"base64").toString())' \
    --set-env-vars="PROJECT=$p,SIGN=$sign,CODE=Ly8gSGl5YWxpbmdvJ3Mgc21hbGwgdHJhbnNsYXRpb24gc2VydmljZS4gSXQgcnVucyBpbiB0aGUgb3duZXIncyBvd24gR29vZ2xlIENsb3VkIGFjY291bnQgYXMgYSBzZXJ2aWNlIGlkZW50aXR5LCBzbyB0aGVyZSBpcyBubyBrZXkgdG8ga2VlcCBvciBsZWFrLgovLyBQT1NUIC90IHtxLCBmcm9tLCB0b30gLT4ge3QsIGt9OiBrIGlzIGEgdGlja2V0IHRvIGhlYXIgdGhhdCBleGFjdCBzZW50ZW5jZS4gUE9TVCAvc2F5IHt0LCB0bywga30gLT4gbXAzLiBHRVQgL2hpIHdha2VzIGl0IHVwLgpjb25zdCBodHRwID0gcmVxdWlyZSgiaHR0cCIpLCBjcnlwdG8gPSByZXF1aXJlKCJjcnlwdG8iKSwgRSA9IHByb2Nlc3MuZW52Owpjb25zdCBPUklHSU5TID0gKEUuT1JJR0lOUyB8fCAiaHR0cHM6Ly9hcmVuYXByb2R1Y3RzNy5naXRodWIuaW8saHR0cHM6Ly9oaXlhbGluZ28uY29tLGh0dHBzOi8vd3d3LmhpeWFsaW5nby5jb20iKS5zcGxpdCgiLCIpLCBTSUdOID0gRS5TSUdOIHx8IGNyeXB0by5yYW5kb21CeXRlcygyNCkudG9TdHJpbmcoImhleCIpLCBQUk9KRUNUID0gRS5QUk9KRUNUIHx8ICIiOwpjb25zdCBEQVkgPSArKEUuREFZX0NIQVJTIHx8IDE1MDAwKSwgQU1EQVkgPSArKEUuQU1fREFZX0NIQVJTIHx8IDIwMDApLCBTV0RBWSA9ICsoRS5TV19EQVlfQ0hBUlMgfHwgMzAwMDApLCBWT0lDRSA9IG5ldyBTZXQoWyJzdyIsICJhbSIsICJhayJdKTsgICAgICAvLyBsYW5ndWFnZXMgcGhvbmVzIHVzdWFsbHkgY2FuJ3Qgc3BlYWsKY29uc3QgTEFOR1MgPSBuZXcgU2V0KCJhYiBhY2UgYWNoIGFmIHNxIGFseiBhbSBhciBoeSBhcyBhd2EgYXkgYXogYmFuIGJtIGJhIGV1IGJ0eCBidHMgYmJjIGJlIGJlbSBibiBiZXcgYmhvIGJpayBicyBiciBiZyBidWEgeXVlIGNhIGNlYiBueSB6aCB6aC1UVyBjdiBjbyBjcmggaHIgY3MgZGEgZGluIGR2IGRvaSBkb3YgbmwgZHogZW4gZW8gZXQgZWUgZmogdGwgZmkgZnIgZnItQ0EgZnkgZmYgZ2FhIGdsIGxnIGthIGRlIGVsIGduIGd1IGh0IGNuaCBoYSBoYXcgaGUgaGlsIGhpIGhtbiBodSBocnggaXMgaWcgaWxvIGlkIGdhIGl0IGphIGp2IGtuIHBhbSBrayBrbSBjZ2cgcncga3R1IGdvbSBrbyBrcmkga3UgY2tiIGt5IGxvIGx0ZyBsYSBsdiBsaWogbGkgbG4gbHQgbG1vIGx1byBsYiBtayBtYWkgbWFrIG1nIG1zIG1zLUFyYWIgbWwgbXQgbWkgbXIgY2htIG1uaS1NdGVpIG1pbiBsdXMgbW4gbXkgbnIgbmV3IG5lIG5zbyBubyBudXMgb2Mgb3Igb20gcGFnIHBhcCBwcyBmYSBwbCBwdCBwdC1QVCBwYSBwYS1BcmFiIHF1IHJvbSBybyBybiBydSBzbSBzZyBzYSBnZCBzciBzdCBjcnMgc2huIHNuIHNjbiBzemwgc2Qgc2kgc2sgc2wgc28gZXMgc3Ugc3cgc3Mgc3YgdGcgdGEgdHQgdGUgdGV0IHRoIHRpIHRzIHRuIHRyIHRrIGFrIHVrIHVyIHVnIHV6IHZpIGN5IHhoIHlpIHlvIHl1YSB6dSIuc3BsaXQoIiAiKSk7CmNvbnN0IFRSID0gRS5UUl9VUkwgfHwgImh0dHBzOi8vdHJhbnNsYXRpb24uZ29vZ2xlYXBpcy5jb20vbGFuZ3VhZ2UvdHJhbnNsYXRlL3YyIiwgU1AgPSBFLlNQX1VSTCB8fCAiaHR0cHM6Ly90ZXh0dG9zcGVlY2guZ29vZ2xlYXBpcy5jb20vdjEvdGV4dDpzeW50aGVzaXplIiwgTUQgPSBFLk1EX1VSTCB8fCAiaHR0cDovL21ldGFkYXRhLmdvb2dsZS5pbnRlcm5hbC9jb21wdXRlTWV0YWRhdGEvdjEvaW5zdGFuY2Uvc2VydmljZS1hY2NvdW50cy9kZWZhdWx0L3Rva2VuIjsKY29uc3QgRlMgPSBFLkZTX1VSTCB8fCAiaHR0cHM6Ly9maXJlc3RvcmUuZ29vZ2xlYXBpcy5jb20vdjEiLCBET0NTID0gYHByb2plY3RzLyR7UFJPSkVDVH0vZGF0YWJhc2VzLyhkZWZhdWx0KS9kb2N1bWVudHNgOwpsZXQgZGF5ID0gIiIsIHVzZWQgPSAwLCB2b2ljZWQgPSB7fSwgaXBzID0ge30sIHRva2VuID0gbnVsbDsgY29uc3QgaGVhcmQgPSBuZXcgTWFwKCk7CmNvbnN0IHRvZGF5ID0gKCkgPT4geyBjb25zdCBkID0gbmV3IERhdGUoRGF0ZS5ub3coKSAtIDggKiAzNmU1KS50b0lTT1N0cmluZygpLnNsaWNlKDAsIDEwKTsgaWYgKGQgIT09IGRheSkgeyBkYXkgPSBkOyB1c2VkID0gMDsgdm9pY2VkID0ge307IGlwcyA9IHt9OyB9IH07ICAgICAgLy8gR29vZ2xlJ3Mgb3duIGRhaWx5IGxpbWl0IGFsc28gc3RhcnRzIGFnYWluIGF0IG1pZG5pZ2h0IGluIENhbGlmb3JuaWEKYXN5bmMgZnVuY3Rpb24gYXV0aCgpIHsgaWYgKHRva2VuICYmIHRva2VuLmVuZCA+IERhdGUubm93KCkpIHJldHVybiB0b2tlbi52OyBjb25zdCByID0gYXdhaXQgZmV0Y2goTUQsIHsgaGVhZGVyczogeyAiTWV0YWRhdGEtRmxhdm9yIjogIkdvb2dsZSIgfSB9KSwgaiA9IGF3YWl0IHIuanNvbigpOyB0b2tlbiA9IHsgdjogai5hY2Nlc3NfdG9rZW4sIGVuZDogRGF0ZS5ub3coKSArIChqLmV4cGlyZXNfaW4gLSAxMjApICogMTAwMCB9OyByZXR1cm4gdG9rZW4udjsgfQpjb25zdCBnb29nbGUgPSBhc3luYyAodXJsLCBib2R5KSA9PiB7IGNvbnN0IHIgPSBhd2FpdCBmZXRjaCh1cmwsIHsgbWV0aG9kOiAiUE9TVCIsIHNpZ25hbDogQWJvcnRTaWduYWwudGltZW91dCgxMjAwMCksIGhlYWRlcnM6IHsgYXV0aG9yaXphdGlvbjogIkJlYXJlciAiICsgYXdhaXQgYXV0aCgpLCAiY29udGVudC10eXBlIjogImFwcGxpY2F0aW9uL2pzb24iLCAieC1nb29nLXVzZXItcHJvamVjdCI6IFBST0pFQ1QgfSwgYm9keTogSlNPTi5zdHJpbmdpZnkoYm9keSkgfSksIGogPSBhd2FpdCByLmpzb24oKS5jYXRjaCgoKSA9PiAoe30pKTsgaWYgKHIub2spIHJldHVybiBqOyBjb25zdCBtID0gai5lcnJvcj8ubWVzc2FnZSB8fCAiIjsgY29uc29sZS5lcnJvcihyLnN0YXR1cywgbSk7IHRocm93IHIuc3RhdHVzID09PSA0MjkgfHwgci5zdGF0dXMgPT09IDQwMyAmJiAvbGltaXR8cXVvdGEvaS50ZXN0KG0pID8gImZ1bGwiIDogImdvb2dsZSI7IH07Ci8vIFZvaWNlcyBjb3N0IG1vbmV5IGFmdGVyIHRoZSBmcmVlIHBhcnQgKEFtaGFyaWMgZnJvbSB0aGUgZmlyc3Qgd29yZCksIGFuZCBHb29nbGUgaGFzIG5vIGRhaWx5IGxpbWl0IGZvciB0aGVtLiBTbyBldmVyeSBjaGFyYWN0ZXIgaXMgY291bnRlZCBpbiBhIGRhdGFiYXNlIGZpcnN0LCB3aGljaCBhIHJlc3RhcnQgY2FuJ3QgY2xlYXIuIE5vIGNvdW50LCBubyB2b2ljZS4KY29uc3Qgc3BlbmQgPSBhc3luYyAoa2V5LCBuLCBtYXgpID0+IHsgaWYgKCh2b2ljZWRba2V5XSB8fCAwKSArIG4gPiBtYXgpIHRocm93ICJmdWxsIjsgY29uc3QgaiA9IGF3YWl0IGdvb2dsZShGUyArICIvIiArIERPQ1MgKyAiOmNvbW1pdCIsIHsgd3JpdGVzOiBbeyB0cmFuc2Zvcm06IHsgZG9jdW1lbnQ6IERPQ1MgKyAiL2RheXMvIiArIGRheSwgZmllbGRUcmFuc2Zvcm1zOiBbeyBmaWVsZFBhdGg6IGtleSwgaW5jcmVtZW50OiB7IGludGVnZXJWYWx1ZTogU3RyaW5nKG4pIH0gfV0gfSB9XSB9KSwgdiA9ICtqLndyaXRlUmVzdWx0cz8uWzBdPy50cmFuc2Zvcm1SZXN1bHRzPy5bMF0/LmludGVnZXJWYWx1ZTsgaWYgKCEodiA+PSBuKSkgdGhyb3cgImdvb2dsZSI7IHZvaWNlZFtrZXldID0gdjsgaWYgKHYgPiBtYXgpIHRocm93ICJmdWxsIjsgfTsKY29uc3QgdGlja2V0ID0gKHQsIHRvKSA9PiBjcnlwdG8uY3JlYXRlSG1hYygic2hhMjU2IiwgU0lHTikudXBkYXRlKHRvICsgInwiICsgdCkuZGlnZXN0KCJiYXNlNjR1cmwiKS5zbGljZSgwLCAzMik7Ci8vIEdvb2dsZSBoYXMgbm8gVHdpIHZvaWNlLCBzbyBpdHMgU3dhaGlsaSB2b2ljZSByZWFkcyBUd2kgZnJvbSBhIHJlc3BlbGxpbmcuIEl0IGlzIGEgc3RhbmQtaW4gYW5kIHRoZSBhcHAgc2F5cyBzby4KY29uc3QgdHdpID0gdCA9PiB7IGNvbnN0IFAgPSBbWyJreXciLCAiY2h3Il0sIFsia3kiLCAiY2giXSwgWyJneSIsICJqIl0sIFsiZHciLCAianciXSwgWyJ0dyIsICJjaHciXSwgWyJodyIsICJzaHciXSwgWyJoeSIsICJzaCJdLCBbIsmbIiwgImUiXSwgWyLJlCIsICJvIl1dOyBsZXQgcyA9IHQubm9ybWFsaXplKCJORkQiKS5yZXBsYWNlKC9bXHUwMzAwLVx1MDM2Zl0vZywgIiIpLnRvTG93ZXJDYXNlKCksIG8gPSAiIjsgZm9yIChsZXQgaSA9IDA7IGkgPCBzLmxlbmd0aDspIHsgY29uc3QgcCA9IFAuZmluZChwID0+IHMuc3RhcnRzV2l0aChwWzBdLCBpKSk7IG8gKz0gcCA/IHBbMV0gOiBzW2ldOyBpICs9IHAgPyBwWzBdLmxlbmd0aCA6IDE7IH0gcmV0dXJuIG87IH07CmNvbnN0IHZvaWNlID0gKHQsIHRvKSA9PiB0byA9PT0gImFtIiA/IHsgaW5wdXQ6IHsgcHJvbXB0OiAiUmVhZCB0aGlzIGFsb3VkIGluIEFtaGFyaWMsIGNsZWFybHkgYW5kIGNhbG1seSwgYXQgYW4gZWFzeSBwYWNlLiIsIHRleHQ6IHQgfSwgdm9pY2U6IHsgbGFuZ3VhZ2VDb2RlOiAiYW0tRVQiLCBuYW1lOiAiS29yZSIsIG1vZGVsTmFtZTogRS5BTV9NT0RFTCB8fCAiZ2VtaW5pLTIuNS1mbGFzaC10dHMiIH0sIGF1ZGlvQ29uZmlnOiB7IGF1ZGlvRW5jb2Rpbmc6ICJNUDMiIH0gfSA6IHsgaW5wdXQ6IHsgdGV4dDogdG8gPT09ICJhayIgPyB0d2kodCkgOiB0IH0sIHZvaWNlOiB7IGxhbmd1YWdlQ29kZTogInN3LUtFIiwgbmFtZTogInN3LUtFLUNoaXJwMy1IRC1Lb3JlIiB9LCBhdWRpb0NvbmZpZzogeyBhdWRpb0VuY29kaW5nOiAiTVAzIiwgc3BlYWtpbmdSYXRlOiAuOTIgfSB9Owpjb25zdCBzZXJ2ZXIgPSBodHRwLmNyZWF0ZVNlcnZlcihhc3luYyAocSwgcikgPT4gewogIGNvbnN0IG8gPSBxLmhlYWRlcnMub3JpZ2luIHx8ICIiLCBnb29kID0gT1JJR0lOUy5pbmNsdWRlcyhvKSwgc2VuZCA9IChjLCBiLCB0eXBlID0gImFwcGxpY2F0aW9uL2pzb24iKSA9PiB7IHIud3JpdGVIZWFkKGMsIHsgLi4uKGdvb2QgPyB7ICJhY2Nlc3MtY29udHJvbC1hbGxvdy1vcmlnaW4iOiBvLCAiYWNjZXNzLWNvbnRyb2wtYWxsb3ctbWV0aG9kcyI6ICJQT1NULCBHRVQiLCAiYWNjZXNzLWNvbnRyb2wtYWxsb3ctaGVhZGVycyI6ICJjb250ZW50LXR5cGUiLCAiYWNjZXNzLWNvbnRyb2wtbWF4LWFnZSI6ICI4NjQwMCIgfSA6IHt9KSwgdmFyeTogIm9yaWdpbiIsICJjb250ZW50LXR5cGUiOiB0eXBlLCAiY2FjaGUtY29udHJvbCI6ICJuby1zdG9yZSIgfSk7IHIuZW5kKHR5cGUgPT09ICJhcHBsaWNhdGlvbi9qc29uIiA/IEpTT04uc3RyaW5naWZ5KGIpIDogYik7IH07CiAgdHJ5IHsKICAgIGlmIChxLm1ldGhvZCA9PT0gIkdFVCIgJiYgcS51cmwgPT09ICIvaGkiKSByZXR1cm4gc2VuZCgyMDAsIHsgb2s6IDEgfSk7IGlmICghZ29vZCkgcmV0dXJuIHNlbmQoNDAzLCB7IGU6ICJvcmlnaW4iIH0pOyBpZiAocS5tZXRob2QgPT09ICJPUFRJT05TIikgcmV0dXJuIHNlbmQoMjA0LCAiIik7IGlmIChxLm1ldGhvZCAhPT0gIlBPU1QiKSByZXR1cm4gc2VuZCg0MDQsIHsgZTogIm5vIiB9KTsKICAgIGxldCBzID0gIiI7IGZvciBhd2FpdCAoY29uc3QgYyBvZiBxKSB7IHMgKz0gYzsgaWYgKHMubGVuZ3RoID4gODAwMCkgcmV0dXJuIHNlbmQoNDEzLCB7IGU6ICJsb25nIiB9KTsgfSBsZXQgYjsgdHJ5IHsgYiA9IEpTT04ucGFyc2Uocyk7IH0gY2F0Y2ggKGUpIHsgcmV0dXJuIHNlbmQoNDAwLCB7IGU6ICJiYWQiIH0pOyB9IGlmICghYiB8fCB0eXBlb2YgYiAhPT0gIm9iamVjdCIpIHJldHVybiBzZW5kKDQwMCwgeyBlOiAiYmFkIiB9KTsKICAgIHRvZGF5KCk7IGNvbnN0IGlwID0gKHEuaGVhZGVyc1sieC1mb3J3YXJkZWQtZm9yIl0gfHwgIiIpLnNwbGl0KCIsIikucG9wKCkudHJpbSgpIHx8ICI/IiwgbWUgPSBpcHNbaXBdIHx8PSB7IG46IDAsIG06IDAsIGF0OiAwIH07IGlmIChEYXRlLm5vdygpIC0gbWUuYXQgPiA2MDAwMCkgeyBtZS5hdCA9IERhdGUubm93KCk7IG1lLm0gPSAwOyB9IGlmICgrK21lLm0gPiA0MCB8fCArK21lLm4gPiA2MDApIHJldHVybiBzZW5kKDQyOSwgeyBlOiAic2xvdyIgfSk7CiAgICBpZiAocS51cmwgPT09ICIvdCIpIHsKICAgICAgY29uc3QgdCA9IHR5cGVvZiBiLnEgPT09ICJzdHJpbmciID8gYi5xLnRyaW0oKSA6ICIiLCBuID0gWy4uLnRdLmxlbmd0aDsgaWYgKCF0IHx8ICFMQU5HUy5oYXMoYi5mcm9tKSB8fCAhTEFOR1MuaGFzKGIudG8pIHx8IGIuZnJvbS5zcGxpdCgiLSIpWzBdID09PSBiLnRvLnNwbGl0KCItIilbMF0pIHJldHVybiBzZW5kKDQwMCwgeyBlOiAiYmFkIiB9KTsgaWYgKG4gPiA1MDApIHJldHVybiBzZW5kKDQxMywgeyBlOiAibG9uZyIgfSk7IGlmICh1c2VkICsgbiA+IERBWSkgcmV0dXJuIHNlbmQoNDI5LCB7IGU6ICJmdWxsIiB9KTsKICAgICAgdXNlZCArPSBuOyBjb25zdCBqID0gYXdhaXQgZ29vZ2xlKFRSLCB7IHE6IHQsIHNvdXJjZTogL14oZnJ8cHQpLS8udGVzdChiLmZyb20pID8gYi5mcm9tLnNsaWNlKDAsIDIpIDogYi5mcm9tLCB0YXJnZXQ6IGIudG8sIGZvcm1hdDogInRleHQiIH0pLCB4ID0gai5kYXRhLnRyYW5zbGF0aW9uc1swXS50cmFuc2xhdGVkVGV4dDsgcmV0dXJuIHNlbmQoMjAwLCB7IHQ6IHgsIGs6IFZPSUNFLmhhcyhiLnRvKSA/IHRpY2tldCh4LCBiLnRvKSA6ICIiIH0pOwogICAgfQogICAgaWYgKHEudXJsID09PSAiL3NheSIpIHsgICAgICAvLyBvbmx5IHNlbnRlbmNlcyB0aGlzIHNlcnZpY2UgaGFzIGp1c3QgdHJhbnNsYXRlZCwgc28gbm9ib2R5IGNhbiB1c2UgaXQgYXMgYSBmcmVlIHZvaWNlCiAgICAgIGNvbnN0IHsgdCwgdG8sIGsgfSA9IGIsIHdhbnQgPSB0eXBlb2YgdCA9PT0gInN0cmluZyIgJiYgVk9JQ0UuaGFzKHRvKSA/IHRpY2tldCh0LCB0bykgOiAiIjsgaWYgKCF3YW50IHx8IHR5cGVvZiBrICE9PSAic3RyaW5nIiB8fCBrLmxlbmd0aCAhPT0gd2FudC5sZW5ndGggfHwgIWNyeXB0by50aW1pbmdTYWZlRXF1YWwoQnVmZmVyLmZyb20oayksIEJ1ZmZlci5mcm9tKHdhbnQpKSkgcmV0dXJuIHNlbmQoNDAzLCB7IGU6ICJ0aWNrZXQiIH0pOwogICAgICBjb25zdCBpZCA9IHRvICsgInwiICsgdDsgaWYgKCFoZWFyZC5oYXMoaWQpKSB7IGNvbnN0IG4gPSBbLi4udF0ubGVuZ3RoLCBwID0gKHRvID09PSAiYW0iID8gc3BlbmQoImFtIiwgbiwgQU1EQVkpIDogc3BlbmQoInN3IiwgbiwgU1dEQVkpKS50aGVuKCgpID0+IGdvb2dsZShTUCwgdm9pY2UodCwgdG8pKSkudGhlbihqID0+IEJ1ZmZlci5mcm9tKGouYXVkaW9Db250ZW50LCAiYmFzZTY0IikpOyBoZWFyZC5zZXQoaWQsIHApOyBwLmNhdGNoKCgpID0+IGhlYXJkLmRlbGV0ZShpZCkpOyBpZiAoaGVhcmQuc2l6ZSA+IDMwMCkgaGVhcmQuZGVsZXRlKGhlYXJkLmtleXMoKS5uZXh0KCkudmFsdWUpOyB9IHJldHVybiBzZW5kKDIwMCwgYXdhaXQgaGVhcmQuZ2V0KGlkKSwgImF1ZGlvL21wZWciKTsKICAgIH0KICAgIHNlbmQoNDA0LCB7IGU6ICJubyIgfSk7CiAgfSBjYXRjaCAoZSkgeyBpZiAoIXIuaGVhZGVyc1NlbnQpIHNlbmQoZSA9PT0gImZ1bGwiID8gNDI5IDogNTAyLCB7IGU6IGUgPT09ICJmdWxsIiA/ICJmdWxsIiA6ICJnb29nbGUiIH0pOyB9Cn0pOwpzZXJ2ZXIubGlzdGVuKCsoRS5QT1JUIHx8IDgwODApKTsK" --service-account="$sa" --allow-unauthenticated --min-instances=0 --max-instances=1 --concurrency=40 --cpu=1 --memory=512Mi --timeout=20 --quiet || stop "The service could not be started."
  url=$(gcloud run services describe "$NAME" --project="$p" --region="$REGION" --format='value(status.url)'); [ -n "$url" ] || stop "The service has no address."
  if [ -z "$(gcloud billing budgets list --billing-project="$p" --billing-account="$open" --filter='displayName=Hiyalingo' --format='value(name)' 2>/dev/null)" ]; then
    gcloud billing budgets create --billing-project="$p" --billing-account="$open" --display-name=Hiyalingo --budget-amount=5 --filter-projects="projects/$num" --threshold-rule=percent=0.2 --threshold-rule=percent=0.6 --threshold-rule=percent=1.0 --quiet >/dev/null 2>&1 && say "You will get an email if the cost ever reaches 1, 3 or 5 in your currency." || say "Note: the cost warning email could not be set. The limits are still on."
  fi
  say "6 of 6. Testing it."; URL="$url" python3 - <<'PY' || stop "The service started but a test failed."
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
PY
  say "DONE. Send this line to Claude:"; echo "$url"
}
main </dev/null
