> **Read in:** **English** · [हिन्दी (Hindi)](./README.hi.md) · [मराठी (Marathi)](./README.mr.md)  
> *Multilingual docs powered by [IndicDocs](https://github.com/Nerds-Room/indic-docs) · Built Local, Shipped for the World*

<div align="center">

# Nerds Winter of Code 2027 (NWoC '27)

**Built in India, Engineered for the World — A 15-day open-source sprint shipping impactful, experimental developer & public-welfare tools.**

[![Nerds Room](https://img.shields.io/badge/By-Nerds%20Room-0F172A?style=for-the-badge&logo=googlechrome&logoColor=white)](https://www.nerdsroom.org)
[![Sprint](https://img.shields.io/badge/Sprint-Jan%2016%20--%20Jan%2030%2C%202027-2563EB?style=for-the-badge)](https://github.com/Nerds-Room/nwoc-2027)
[![Leaderboard](https://img.shields.io/badge/Live-Leaderboard-16A34A?style=for-the-badge)](./LEADERBOARD.md)
[![License: MIT](https://img.shields.io/badge/License-MIT-F59E0B?style=for-the-badge)](./LICENSE)

<br />

[**Projects Directory**](./PROJECTS.md) · [**Activity Tracker**](./TRACKER.md) · [**Live Leaderboard**](./LEADERBOARD.md) · [**Contribute**](./CONTRIBUTING.md) · [**Discussions**](https://github.com/Nerds-Room/nwoc-2027/discussions)

</div>

---

## Developer Control Plane

| Module | Purpose | Status | Quick Link |
| :--- | :--- | :---: | :--- |
| **Project Directory** | Flagship Nerds Room tools & partner problem statements | `Live` | [`PROJECTS.md`](./PROJECTS.md) |
| **Activity & Task Tracker** | Plain-English log of every commit & open issue across `Nerds-Room` | `Auto (6h)` | [`TRACKER.md`](./TRACKER.md) |
| **Live Leaderboard** | Automated PR scoring, streaks & contributor rankings | `Auto (6h)` | [`LEADERBOARD.md`](./LEADERBOARD.md) |
| **Contribution Guide** | `/claim`, `/unclaim`, PR quality rules & anti-spam checks | `Active` | [`CONTRIBUTING.md`](./CONTRIBUTING.md) |
| **Program Config** | Sprint dates, scoring weights & tracked repositories | `JSON` | [`data/config.json`](./data/config.json) |

---

## Impactful Tools Being Built & Experimented

Every Nerds Room tool lives in its own **MIT-licensed** repository under [`github.com/Nerds-Room`](https://github.com/orgs/Nerds-Room/repositories?q=topic%3Anwoc-2027) — free for student communities, NGOs, and builders worldwide:

| Tool | What It Solves | Stack & AI | Repository |
| :--- | :--- | :--- | :--- |
| **Your Companion Judge** | Hackathon GitHub commit forensics, live demo health, BYOK AI scoring & cross-repo memory | Next.js 15 · TypeScript · Cognee (Apache-2.0) | [`Nerds-Room/your-companion-judge`](https://github.com/Nerds-Room/your-companion-judge) |
| **IndicDocs** | Translates `README.md` & docs into 12+ Indian languages while preserving code blocks & URLs | Next.js 15 · GitHub Action · AI4Bharat IndicTrans2 | [`Nerds-Room/indic-docs`](https://github.com/Nerds-Room/indic-docs) |
| **NWoC '27 Ops Engine** | Automated PR validation, issue claiming, 48h stale-claim release & badge generation | GitHub Actions · Node 22 | [`Nerds-Room/nwoc-2027`](https://github.com/Nerds-Room/nwoc-2027) |

---

## Sprint Timeline (IST)

| Phase | Date | Milestone |
| :--- | :--- | :--- |
| **Registration Opens** | **Jan 1, 2027** | Sign up on Luma + lock your GitHub handle in the backup form |
| **Projects & Issues Reveal** | **Jan 15, 2027** | Flagship repos + Partner Problem Statements go live |
| **Contribution Sprint (15 Days)** | **Jan 16 - Jan 30, 2027** | Claim issues (`/claim`), ship production PRs, climb the leaderboard |
| **Final PR Merge Freeze** | **Jan 31, 2027** | Maintainers finalize merges; no new sprint PRs |
| **Demo Day, Badges & Results** | **Feb 1 - Feb 10, 2027** | Final standings, certificates, collectible badges & partner interviews |

---

## How to Join (Zero Lost Registrations)

1. **Register on Luma** *(Event Page & Reminders):* `https://lu.ma/REPLACE-WITH-YOUR-LINK`
2. **Lock in your GitHub Handle & Backup Profile** *(Master Record):* `https://tally.so/r/REPLACE-WITH-YOUR-LINK`
3. **Join Discord** *(Track channels, mentor office hours & `#merged-prs`):* `https://discord.gg/REPLACE-WITH-YOUR-LINK`
4. **Browse [`PROJECTS.md`](./PROJECTS.md)** and read [`CONTRIBUTING.md`](./CONTRIBUTING.md) to `/claim` your first `nwoc:L1` issue.

---

## Scoring & Rules

| Label | Points | Scope |
| :--- | :---: | :--- |
| `nwoc:L1` | **5 pts** | Reproducible bug fix, unit tests, small UI/a11y fix, meaningful docs |
| `nwoc:L2` | **12 pts** | Feature component, API endpoint, integration, CI workflow, refactor |
| `nwoc:L3` | **25 pts** | End-to-end feature, architecture module, security fix, partner milestone |
| `nwoc:bonus` | **3 pts** | Validated bug report / peer help *(capped at 15 pts)* |
| `nwoc:spam` | **0 pts (Strike)** | AI-slop PRs, typo/formatting spam, copied PRs *(2 strikes = disqualification)* |

- **Max active assigned issues:** **2** at a time (use `/claim` and `/unclaim` in issue comments).
- **48-hour inactivity rule:** Unanswered claims without a Draft PR or update auto-release after 48 hours.
- **Certificate & Badge Eligibility:** Minimum **1 merged `nwoc:L1+` PR** (or **10+ points**) and zero unresolved `nwoc:spam` strikes.

---

## Collectible Badges (Live Preview)

Once your first `nwoc:*` PR merges, our automated workflow generates `badges/<your-username>.json` every 6 hours:

**Live Preview:** ![NWoC '27 Demo](https://img.shields.io/endpoint?url=https://raw.githubusercontent.com/Nerds-Room/nwoc-2027/main/badges/nwoc-demo.json)

```markdown
![NWoC '27](https://img.shields.io/endpoint?url=https://raw.githubusercontent.com/Nerds-Room/nwoc-2027/main/badges/YOUR-GITHUB-USERNAME.json)
```

| Badge | How to Unlock |
| :--- | :--- |
| **First PR** | First merged `nwoc:*` PR |
| **Code Sprinter** | 3+ merged PRs in 15 days |
| **Streak Keeper** | Merged PRs in **both** Week 1 (Jan 16-22) & Week 2 (Jan 23-30) |
| **Deep Builder** | 1+ merged `nwoc:L3` PR |
| **Champion / Achiever** | Top 3 / Top 15 on final leaderboard |

---

## Frequently Asked Questions (FAQ)

### What is Nerds Winter of Code 2027 (NWoC '27)?
**Nerds Winter of Code 2027 (NWoC '27)** is a 15-day open-source contribution program by **[Nerds Room](https://www.nerdsroom.org)** running from **January 16 to January 30, 2027** (registration opens **January 1, 2027**). Contributors solve real problem statements, ship production pull requests, earn verifiable GitHub badges, and unlock internship opportunities with partner startups.

### Who can join Nerds Winter of Code 2027?
Students, beginners, and experienced open-source developers across India and globally can participate for free. Issues are tagged from beginner-friendly (`nwoc:L1`) to advanced architecture (`nwoc:L3`).

### How do I register for NWoC '27?
Register via the official Luma event link and backup onboarding form above, then browse [`PROJECTS.md`](./PROJECTS.md) and claim your first `nwoc:L1` issue.

---

<div align="center">
  <sub>Built in India for the World by <a href="https://www.nerdsroom.org"><b>Nerds Room</b></a> · <a href="https://www.nerdsroom.org">www.nerdsroom.org</a> · MIT Licensed</sub>
</div>
