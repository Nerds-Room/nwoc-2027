import fs from 'node:fs';
import path from 'node:path';

const ORG = 'Nerds-Room';
const TOKEN = process.env.GITHUB_TOKEN || '';
const root = path.resolve(import.meta.dirname, '..');

const headers = {
  Accept: 'application/vnd.github+json',
  'User-Agent': 'nerds-room-tracker',
  ...(TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}),
};

async function ghJson(url) {
  const res = await fetch(url, { headers });
  if (!res.ok) {
    throw new Error(`GitHub API ${res.status} for ${url}`);
  }
  return res.json();
}

function simplifyCommitMessage(rawMessage) {
  const firstLine = (rawMessage || '').split('\n')[0].trim();
  const match = firstLine.match(/^([a-zA-Z]+)(\([^)]*\))?:\s*(.+)$/);
  if (!match) {
    return { type: 'Update', summary: firstLine || 'Updated repository files' };
  }
  const prefix = match[1].toLowerCase();
  const body = match[3].trim();
  const labels = {
    feat: 'New Feature',
    fix: 'Bug Fix',
    docs: 'Docs Update',
    seo: 'SEO & Search',
    chore: 'Maintenance',
    refactor: 'Code Cleanup',
    ci: 'Automation',
    style: 'Design Polish',
  };
  const label = labels[prefix] || 'Update';
  const capitalized = body.charAt(0).toUpperCase() + body.slice(1);
  return { type: label, summary: capitalized };
}

function formatIst(iso) {
  if (!iso) return 'N/A';
  const d = new Date(iso);
  return d.toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }) + ' IST';
}

async function main() {
  const repos = await ghJson(`https://api.github.com/orgs/${ORG}/repos?type=public&per_page=50&sort=updated`);

  const allCommits = [];
  const openTasks = [];

  for (const repo of repos) {
    const repoName = repo.name;
    try {
      const commits = await ghJson(
        `https://api.github.com/repos/${ORG}/${repoName}/commits?per_page=15`
      );
      for (const c of commits) {
        const msg = c.commit?.message || '';
        if (msg.startsWith('chore: update activity tracker')) continue;
        const { type, summary } = simplifyCommitMessage(msg);
        const authorName = c.commit?.author?.name || c.author?.login || 'Contributor';
        const authorLogin = c.author?.login;
        const who = authorLogin ? `[@${authorLogin}](https://github.com/${authorLogin})` : authorName;
        const dateIso = c.commit?.author?.date || '';
        allCommits.push({
          repo: repoName,
          sha: c.sha?.slice(0, 7) || '',
          url: c.html_url || `https://github.com/${ORG}/${repoName}`,
          who,
          type,
          summary,
          dateIso,
          dateMs: dateIso ? new Date(dateIso).getTime() : 0,
        });
      }
    } catch (err) {
      console.warn(`Skipping commits for ${repoName}: ${err.message}`);
    }

    try {
      const issues = await ghJson(
        `https://api.github.com/repos/${ORG}/${repoName}/issues?state=open&per_page=30`
      );
      for (const issue of issues) {
        if (issue.pull_request) continue;
        const labels = (issue.labels || []).map((l) => l.name);
        const assignee = issue.assignee?.login
          ? `[@${issue.assignee.login}](https://github.com/${issue.assignee.login})`
          : 'Unclaimed';
        openTasks.push({
          repo: repoName,
          number: issue.number,
          title: issue.title,
          url: issue.html_url,
          labels: labels.length ? labels.map((l) => `\`${l}\``).join(', ') : 'General',
          assignee,
        });
      }
    } catch (err) {
      console.warn(`Skipping issues for ${repoName}: ${err.message}`);
    }
  }

  allCommits.sort((a, b) => b.dateMs - a.dateMs);
  const recentCommits = allCommits.slice(0, 35);

  const nowIst = formatIst(new Date().toISOString());

  const lines = [
    '<div align="center">',
    '',
    '# Nerds Room - Simple Activity & Task Tracker',
    '',
    '**Plain-English log of who committed what, when it happened, and which tasks are open across `Nerds-Room`.**',
    '',
    `<sub>Auto-updated every 6 hours · Last refreshed: **${nowIst}** · [Back to NWoC '27 Hub](./README.md)</sub>`,
    '',
    '</div>',
    '',
    '---',
    '',
    '## 1. Open Tasks (Ready to Claim)',
    '',
  ];

  if (openTasks.length === 0) {
    lines.push(
      '_No open GitHub issues yet. Maintainers can create tasks using the `NWoC Task` issue template in any repository._',
      ''
    );
  } else {
    lines.push('| Repo | Task | Labels | Status / Owner |');
    lines.push('| :--- | :--- | :--- | :--- |');
    for (const t of openTasks) {
      lines.push(`| \`${t.repo}\` | [#${t.number} ${t.title}](${t.url}) | ${t.labels} | ${t.assignee} |`);
    }
    lines.push('');
  }

  lines.push(
    '---',
    '',
    '## 2. Recent Changes (In Simple Words)',
    '',
    '| Date (IST) | Who | Project | Type | What Changed | Commit |',
    '| :--- | :--- | :--- | :--- | :--- | :---: |'
  );

  for (const c of recentCommits) {
    const safeSummary = c.summary.replace(/\|/g, '-');
    lines.push(
      `| ${formatIst(c.dateIso)} | ${c.who} | [\`${c.repo}\`](https://github.com/${ORG}/${c.repo}) | **${c.type}** | ${safeSummary} | [\`${c.sha}\`](${c.url}) |`
    );
  }

  lines.push('');

  fs.writeFileSync(path.join(root, 'TRACKER.md'), lines.join('\n'), 'utf8');
  console.log(`Generated TRACKER.md with ${openTasks.length} open task(s) and ${recentCommits.length} recent commit(s).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
