#!/usr/bin/env bash
# Checks copy files against the CLAUDE.md writing rules.
# Usage: scripts/check-copy.sh [files...]   (default: marketing/*.md waitlist/*.md)
# Prints every hit. Exit code 1 if anything is found. Some hits need judgement
# (for example "not ... it's" across a sentence); read each one.
cd "$(dirname "$0")/.." || exit 2
files=("$@"); [ ${#files[@]} -eq 0 ] && files=(marketing/*.md waitlist/*.md)
fail=0
check() { # label, pattern
  local out; out=$(grep -n -i -E "$2" "${files[@]}" 2>/dev/null)
  if [ -n "$out" ]; then echo "== $1"; echo "$out"; echo; fail=1; fi
}
check "Em dash"                   $'—'
check "Banned phrase"             "here('?s| is) the truth|\bdead\b"
check "Hype word"                 "blueprint|masterclass|secrets|6 figures|six figures|guarantee"
check "Possible 'not X, it's Y'"  "\bnot [^.]{1,40}, (it'?s|it is|but)\b|isn'?t [^.]{1,30}\. it'?s"
check "Engagement bait"           "comment below|drop a comment|comment ['\"]?(yes|below)|tag a friend"
check "Income or job promise"     "you will (get|land) (a|the) (job|role|client)|earn (₦|NGN|\\$)|get hired|land a job"
check "Unconfirmed credential"    "100K|Google-(backed|funded)|Google for Startups|multinational"
[ $fail -eq 0 ] && echo "No issues found."
exit $fail
