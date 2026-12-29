#!/usr/bin/env bash
# Runs setup.sh against a pretend Google (fake/gcloud + mock.js). Every scenario starts clean. Another project is open in the pretend Cloud Shell.
cd "$(dirname "$0")"; M=http://localhost:9401; export MD_URL=$M/md SU_URL=$M BB_URL=$M NAP=0 DEVSHELL_PROJECT_ID=someone-elses-project CLOUDSDK_CORE_PROJECT=someone-elses-project PATH="$PWD/fake:$PATH"
bad=0; t() { if eval "$2"; then echo "ok   $1"; else echo "FAIL $1"; bad=1; fi; }
fresh() { export S=$(mktemp -d); [ -n "${MP:-}" ] && kill $MP; [ -n "${SP:-}" ] && kill $SP; NOCAP=${1:-} node mock.js 9401 & MP=$!; PORT=9402 PROJECT=hiya TR_URL=$M/tr SP_URL=$M/sp FS_URL=$M/fs node server.js & SP=$!; sleep 1; }
run() { bash setup.sh >$S/out 2>&1; rc=$?; }
clean() { ! grep -q someone-else $S/log && [ ! -e $S/bad ]; }
fresh; run
t "closed account: stops, says Upgrade, makes nothing" '[ $rc = 1 ] && grep -q "press Upgrade" $S/out && [ ! -e $S/proj ] && ! grep -q freetrial $S/out && clean'
touch $S/open; run; cat $S/out | sed "s/^/     | /"
t "after upgrading, same line works" '[ $rc = 0 ] && grep -q "^DONE" $S/out && clean'
t "own project, made once" 'grep -q "^hiyalingo-[0-9]*$" $S/proj && [ $(grep -c "projects create" $S/log) = 1 ]'
t "service sent = service tested" 'cmp -s $S/server.js server.js'
run; t "run again: same project, nothing doubled" '[ $rc = 0 ] && clean && [ $(grep -c "projects create" $S/log) = 1 ] && [ $(grep -c "budgets create" $S/log) = 1 ] && [ $(grep -c "projects link" $S/log) = 1 ] && [ $(curl -s $M/budgets | python3 -c "import json,sys;print(len(json.load(sys.stdin)[\"budgets\"]))") = 2 ]'
fresh; touch $S/open $S/noproj; run; t "project refused: stops, nothing started" '[ $rc = 1 ] && [ ! -e $S/run ] && clean'
fresh; touch $S/open $S/nolink; run; t "billing link refused: stops" '[ $rc = 1 ] && [ ! -e $S/run ] && clean'
fresh 1; touch $S/open; run; t "no spending stop: never starts" '[ $rc = 1 ] && grep -q "spending stop" $S/out && [ ! -e $S/run ] && clean'
kill $MP $SP; exit $bad
