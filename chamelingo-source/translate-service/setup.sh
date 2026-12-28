#!/usr/bin/env bash
# Sets up Hiyalingo's translation service in your own Google Cloud account. Paste one line into Cloud Shell; safe to run again.
# It makes one small service, gives it only the rights it needs, and will not go live unless Google has accepted the daily limit.
set -uo pipefail
CAP=16000   # characters a day: 31 days x 16,000 = 496,000, inside Google's free 500,000 a month
REGION=europe-west1; NAME=hiyalingo; SA=hiyalingo-translate
say() { printf '\n%s\n' "$*"; }; stop() { say "STOPPED: $*"; say "Nothing is broken. Copy everything above and send it to Claude."; exit 1; }
main() {
  local acct p num billing open out url sa sign
  acct=$(gcloud config get-value account 2>/dev/null); [ -n "$acct" ] || stop "Google didn't say who you are. Close Cloud Shell, open it again, press Authorize when asked, and paste the line again."
  p=${DEVSHELL_PROJECT_ID:-}; [ -n "$p" ] || p=$(gcloud config get-value project 2>/dev/null); [ "$p" = "(unset)" ] && p=""
  [ -n "$p" ] || p=$(gcloud projects list --filter='lifecycleState=ACTIVE' --sort-by=createTime --limit=1 --format='value(projectId)' 2>/dev/null)
  if [ -z "$p" ]; then p="hiyalingo-$RANDOM$RANDOM"; gcloud projects create "$p" --name=Hiyalingo --quiet || stop "The project could not be made."; fi
  gcloud config set project "$p" --quiet >/dev/null 2>&1; say "1 of 6. Using your project: $p"
  if [ "$(gcloud billing projects describe "$p" --format='value(billingEnabled)' 2>/dev/null)" != "True" ]; then
    open=$(gcloud billing accounts list --filter=open=true --limit=1 --format='value(name.basename())' 2>/dev/null); [ -n "$open" ] || stop "Google Cloud isn't activated yet. Go to https://console.cloud.google.com/freetrial and finish the free trial sign-up, then paste the line again."
    gcloud billing projects link "$p" --billing-account="$open" --quiet >/dev/null || stop "The project could not be joined to your free trial."
  fi
  say "2 of 6. Switching on Google's translation and voices. This takes a minute or two."
  gcloud services enable serviceusage.googleapis.com iam.googleapis.com translate.googleapis.com texttospeech.googleapis.com aiplatform.googleapis.com run.googleapis.com billingbudgets.googleapis.com --project="$p" --quiet || stop "Google's services could not be switched on."
  num=$(gcloud projects describe "$p" --format='value(projectNumber)'); [ -n "$num" ] || stop "The project number is missing."
  say "3 of 6. Setting the limit: $CAP characters a day."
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
  say "4 of 6. Making a helper identity that can only translate and speak."
  sa="$SA@$p.iam.gserviceaccount.com"; gcloud iam service-accounts describe "$sa" --project="$p" >/dev/null 2>&1 || gcloud iam service-accounts create "$SA" --display-name="Hiyalingo translation" --project="$p" --quiet || stop "The helper identity could not be made."
  for r in roles/cloudtranslate.user roles/aiplatform.user roles/serviceusage.serviceUsageConsumer; do
    for i in 1 2 3 4 5 6; do gcloud projects add-iam-policy-binding "$p" --member="serviceAccount:$sa" --role="$r" --condition=None --quiet >/dev/null 2>/tmp/hiya.err && break; [ $i = 6 ] && { cat /tmp/hiya.err; stop "The right $r could not be given."; }; sleep 8; done
  done
  say "5 of 6. Starting the service."
  sign=$(python3 -c 'import secrets;print(secrets.token_hex(24))')
  gcloud run deploy "$NAME" --project="$p" --region="$REGION" --image=docker.io/library/node:22-alpine --command=node --args='^@^-e@eval(Buffer.from(process.env.CODE,"base64").toString())' \
    --set-env-vars="PROJECT=$p,SIGN=$sign,CODE=Ly8gSGl5YWxpbmdvJ3Mgc21hbGwgdHJhbnNsYXRpb24gc2VydmljZS4gSXQgcnVucyBpbiB0aGUgb3duZXIncyBvd24gR29vZ2xlIENsb3VkIGFjY291bnQgYXMgYSBzZXJ2aWNlIGlkZW50aXR5LCBzbyB0aGVyZSBpcyBubyBrZXkgdG8ga2VlcCBvciBsZWFrLgovLyBQT1NUIC90IHtxLCBmcm9tLCB0b30gLT4ge3QsIGt9OiBrIGlzIGEgdGlja2V0IHRvIGhlYXIgdGhhdCBleGFjdCBzZW50ZW5jZS4gUE9TVCAvc2F5IHt0LCB0bywga30gLT4gbXAzLiBHRVQgL2hpIHdha2VzIGl0IHVwLgpjb25zdCBodHRwID0gcmVxdWlyZSgiaHR0cCIpLCBjcnlwdG8gPSByZXF1aXJlKCJjcnlwdG8iKSwgRSA9IHByb2Nlc3MuZW52Owpjb25zdCBPUklHSU5TID0gKEUuT1JJR0lOUyB8fCAiaHR0cHM6Ly9hcmVuYXByb2R1Y3RzNy5naXRodWIuaW8saHR0cHM6Ly9oaXlhbGluZ28uY29tLGh0dHBzOi8vd3d3LmhpeWFsaW5nby5jb20iKS5zcGxpdCgiLCIpLCBTSUdOID0gRS5TSUdOIHx8IGNyeXB0by5yYW5kb21CeXRlcygyNCkudG9TdHJpbmcoImhleCIpLCBQUk9KRUNUID0gRS5QUk9KRUNUIHx8ICIiOwpjb25zdCBEQVkgPSArKEUuREFZX0NIQVJTIHx8IDE1MDAwKSwgQU1EQVkgPSArKEUuQU1fREFZX0NIQVJTIHx8IDMwMDApLCBWT0lDRSA9IG5ldyBTZXQoWyJzdyIsICJhbSIsICJhayJdKTsgICAgICAvLyBsYW5ndWFnZXMgcGhvbmVzIHVzdWFsbHkgY2FuJ3Qgc3BlYWsKY29uc3QgTEFOR1MgPSBuZXcgU2V0KCJhYiBhY2UgYWNoIGFmIHNxIGFseiBhbSBhciBoeSBhcyBhd2EgYXkgYXogYmFuIGJtIGJhIGV1IGJ0eCBidHMgYmJjIGJlIGJlbSBibiBiZXcgYmhvIGJpayBicyBiciBiZyBidWEgeXVlIGNhIGNlYiBueSB6aCB6aC1UVyBjdiBjbyBjcmggaHIgY3MgZGEgZGluIGR2IGRvaSBkb3YgbmwgZHogZW4gZW8gZXQgZWUgZmogdGwgZmkgZnIgZnItQ0EgZnkgZmYgZ2FhIGdsIGxnIGthIGRlIGVsIGduIGd1IGh0IGNuaCBoYSBoYXcgaGUgaGlsIGhpIGhtbiBodSBocnggaXMgaWcgaWxvIGlkIGdhIGl0IGphIGp2IGtuIHBhbSBrayBrbSBjZ2cgcncga3R1IGdvbSBrbyBrcmkga3UgY2tiIGt5IGxvIGx0ZyBsYSBsdiBsaWogbGkgbG4gbHQgbG1vIGx1byBsYiBtayBtYWkgbWFrIG1nIG1zIG1zLUFyYWIgbWwgbXQgbWkgbXIgY2htIG1uaS1NdGVpIG1pbiBsdXMgbW4gbXkgbnIgbmV3IG5lIG5zbyBubyBudXMgb2Mgb3Igb20gcGFnIHBhcCBwcyBmYSBwbCBwdCBwdC1QVCBwYSBwYS1BcmFiIHF1IHJvbSBybyBybiBydSBzbSBzZyBzYSBnZCBzciBzdCBjcnMgc2huIHNuIHNjbiBzemwgc2Qgc2kgc2sgc2wgc28gZXMgc3Ugc3cgc3Mgc3YgdGcgdGEgdHQgdGUgdGV0IHRoIHRpIHRzIHRuIHRyIHRrIGFrIHVrIHVyIHVnIHV6IHZpIGN5IHhoIHlpIHlvIHl1YSB6dSIuc3BsaXQoIiAiKSk7CmNvbnN0IFRSID0gRS5UUl9VUkwgfHwgImh0dHBzOi8vdHJhbnNsYXRpb24uZ29vZ2xlYXBpcy5jb20vbGFuZ3VhZ2UvdHJhbnNsYXRlL3YyIiwgU1AgPSBFLlNQX1VSTCB8fCAiaHR0cHM6Ly90ZXh0dG9zcGVlY2guZ29vZ2xlYXBpcy5jb20vdjEvdGV4dDpzeW50aGVzaXplIiwgTUQgPSBFLk1EX1VSTCB8fCAiaHR0cDovL21ldGFkYXRhLmdvb2dsZS5pbnRlcm5hbC9jb21wdXRlTWV0YWRhdGEvdjEvaW5zdGFuY2Uvc2VydmljZS1hY2NvdW50cy9kZWZhdWx0L3Rva2VuIjsKbGV0IGRheSA9ICIiLCB1c2VkID0gMCwgYW0gPSAwLCBpcHMgPSB7fSwgdG9rZW4gPSBudWxsOyBjb25zdCBoZWFyZCA9IG5ldyBNYXAoKTsKY29uc3QgdG9kYXkgPSAoKSA9PiB7IGNvbnN0IGQgPSBuZXcgRGF0ZShEYXRlLm5vdygpIC0gOCAqIDM2ZTUpLnRvSVNPU3RyaW5nKCkuc2xpY2UoMCwgMTApOyBpZiAoZCAhPT0gZGF5KSB7IGRheSA9IGQ7IHVzZWQgPSBhbSA9IDA7IGlwcyA9IHt9OyB9IH07ICAgICAgLy8gR29vZ2xlJ3Mgb3duIGRhaWx5IGxpbWl0IGFsc28gc3RhcnRzIGFnYWluIGF0IG1pZG5pZ2h0IGluIENhbGlmb3JuaWEKYXN5bmMgZnVuY3Rpb24gYXV0aCgpIHsgaWYgKHRva2VuICYmIHRva2VuLmVuZCA+IERhdGUubm93KCkpIHJldHVybiB0b2tlbi52OyBjb25zdCByID0gYXdhaXQgZmV0Y2goTUQsIHsgaGVhZGVyczogeyAiTWV0YWRhdGEtRmxhdm9yIjogIkdvb2dsZSIgfSB9KSwgaiA9IGF3YWl0IHIuanNvbigpOyB0b2tlbiA9IHsgdjogai5hY2Nlc3NfdG9rZW4sIGVuZDogRGF0ZS5ub3coKSArIChqLmV4cGlyZXNfaW4gLSAxMjApICogMTAwMCB9OyByZXR1cm4gdG9rZW4udjsgfQpjb25zdCBnb29nbGUgPSBhc3luYyAodXJsLCBib2R5KSA9PiB7IGNvbnN0IHIgPSBhd2FpdCBmZXRjaCh1cmwsIHsgbWV0aG9kOiAiUE9TVCIsIHNpZ25hbDogQWJvcnRTaWduYWwudGltZW91dCgxMjAwMCksIGhlYWRlcnM6IHsgYXV0aG9yaXphdGlvbjogIkJlYXJlciAiICsgYXdhaXQgYXV0aCgpLCAiY29udGVudC10eXBlIjogImFwcGxpY2F0aW9uL2pzb24iLCAieC1nb29nLXVzZXItcHJvamVjdCI6IFBST0pFQ1QgfSwgYm9keTogSlNPTi5zdHJpbmdpZnkoYm9keSkgfSksIGogPSBhd2FpdCByLmpzb24oKS5jYXRjaCgoKSA9PiAoe30pKTsgaWYgKHIub2spIHJldHVybiBqOyBjb25zdCBtID0gai5lcnJvcj8ubWVzc2FnZSB8fCAiIjsgY29uc29sZS5lcnJvcihyLnN0YXR1cywgbSk7IHRocm93IHIuc3RhdHVzID09PSA0MjkgfHwgci5zdGF0dXMgPT09IDQwMyAmJiAvbGltaXR8cXVvdGEvaS50ZXN0KG0pID8gImZ1bGwiIDogImdvb2dsZSI7IH07CmNvbnN0IHRpY2tldCA9ICh0LCB0bykgPT4gY3J5cHRvLmNyZWF0ZUhtYWMoInNoYTI1NiIsIFNJR04pLnVwZGF0ZSh0byArICJ8IiArIHQpLmRpZ2VzdCgiYmFzZTY0dXJsIikuc2xpY2UoMCwgMzIpOwovLyBHb29nbGUgaGFzIG5vIFR3aSB2b2ljZSwgc28gaXRzIFN3YWhpbGkgdm9pY2UgcmVhZHMgVHdpIGZyb20gYSByZXNwZWxsaW5nLiBJdCBpcyBhIHN0YW5kLWluIGFuZCB0aGUgYXBwIHNheXMgc28uCmNvbnN0IHR3aSA9IHQgPT4geyBjb25zdCBQID0gW1sia3l3IiwgImNodyJdLCBbImt5IiwgImNoIl0sIFsiZ3kiLCAiaiJdLCBbImR3IiwgImp3Il0sIFsidHciLCAiY2h3Il0sIFsiaHciLCAic2h3Il0sIFsiaHkiLCAic2giXSwgWyLJmyIsICJlIl0sIFsiyZQiLCAibyJdXTsgbGV0IHMgPSB0Lm5vcm1hbGl6ZSgiTkZEIikucmVwbGFjZSgvW1x1MDMwMC1cdTAzNmZdL2csICIiKS50b0xvd2VyQ2FzZSgpLCBvID0gIiI7IGZvciAobGV0IGkgPSAwOyBpIDwgcy5sZW5ndGg7KSB7IGNvbnN0IHAgPSBQLmZpbmQocCA9PiBzLnN0YXJ0c1dpdGgocFswXSwgaSkpOyBvICs9IHAgPyBwWzFdIDogc1tpXTsgaSArPSBwID8gcFswXS5sZW5ndGggOiAxOyB9IHJldHVybiBvOyB9Owpjb25zdCB2b2ljZSA9ICh0LCB0bykgPT4gdG8gPT09ICJhbSIgPyB7IGlucHV0OiB7IHByb21wdDogIlJlYWQgdGhpcyBhbG91ZCBpbiBBbWhhcmljLCBjbGVhcmx5IGFuZCBjYWxtbHksIGF0IGFuIGVhc3kgcGFjZS4iLCB0ZXh0OiB0IH0sIHZvaWNlOiB7IGxhbmd1YWdlQ29kZTogImFtLUVUIiwgbmFtZTogIktvcmUiLCBtb2RlbE5hbWU6IEUuQU1fTU9ERUwgfHwgImdlbWluaS0yLjUtZmxhc2gtdHRzIiB9LCBhdWRpb0NvbmZpZzogeyBhdWRpb0VuY29kaW5nOiAiTVAzIiB9IH0gOiB7IGlucHV0OiB7IHRleHQ6IHRvID09PSAiYWsiID8gdHdpKHQpIDogdCB9LCB2b2ljZTogeyBsYW5ndWFnZUNvZGU6ICJzdy1LRSIsIG5hbWU6ICJzdy1LRS1DaGlycDMtSEQtS29yZSIgfSwgYXVkaW9Db25maWc6IHsgYXVkaW9FbmNvZGluZzogIk1QMyIsIHNwZWFraW5nUmF0ZTogLjkyIH0gfTsKY29uc3Qgc2VydmVyID0gaHR0cC5jcmVhdGVTZXJ2ZXIoYXN5bmMgKHEsIHIpID0+IHsKICBjb25zdCBvID0gcS5oZWFkZXJzLm9yaWdpbiB8fCAiIiwgZ29vZCA9IE9SSUdJTlMuaW5jbHVkZXMobyksIHNlbmQgPSAoYywgYiwgdHlwZSA9ICJhcHBsaWNhdGlvbi9qc29uIikgPT4geyByLndyaXRlSGVhZChjLCB7IC4uLihnb29kID8geyAiYWNjZXNzLWNvbnRyb2wtYWxsb3ctb3JpZ2luIjogbywgImFjY2Vzcy1jb250cm9sLWFsbG93LW1ldGhvZHMiOiAiUE9TVCwgR0VUIiwgImFjY2Vzcy1jb250cm9sLWFsbG93LWhlYWRlcnMiOiAiY29udGVudC10eXBlIiwgImFjY2Vzcy1jb250cm9sLW1heC1hZ2UiOiAiODY0MDAiIH0gOiB7fSksIHZhcnk6ICJvcmlnaW4iLCAiY29udGVudC10eXBlIjogdHlwZSwgImNhY2hlLWNvbnRyb2wiOiAibm8tc3RvcmUiIH0pOyByLmVuZCh0eXBlID09PSAiYXBwbGljYXRpb24vanNvbiIgPyBKU09OLnN0cmluZ2lmeShiKSA6IGIpOyB9OwogIHRyeSB7CiAgICBpZiAocS5tZXRob2QgPT09ICJHRVQiICYmIHEudXJsID09PSAiL2hpIikgcmV0dXJuIHNlbmQoMjAwLCB7IG9rOiAxIH0pOyBpZiAoIWdvb2QpIHJldHVybiBzZW5kKDQwMywgeyBlOiAib3JpZ2luIiB9KTsgaWYgKHEubWV0aG9kID09PSAiT1BUSU9OUyIpIHJldHVybiBzZW5kKDIwNCwgIiIpOyBpZiAocS5tZXRob2QgIT09ICJQT1NUIikgcmV0dXJuIHNlbmQoNDA0LCB7IGU6ICJubyIgfSk7CiAgICBsZXQgcyA9ICIiOyBmb3IgYXdhaXQgKGNvbnN0IGMgb2YgcSkgeyBzICs9IGM7IGlmIChzLmxlbmd0aCA+IDgwMDApIHJldHVybiBzZW5kKDQxMywgeyBlOiAibG9uZyIgfSk7IH0gbGV0IGI7IHRyeSB7IGIgPSBKU09OLnBhcnNlKHMpOyB9IGNhdGNoIChlKSB7IHJldHVybiBzZW5kKDQwMCwgeyBlOiAiYmFkIiB9KTsgfSBpZiAoIWIgfHwgdHlwZW9mIGIgIT09ICJvYmplY3QiKSByZXR1cm4gc2VuZCg0MDAsIHsgZTogImJhZCIgfSk7CiAgICB0b2RheSgpOyBjb25zdCBpcCA9IChxLmhlYWRlcnNbIngtZm9yd2FyZGVkLWZvciJdIHx8ICIiKS5zcGxpdCgiLCIpLnBvcCgpLnRyaW0oKSB8fCAiPyIsIG1lID0gaXBzW2lwXSB8fD0geyBuOiAwLCBtOiAwLCBhdDogMCB9OyBpZiAoRGF0ZS5ub3coKSAtIG1lLmF0ID4gNjAwMDApIHsgbWUuYXQgPSBEYXRlLm5vdygpOyBtZS5tID0gMDsgfSBpZiAoKyttZS5tID4gNDAgfHwgKyttZS5uID4gNjAwKSByZXR1cm4gc2VuZCg0MjksIHsgZTogInNsb3ciIH0pOwogICAgaWYgKHEudXJsID09PSAiL3QiKSB7CiAgICAgIGNvbnN0IHQgPSB0eXBlb2YgYi5xID09PSAic3RyaW5nIiA/IGIucS50cmltKCkgOiAiIiwgbiA9IFsuLi50XS5sZW5ndGg7IGlmICghdCB8fCAhTEFOR1MuaGFzKGIuZnJvbSkgfHwgIUxBTkdTLmhhcyhiLnRvKSB8fCBiLmZyb20uc3BsaXQoIi0iKVswXSA9PT0gYi50by5zcGxpdCgiLSIpWzBdKSByZXR1cm4gc2VuZCg0MDAsIHsgZTogImJhZCIgfSk7IGlmIChuID4gNTAwKSByZXR1cm4gc2VuZCg0MTMsIHsgZTogImxvbmciIH0pOyBpZiAodXNlZCArIG4gPiBEQVkpIHJldHVybiBzZW5kKDQyOSwgeyBlOiAiZnVsbCIgfSk7CiAgICAgIHVzZWQgKz0gbjsgY29uc3QgaiA9IGF3YWl0IGdvb2dsZShUUiwgeyBxOiB0LCBzb3VyY2U6IC9eKGZyfHB0KS0vLnRlc3QoYi5mcm9tKSA/IGIuZnJvbS5zbGljZSgwLCAyKSA6IGIuZnJvbSwgdGFyZ2V0OiBiLnRvLCBmb3JtYXQ6ICJ0ZXh0IiB9KSwgeCA9IGouZGF0YS50cmFuc2xhdGlvbnNbMF0udHJhbnNsYXRlZFRleHQ7IHJldHVybiBzZW5kKDIwMCwgeyB0OiB4LCBrOiBWT0lDRS5oYXMoYi50bykgPyB0aWNrZXQoeCwgYi50bykgOiAiIiB9KTsKICAgIH0KICAgIGlmIChxLnVybCA9PT0gIi9zYXkiKSB7ICAgICAgLy8gb25seSBzZW50ZW5jZXMgdGhpcyBzZXJ2aWNlIGhhcyBqdXN0IHRyYW5zbGF0ZWQsIHNvIG5vYm9keSBjYW4gdXNlIGl0IGFzIGEgZnJlZSB2b2ljZQogICAgICBjb25zdCB7IHQsIHRvLCBrIH0gPSBiLCB3YW50ID0gdHlwZW9mIHQgPT09ICJzdHJpbmciICYmIFZPSUNFLmhhcyh0bykgPyB0aWNrZXQodCwgdG8pIDogIiI7IGlmICghd2FudCB8fCB0eXBlb2YgayAhPT0gInN0cmluZyIgfHwgay5sZW5ndGggIT09IHdhbnQubGVuZ3RoIHx8ICFjcnlwdG8udGltaW5nU2FmZUVxdWFsKEJ1ZmZlci5mcm9tKGspLCBCdWZmZXIuZnJvbSh3YW50KSkpIHJldHVybiBzZW5kKDQwMywgeyBlOiAidGlja2V0IiB9KTsKICAgICAgY29uc3QgaWQgPSB0byArICJ8IiArIHQ7IGlmICghaGVhcmQuaGFzKGlkKSkgeyBjb25zdCBuID0gWy4uLnRdLmxlbmd0aDsgaWYgKHRvID09PSAiYW0iKSB7IGlmIChhbSArIG4gPiBBTURBWSkgcmV0dXJuIHNlbmQoNDI5LCB7IGU6ICJmdWxsIiB9KTsgYW0gKz0gbjsgfSBjb25zdCBwID0gZ29vZ2xlKFNQLCB2b2ljZSh0LCB0bykpLnRoZW4oaiA9PiBCdWZmZXIuZnJvbShqLmF1ZGlvQ29udGVudCwgImJhc2U2NCIpKTsgaGVhcmQuc2V0KGlkLCBwKTsgcC5jYXRjaCgoKSA9PiBoZWFyZC5kZWxldGUoaWQpKTsgaWYgKGhlYXJkLnNpemUgPiAzMDApIGhlYXJkLmRlbGV0ZShoZWFyZC5rZXlzKCkubmV4dCgpLnZhbHVlKTsgfSByZXR1cm4gc2VuZCgyMDAsIGF3YWl0IGhlYXJkLmdldChpZCksICJhdWRpby9tcGVnIik7CiAgICB9CiAgICBzZW5kKDQwNCwgeyBlOiAibm8iIH0pOwogIH0gY2F0Y2ggKGUpIHsgaWYgKCFyLmhlYWRlcnNTZW50KSBzZW5kKGUgPT09ICJmdWxsIiA/IDQyOSA6IDUwMiwgeyBlOiBlID09PSAiZnVsbCIgPyAiZnVsbCIgOiAiZ29vZ2xlIiB9KTsgfQp9KTsKc2VydmVyLmxpc3RlbigrKEUuUE9SVCB8fCA4MDgwKSk7Cg==" --service-account="$sa" --allow-unauthenticated --min-instances=0 --max-instances=1 --concurrency=40 --cpu=1 --memory=512Mi --timeout=20 --quiet || stop "The service could not be started."
  url=$(gcloud run services describe "$NAME" --project="$p" --region="$REGION" --format='value(status.url)'); [ -n "$url" ] || stop "The service has no address."
  open=$(gcloud billing projects describe "$p" --format='value(billingAccountName.basename())' 2>/dev/null)
  if [ -z "$(gcloud billing budgets list --billing-account="$open" --filter='displayName=Hiyalingo' --format='value(name)' 2>/dev/null)" ]; then
    gcloud billing budgets create --billing-account="$open" --display-name=Hiyalingo --budget-amount=5 --filter-projects="projects/$num" --threshold-rule=percent=0.2 --threshold-rule=percent=0.6 --threshold-rule=percent=1.0 --quiet >/dev/null 2>&1 && say "You will get an email if the cost ever reaches 1, 3 or 5 in your currency." || say "Note: the cost warning email could not be set. The daily limit is still on."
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
