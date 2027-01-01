#!/usr/bin/env bash
set -euo pipefail

# Usage: ./scripts/setup-labels.sh nerds-room/your-repo-name
REPO="${1:-}"
if [[ -z "$REPO" ]]; then
  echo "Usage: $0 <owner/repo>"
  exit 1
fi

gh label create "nwoc-2027" --repo "$REPO" --color "1D76DB" --description "Nerds Winter of Code 2027" --force
gh label create "nwoc:L1" --repo "$REPO" --color "0E8A16" --description "5 pts — bug fix, tests, small UI/docs" --force
gh label create "nwoc:L2" --repo "$REPO" --color "FBCA04" --description "12 pts — component, API, CI, integration" --force
gh label create "nwoc:L3" --repo "$REPO" --color "D93F0B" --description "25 pts — end-to-end feature, architecture, security" --force
gh label create "nwoc:bonus" --repo "$REPO" --color "5319E7" --description "3 pts — validated bug report / peer help" --force
gh label create "nwoc:spam" --repo "$REPO" --color "B60205" --description "0 pts — strike for spam/AI-slop PR" --force
gh label create "nwoc:keep-assigned" --repo "$REPO" --color "C2E0C6" --description "Exempt from 48h stale auto-unassign" --force
gh label create "needs-issue-link" --repo "$REPO" --color "EDEDED" --description "PR missing Closes/Fixes #issue link" --force

echo "All NWoC '27 labels created on $REPO!"
