# Contributing to Nerds Winter of Code (NWoC '27)

Welcome! Whether this is your **first pull request** or your hundredth, follow this flow so your work gets reviewed fast and scored automatically.

## 1. Pick & Claim an Issue
1. Browse open issues tagged `nwoc:L1`, `nwoc:L2`, or `nwoc:L3` across [`org:Nerds-Room`](https://github.com/orgs/Nerds-Room/repositories?q=topic%3Anwoc-2027) (and any partner repos listed in [`data/config.json`](./data/config.json)).
2. Comment **`/claim`** on the issue (max **2 active assigned issues** per contributor).
3. Need to step back? Comment **`/unclaim`** so someone else can take it.
4. Keep your claim active: post a short progress update or open a **Draft PR** within **48 hours** or the bot auto-unassigns the issue.

## 2. Standard Git Workflow
```bash
# 1. Fork the repo on GitHub, then clone your fork
git clone https://github.com/<your-username>/<repo-name>.git
cd <repo-name>

# 2. Add upstream and create a feature branch (never commit to main)
git remote add upstream https://github.com/Nerds-Room/<repo-name>.git
git checkout -b fix/short-description

# 3. Make focused changes, run tests locally, and commit cleanly
git add .
git commit -m "fix: concise description of change"

# 4. Push and open a Pull Request
git push origin fix/short-description
```

## 3. Pull Request Checklist (Anti-Slop Policy)
- Include **`Closes #ISSUE_NUMBER`** (or `Fixes #...` / `Resolves #...`) in the PR description.
- Attach **proof of work**: test output, CLI log, or before/after screenshots/video for UI changes.
- Write **1–2 sentences in your own words** explaining why your change works.
- Keep edits strictly scoped — no unsolicited README typo/whitespace farming or mass AI-generated rewrites.
- **2 `nwoc:spam` strikes = disqualification** from prizes, certificates, and partner interviews.

## 4. How Scoring Works
- Points come from labels applied by maintainers when your PR is **merged** between **Jan 16 and Jan 31, 2027**:
  - `nwoc:L1` = **5 pts**
  - `nwoc:L2` = **12 pts**
  - `nwoc:L3` = **25 pts**
  - `nwoc:bonus` = **3 pts** (capped at 15 pts)
- The leaderboard (`LEADERBOARD.md`) and Shields.io badge JSONs (`badges/<username>.json`) update automatically **every 6 hours**.

Happy shipping!
