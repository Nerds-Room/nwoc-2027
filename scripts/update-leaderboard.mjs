#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const CONFIG_PATH = path.join(ROOT, 'data', 'config.json');
const LEADERBOARD_JSON = path.join(ROOT, 'data', 'leaderboard.json');
const LEADERBOARD_MD = path.join(ROOT, 'LEADERBOARD.md');
const BADGES_DIR = path.join(ROOT, 'badges');

const isMock = process.argv.includes('--mock');
const config = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
const token = process.env.GH_TOKEN || process.env.GITHUB_TOKEN || '';
const discordWebhook = process.env.DISCORD_WEBHOOK_URL || '';

const headers = {
  Accept: 'application/vnd.github+json',
  'X-GitHub-Api-Version': '2022-11-28',
  'User-Agent': 'nerds-room-nwoc-2027-leaderboard',
  ...(token ? { Authorization: `Bearer ${token}` } : {}),
};

async function ghFetch(url) {
  const res = await fetch(url, { headers });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`GitHub API ${res.status} for ${url}: ${text.slice(0, 300)}`);
  }
  return res.json();
}

async function fetchPaginated(baseUrl, maxPages = 10) {
  const items = [];
  for (let page = 1; page <= maxPages; page++) {
    const sep = baseUrl.includes('?') ? '&' : '?';
    const data = await ghFetch(`${baseUrl}${sep}per_page=100&page=${page}`);
    const pageItems = Array.isArray(data) ? data : data.items || [];
    items.push(...pageItems);
    if (pageItems.length < 100) break;
  }
  return items;
}

async function fetchTargetRepos() {
  const repos = new Set(config.externalRepos || []);
  const orgRepos = await fetchPaginated(
    `https://api.github.com/orgs/${encodeURIComponent(config.org)}/repos?type=public`
  );
  for (const repo of orgRepos) {
    const topics = repo.topics || [];
    if (!config.repoTopic || topics.includes(config.repoTopic)) {
      repos.add(repo.full_name);
    }
  }
  return [...repos];
}

async function fetchRepoMergedPRs(fullName) {
  // Use Search API scoped to each repo + merged date window to avoid pulling years of closed PRs
  const start = config.startDate.slice(0, 10);
  const end = config.endDate.slice(0, 10);
  const q = `repo:${fullName} is:pr is:merged merged:${start}..${end}`;
  const url = `https://api.github.com/search/issues?q=${encodeURIComponent(q)}`;
  const items = await fetchPaginated(url);
  return items.map((item) => ({
    repo: fullName,
    number: item.number,
    title: item.title,
    url: item.html_url,
    author: item.user?.login || '',
    labels: (item.labels || []).map((l) => (typeof l === 'string' ? l : l.name)),
    mergedAt: item.pull_request?.merged_at || item.closed_at,
  }));
}

async function fetchRepoSpamIssuesOrPRs(fullName) {
  const start = config.startDate.slice(0, 10);
  const end = config.endDate.slice(0, 10);
  const q = `repo:${fullName} label:"${config.spamLabel}" created:${start}..${end}`;
  const url = `https://api.github.com/search/issues?q=${encodeURIComponent(q)}`;
  const items = await fetchPaginated(url);
  return items.map((item) => ({
    author: item.user?.login || '',
    url: item.html_url,
  }));
}

function getMockData() {
  return {
    prs: [
      {
        repo: 'nerds-room/events-os',
        number: 12,
        title: 'feat: offline QR check-in sync',
        url: 'https://github.com/nerds-room/events-os/pull/12',
        author: 'alice-dev',
        labels: ['nwoc:L3'],
        mergedAt: '2027-01-19T10:00:00Z',
      },
      {
        repo: 'nerds-room/events-os',
        number: 18,
        title: 'fix: timezone display for IST events',
        url: 'https://github.com/nerds-room/events-os/pull/18',
        author: 'alice-dev',
        labels: ['nwoc:L1'],
        mergedAt: '2027-01-24T12:00:00Z',
      },
      {
        repo: 'nerds-room/nwoc-2027',
        number: 9,
        title: 'ci: add stale claim auto-unassign',
        url: 'https://github.com/nerds-room/nwoc-2027/pull/9',
        author: 'alice-dev',
        labels: ['nwoc:L2'],
        mergedAt: '2027-01-26T09:00:00Z',
      },
      {
        repo: 'nerds-room/events-os',
        number: 22,
        title: 'feat: add contributor badge endpoint',
        url: 'https://github.com/nerds-room/events-os/pull/22',
        author: 'rohan-codes',
        labels: ['nwoc:L2', 'nwoc:bonus'],
        mergedAt: '2027-01-21T15:00:00Z',
      },
      {
        repo: 'nerds-room/nwoc-2027',
        number: 25,
        title: 'chore: random whitespace edit',
        url: 'https://github.com/nerds-room/nwoc-2027/pull/25',
        author: 'spam-user',
        labels: ['nwoc:L1', 'nwoc:spam'],
        mergedAt: '2027-01-22T08:00:00Z',
      },
    ],
    spams: [
      { author: 'spam-user', url: 'https://github.com/nerds-room/nwoc-2027/pull/25' },
      { author: 'spam-user', url: 'https://github.com/nerds-room/nwoc-2027/pull/26' },
    ],
  };
}

