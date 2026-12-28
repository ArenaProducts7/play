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
@@CAP@@
PY
  say "4 of 6. Making a helper identity that can only translate and speak."
  sa="$SA@$p.iam.gserviceaccount.com"; gcloud iam service-accounts describe "$sa" --project="$p" >/dev/null 2>&1 || gcloud iam service-accounts create "$SA" --display-name="Hiyalingo translation" --project="$p" --quiet || stop "The helper identity could not be made."
  for r in roles/cloudtranslate.user roles/aiplatform.user roles/serviceusage.serviceUsageConsumer; do
    for i in 1 2 3 4 5 6; do gcloud projects add-iam-policy-binding "$p" --member="serviceAccount:$sa" --role="$r" --condition=None --quiet >/dev/null 2>/tmp/hiya.err && break; [ $i = 6 ] && { cat /tmp/hiya.err; stop "The right $r could not be given."; }; sleep 8; done
  done
  say "5 of 6. Starting the service."
  sign=$(python3 -c 'import secrets;print(secrets.token_hex(24))')
  gcloud run deploy "$NAME" --project="$p" --region="$REGION" --image=docker.io/library/node:22-alpine --command=node --args='^@^-e@eval(Buffer.from(process.env.CODE,"base64").toString())' \
    --set-env-vars="PROJECT=$p,SIGN=$sign,CODE=@@CODE@@" --service-account="$sa" --allow-unauthenticated --min-instances=0 --max-instances=1 --concurrency=40 --cpu=1 --memory=512Mi --timeout=20 --quiet || stop "The service could not be started."
  url=$(gcloud run services describe "$NAME" --project="$p" --region="$REGION" --format='value(status.url)'); [ -n "$url" ] || stop "The service has no address."
  open=$(gcloud billing projects describe "$p" --format='value(billingAccountName.basename())' 2>/dev/null)
  if [ -z "$(gcloud billing budgets list --billing-account="$open" --filter='displayName=Hiyalingo' --format='value(name)' 2>/dev/null)" ]; then
    gcloud billing budgets create --billing-account="$open" --display-name=Hiyalingo --budget-amount=5 --filter-projects="projects/$num" --threshold-rule=percent=0.2 --threshold-rule=percent=0.6 --threshold-rule=percent=1.0 --quiet >/dev/null 2>&1 && say "You will get an email if the cost ever reaches 1, 3 or 5 in your currency." || say "Note: the cost warning email could not be set. The daily limit is still on."
  fi
  say "6 of 6. Testing it."; URL="$url" python3 - <<'PY' || stop "The service started but a test failed."
@@TEST@@
PY
  say "DONE. Send this line to Claude:"; echo "$url"
}
main </dev/null