function computeStandings(prs, spams) {
  const excluded = new Set((config.excludedUsers || []).map((u) => u.toLowerCase()));
  const startMs = Date.parse(config.startDate);
  const week2Ms = Date.parse(config.week2StartDate);
  const endMs = Date.parse(config.endDate);

  const strikeCounts = new Map();
  for (const s of spams) {
    if (!s.author) continue;
    strikeCounts.set(s.author, (strikeCounts.get(s.author) || 0) + 1);
  }

  const seenPRs = new Set();
  const byUser = new Map();

  for (const pr of prs) {
    const key = `${pr.repo}#${pr.number}`;
    if (seenPRs.has(key)) continue;
    seenPRs.add(key);

    if (!pr.author || excluded.has(pr.author.toLowerCase())) continue;
    if (pr.labels.includes(config.spamLabel)) continue;

    const mergedMs = Date.parse(pr.mergedAt);
    if (Number.isNaN(mergedMs) || mergedMs < startMs || mergedMs > endMs) continue;

    // Highest tier label wins for a single PR (L3 > L2 > L1); bonus stacks separately with cap
    let basePoints = 0;
    let tier = null;
    for (const label of ['nwoc:L3', 'nwoc:L2', 'nwoc:L1']) {
      if (pr.labels.includes(label)) {
        basePoints = config.points[label] || 0;
        tier = label;
        break;
      }
    }
    const hasBonus = pr.labels.includes('nwoc:bonus');
    if (basePoints === 0 && !hasBonus) continue;

    if (!byUser.has(pr.author)) {
      byUser.set(pr.author, {
        username: pr.author,
        points: 0,
        bonusPoints: 0,
        mergedPRs: 0,
        l1: 0,
        l2: 0,
        l3: 0,
        hasWeek1: false,
        hasWeek2: false,
        strikes: strikeCounts.get(pr.author) || 0,
        disqualified: false,
        badges: [],
      });
    }

    const entry = byUser.get(pr.author);
    entry.points += basePoints;
    if (hasBonus) {
      const allowed = Math.max(0, (config.bonusCap ?? 15) - entry.bonusPoints);
      const add = Math.min(config.points['nwoc:bonus'] || 3, allowed);
      entry.bonusPoints += add;
      entry.points += add;
    }
    if (tier) {
      entry.mergedPRs += 1;
      if (tier === 'nwoc:L1') entry.l1 += 1;
      if (tier === 'nwoc:L2') entry.l2 += 1;
      if (tier === 'nwoc:L3') entry.l3 += 1;
    }
    if (mergedMs < week2Ms) entry.hasWeek1 = true;
    else entry.hasWeek2 = true;
  }

  const contributors = [];
  for (const entry of byUser.values()) {
    entry.disqualified = entry.strikes >= (config.maxStrikes ?? 2);
    if (entry.disqualified) continue;

    const badges = [];
    if (entry.mergedPRs >= 1) badges.push('First PR');
    if (entry.mergedPRs >= 3) badges.push('Code Sprinter');
    if (entry.hasWeek1 && entry.hasWeek2) badges.push('Streak Keeper');
    if (entry.l3 >= 1) badges.push('Deep Builder');
    entry.badges = badges;
    entry.eligible = entry.mergedPRs >= 1 || entry.points >= 10;
    contributors.push(entry);
  }

  contributors.sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.l3 !== a.l3) return b.l3 - a.l3;
    return b.mergedPRs - a.mergedPRs;
  });

  return contributors.map((c, idx) => {
    const rank = idx + 1;
    if (rank <= 3 && c.eligible) c.badges.push('Champion');
    else if (rank <= 15 && c.eligible) c.badges.push('Achiever');
    return { rank, ...c };
  });
}

function renderMarkdown(contributors, updatedAt, totalRepos) {
  const lines = [
    `# ${config.program} Live Leaderboard`,
    '',
    `> Auto-updated every 6 hours by GitHub Actions · Last sync: **${updatedAt}**  `,
    `> Sprint Window: **${config.startDate.slice(0, 10)} – ${config.endDate.slice(0, 10)} (UTC)** · Repos tracked: **${totalRepos}**`,
    '',
  ];

  if (contributors.length === 0) {
    lines.push('_No scored merged PRs yet. Claim an `nwoc:L1` issue and open your first PR!_');
    return lines.join('\n') + '\n';
  }

  lines.push('| Rank | Contributor | Points | Merged PRs | L1 / L2 / L3 | Badges |');
  lines.push('| :---: | :--- | :---: | :---: | :---: | :--- |');
  for (const c of contributors) {
    const badgeStr = c.badges.map((b) => `\`${b}\``).join(' ') || '—';
    lines.push(
      `| **#${c.rank}** | [@${c.username}](https://github.com/${c.username}) | **${c.points}** | ${c.mergedPRs} | ${c.l1} / ${c.l2} / ${c.l3} | ${badgeStr} |`
    );
  }
  lines.push('');
  lines.push('---');
  lines.push('Embed your live badge in your GitHub Profile README:');
  lines.push('```markdown');
  lines.push(
    `![NWoC '27](https://img.shields.io/endpoint?url=https://raw.githubusercontent.com/${config.org}/nwoc-2027/main/badges/YOUR-USERNAME.json)`
  );
  lines.push('```');
  lines.push('');
  return lines.join('\n');
}

function writeBadges(contributors) {
  fs.mkdirSync(BADGES_DIR, { recursive: true });
  for (const c of contributors) {
    const color = c.rank <= 3 ? 'gold' : c.rank <= 15 ? 'blue' : c.eligible ? 'brightgreen' : 'lightgrey';
    const payload = {
      schemaVersion: 1,
      label: "NWoC '27",
      message: `#${c.rank} · ${c.points} pts · ${c.mergedPRs} PR${c.mergedPRs === 1 ? '' : 's'}`,
      color,
    };
    const safeName = c.username.replace(/[^a-zA-Z0-9-]/g, '');
    if (!safeName) continue;
    fs.writeFileSync(path.join(BADGES_DIR, `${safeName}.json`), JSON.stringify(payload, null, 2) + '\n');
  }
}

async function notifyDiscord(contributors) {
  if (!discordWebhook || contributors.length === 0) return;
  const top5 = contributors
    .slice(0, 5)
    .map((c) => `**#${c.rank}** \`@${c.username}\` — **${c.points} pts** (${c.mergedPRs} PRs)`)
    .join('\n');
  const res = await fetch(discordWebhook, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      username: "NWoC '27 Bot",
      embeds: [
        {
          title: "❄️ NWoC '27 Leaderboard Update",
          description: top5,
          color: 0x3b82f6,
          footer: { text: 'Nerds Room • Ship real PRs' },
        },
      ],
    }),
  });
  if (!res.ok) console.warn(`Discord webhook failed: ${res.status}`);
}

async function main() {
  let prs = [];
  let spams = [];
  let totalRepos = 0;

  if (isMock) {
    const mock = getMockData();
    prs = mock.prs;
    spams = mock.spams;
    totalRepos = 2;
  } else {
    if (!token) {
      console.warn('Warning: GH_TOKEN is empty; GitHub API rate limits will be low.');
    }
    const repos = await fetchTargetRepos();
    totalRepos = repos.length;
    console.log(`Tracking ${repos.length} repositories:`, repos);
    for (const repo of repos) {
      const [repoPRs, repoSpams] = await Promise.all([
        fetchRepoMergedPRs(repo),
        fetchRepoSpamIssuesOrPRs(repo),
      ]);
      prs.push(...repoPRs);
      spams.push(...repoSpams);
    }
  }

  const updatedAt = new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC';
  const contributors = computeStandings(prs, spams);
  const totalMergedPRs = contributors.reduce((sum, c) => sum + c.mergedPRs, 0);

  fs.mkdirSync(path.dirname(LEADERBOARD_JSON), { recursive: true });
  fs.writeFileSync(
    LEADERBOARD_JSON,
    JSON.stringify({ program: config.program, updatedAt, totalRepos, totalMergedPRs, contributors }, null, 2) + '\n'
  );
  fs.writeFileSync(LEADERBOARD_MD, renderMarkdown(contributors, updatedAt, totalRepos));
  writeBadges(contributors);

  if (!isMock) {
    await notifyDiscord(contributors);
  }
  console.log(`Updated leaderboard: ${contributors.length} contributors, ${totalMergedPRs} merged PRs.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
