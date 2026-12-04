import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { effectiveLanguage, makeLanguageChart } from './language-chart.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const owner = 'infinite667';
const useSnapshot = process.argv.includes('--snapshot');
const snapshot = JSON.parse(await fs.readFile(path.join(root, 'data/public-repos.snapshot.json'), 'utf8'));
const theme = JSON.parse(await fs.readFile(path.join(root, 'data/theme.json'), 'utf8'));
const escapeXml = value => String(value ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&apos;');

// One profile-* topic is the user's explicit choice. It beats the older name list and keyword guesses.
const topicToGroup = new Map([
  ['profile-ai-jailbreak', 'aiJailbreaks'],
  ['profile-game', 'games'],
  ['profile-security', 'security'],
  ['profile-system', 'systems'],
  ['profile-other', 'other']
]);
const namedGroups = {
  security: new Set(['Sinfi', 'DarkusSurf', 'RedEyeMap', 'Rogue-Cat', 'ConPty-Shell-One-Liner', 'Notepad-RCE-via-Command-Injection', 'ThreatScope', 'PhantomMSI']),
  games: new Set(['Helios-CS2', 'SinSquad-CS1.6', 'Darkus-CS1.6']),
  systems: new Set(['win-amd-tweaks', 'quietOS', 'win-TakeOwnership', 'win-power-tweaks', 'win-nvidia-tweaks'])
};
const descriptions = new Map(snapshot.map(repo => [repo.name, repo.description]));

async function liveRepos() {
  const all = [];
  for (let page = 1; ; page++) {
    const response = await fetch(`https://api.github.com/users/${owner}/repos?per_page=100&page=${page}&type=owner&sort=updated`, {
      headers: {
        Accept: 'application/vnd.github+json',
        'User-Agent': 'infinite667-profile-readme',
        ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {})
      }
    });
    if (!response.ok) throw new Error(`GitHub API failed: ${response.status} ${response.statusText}`);
    const batch = await response.json();
    if (!Array.isArray(batch)) throw new Error('Unexpected GitHub API response');
    all.push(...batch);
    if (batch.length < 100) break;
  }
  return all;
}

const repos = (useSnapshot ? snapshot : await liveRepos())
  .filter(repo => !repo.private)
  .sort((a, b) => Date.parse(b.updated_at) - Date.parse(a.updated_at));
if (!repos.length) throw new Error('No public repositories returned; README left unchanged');

function groupFor(repo) {
  const topics = (repo.topics || []).map(topic => topic.toLowerCase());
  for (const [topic, group] of topicToGroup) if (topics.includes(topic)) return group;
  for (const [group, names] of Object.entries(namedGroups)) if (names.has(repo.name)) return group;
  const hints = [repo.name, repo.description, ...topics].filter(Boolean).join(' ');
  if (/\b(jailbreaks?|prompt.injection|llm.red.team|ai.safety)\b/i.test(hints)) return 'aiJailbreaks';
  if (/\b(game|gaming|counter.strike|cs[12](?:\.6)?|cheat)\b/i.test(hints)) return 'games';
  if (/\b(security|cyber|threat|malware|nmap|wi.fi|exploit|rce|vulnerability|red.team|blue.team)\b/i.test(hints)) return 'security';
  if (/\b(windows|powershell|tweaks?|performance|system|nvidia|amd)\b/i.test(hints)) return 'systems';
  return 'other';
}

const projects = repos.filter(repo => repo.name !== owner);
const groups = Object.fromEntries(['security', 'games', 'systems', 'aiJailbreaks', 'other'].map(key => [key, []]));
for (const repo of projects) groups[groupFor(repo)].push(repo);
const date = useSnapshot ? '4 December 2026' : new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date());
const url = repo => `https://github.com/${owner}/${encodeURIComponent(repo.name)}`;
const description = repo => (!useSnapshot && repo.description?.trim()) || descriptions.get(repo.name) || repo.description || 'Open the repository for details.';
const descriptionWithoutTerminalMark = repo => description(repo).replace(/[.!?]+$/, '');
const assetName = repo => `${repo.name.toLowerCase().replace(/[^a-z0-9_.-]/g, '-')}.svg`;
const cardPath = repo => `assets/repos/${assetName(repo)}`;

function wrapText(value, limit = 54) {
  const words = String(value).replace(/\s+/g, ' ').trim().split(' ');
  const lines = [''];
  for (const word of words) {
    const index = lines.length - 1;
    const next = lines[index] ? `${lines[index]} ${word}` : word;
    if (next.length <= limit) lines[index] = next;
    else if (lines.length < 2) lines.push(word);
    else { lines[index] = `${lines[index].slice(0, limit - 1).trimEnd()}…`; break; }
  }
  return lines;
}

function cardSvg(repo, group, index) {
  const accent = theme[group];
  const titleSize = repo.name.length > 31 ? 17 : repo.name.length > 24 ? 20 : 25;
  const title = escapeXml(repo.name);
  const lines = wrapText(description(repo)).map(escapeXml);
  const label = escapeXml(effectiveLanguage(repo));
  const caption = group === 'aiJailbreaks' ? 'AI JAILBREAKS' : group === 'games' ? 'GAME PROJECTS' : group === 'systems' ? 'SYSTEM TOOLS' : group === 'security' ? 'SECURITY' : 'OTHER WORK';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="490" height="158" viewBox="0 0 490 158" role="img" aria-labelledby="title desc"><title id="title">${title}</title><desc id="desc">${escapeXml(descriptionWithoutTerminalMark(repo))}. ${label}.</desc><defs><linearGradient id="bg" x2="1" y2="1"><stop stop-color="${theme.panel}"/><stop offset="1" stop-color="${theme.background}"/></linearGradient><clipPath id="clip"><path d="M14 1H476L489 14V144L476 157H14L1 144V14Z"/></clipPath></defs><path d="M14 1H476L489 14V144L476 157H14L1 144V14Z" fill="url(#bg)" stroke="${theme.border}" stroke-width="1.5"/><g clip-path="url(#clip)"><path d="M342 0 252 158M410 0 320 158M478 0 388 158" stroke="${accent}" opacity=".07" stroke-width="22"/><path d="M0 0h110l-22 5H0zM490 158H374l22-5h94z" fill="${accent}"/><path d="M18 119h454" stroke="${theme.border}" stroke-opacity=".25"/><g font-family="Segoe UI,Arial,sans-serif"><text x="20" y="25" font-size="11" font-weight="700" letter-spacing="2" fill="${accent}">${caption} / ${String(index + 1).padStart(2, '0')}</text><text x="20" y="59" font-size="${titleSize}" font-weight="750" fill="${theme.text}">${title}</text><text x="20" y="85" font-size="14" fill="${theme.muted}">${lines[0] || ''}</text><text x="20" y="104" font-size="14" fill="${theme.muted}">${lines[1] || ''}</text><text x="20" y="142" font-size="11" font-weight="700" letter-spacing="1" fill="${accent}">${label.toUpperCase()}</text><text x="452" y="143" font-size="21" font-weight="700" fill="${theme.text}">↗</text></g></g></svg>`;
}

const cardsDir = path.join(root, 'assets/repos');
await fs.mkdir(cardsDir, { recursive: true });
const wanted = new Set();
for (const [group, list] of Object.entries(groups)) {
  for (const [index, repo] of list.entries()) {
    const filename = assetName(repo);
    wanted.add(filename);
    await fs.writeFile(path.join(cardsDir, filename), cardSvg(repo, group, index), 'utf8');
  }
}
for (const filename of await fs.readdir(cardsDir)) {
  if (filename.endsWith('.svg') && !wanted.has(filename)) await fs.unlink(path.join(cardsDir, filename));
}

const chart = makeLanguageChart(repos, owner, {
  background: theme.panel, track: theme.track, text: theme.text,
  muted: theme.muted, colors: theme.colors, border: theme.border
});
await fs.writeFile(path.join(root, 'assets/languages.svg'), chart.svg, 'utf8');

const cardTags = list => list.map(repo => `<a href="${url(repo)}"><img src="${cardPath(repo)}" alt="${escapeXml(repo.name)} — ${escapeXml(descriptionWithoutTerminalMark(repo))}. ${escapeXml(effectiveLanguage(repo))}" width="49%"/></a>`).join('\n');
const empty = key => `<p><em>${key === 'aiJailbreaks' ? 'No public AI jailbreak projects yet. Add the profile-ai-jailbreak topic to a repository to place it here.' : 'No public projects in this section yet.'}</em></p>`;
const section = (title, key, art) => `## ${title}\n\n<img src="assets/${art}.svg" alt="${title}" width="100%"/>\n\n${groups[key].length ? `<div align="center">\n${cardTags(groups[key])}\n</div>` : empty(key)}\n`;

const readme = `<!-- Generated by scripts/update-readme.mjs. See SETUP.md to choose a section with GitHub Topics. -->
<div align="center">
  <img src="assets/hero.svg" alt="Murat Mehmeti — security research, Windows tooling and game projects" width="100%"/>
  <p><strong>${repos.length} public repositories · ${projects.length} project repositories · Updated ${date}</strong></p>
  <p><a href="#languages-i-build-with">Languages</a> · <a href="#security-research">Security</a> · <a href="#game-projects">Games</a> · <a href="#windows--system-tools">System tools</a> · <a href="#ai-jailbreaks">AI Jailbreaks</a> · <a href="#other-work">Other work</a> · <a href="https://github.com/${owner}?tab=repositories">All repositories</a></p>
</div>

I build and document security research, Windows tools and game projects. This profile maps my public work and refreshes daily from GitHub.

## Languages I build with

<img src="assets/languages.svg" alt="${chart.summary}" width="100%"/>

One primary coding language per project repository. Documentation, configuration profiles and unpublished binaries are shown by type on their cards and omitted from the graph.

${section('Security research', 'security', 'section-security')}
<small>Research covers offensive and defensive ideas. See each repository for its actual scope and status.</small>

${section('Game projects', 'games', 'section-games')}
${section('Windows & system tools', 'systems', 'section-systems')}
${section('AI Jailbreaks', 'aiJailbreaks', 'section-ai')}
## Other work

${groups.other.length ? `<div align="center">\n${cardTags(groups.other)}\n</div>` : empty('other')}

---

<div align="center"><sub>Last repository refresh: ${date} · <a href="https://github.com/${owner}?tab=repositories">Browse all public repositories ↗</a></sub></div>
`;
await fs.writeFile(path.join(root, 'README.md'), readme, 'utf8');

const previewSection = (title, key, art) => `<section id="${key}"><img class="section-art" src="assets/${art}.svg" alt="${title}">${groups[key].length ? `<div class="repo-grid">${cardTags(groups[key])}</div>` : empty(key)}</section>`;
const preview = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>infinite667 README preview</title><style>
:root{color-scheme:dark;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;background:${theme.background};color:${theme.text}}*{box-sizing:border-box}body{margin:0}.readme{max-width:1010px;margin:24px auto;padding:24px;border:1px solid ${theme.border};border-radius:8px}.github-label{font-size:14px;color:${theme.muted};border-bottom:1px solid ${theme.border};padding-bottom:14px;margin-bottom:20px}.hero,.section-art,.language-chart{display:block;width:100%}.metrics{text-align:center;font-weight:700;margin:18px 0}.nav{text-align:center;margin:0 0 22px}.nav a,.footer a{color:${theme.colors[1]};text-decoration:none}.intro{color:${theme.muted};line-height:1.6}h2{font-size:24px;border-bottom:1px solid ${theme.border};padding-bottom:8px;margin-top:35px}.repo-grid{text-align:center;margin-top:13px}.repo-grid img{width:49%;vertical-align:top;margin-bottom:7px}.repo-grid a{text-decoration:none}.section-art{margin-top:26px}.footer{text-align:center;color:${theme.muted};font-size:12px;border-top:1px solid ${theme.border};margin-top:35px;padding:22px}.note{font-size:13px;color:${theme.muted}}@media(max-width:650px){.readme{margin:0;padding:12px;border:0}.repo-grid img{width:100%}.nav{line-height:1.9}}
</style></head><body><main class="readme"><div class="github-label">infinite667 / README.md — local layout preview</div><img class="hero" src="assets/hero.svg" alt="Murat Mehmeti profile banner"><p class="metrics">${repos.length} public repositories · ${projects.length} project repositories · Updated ${date}</p><nav class="nav"><a href="#languages">Languages</a> · <a href="#security">Security</a> · <a href="#games">Games</a> · <a href="#systems">System tools</a> · <a href="#aiJailbreaks">AI Jailbreaks</a> · <a href="#other">Other work</a></nav><p class="intro">I build and document security research, Windows tools and game projects. This profile maps my public work and refreshes daily from GitHub.</p><section id="languages"><h2>Languages I build with</h2><img class="language-chart" src="assets/languages.svg" alt="${escapeXml(chart.summary)}"><p class="note">One primary coding language per project repository. Documentation, configuration profiles and unpublished binaries are shown by type on their cards and omitted from the graph.</p></section>${previewSection('Security research', 'security', 'section-security')}<p class="note">Research covers offensive and defensive ideas. See each repository for its actual scope and status.</p>${previewSection('Game projects', 'games', 'section-games')}${previewSection('Windows & system tools', 'systems', 'section-systems')}${previewSection('AI Jailbreaks', 'aiJailbreaks', 'section-ai')}<section id="other"><h2>Other work</h2>${groups.other.length ? `<div class="repo-grid">${cardTags(groups.other)}</div>` : empty('other')}</section><div class="footer">Last repository refresh: ${date} · <a href="https://github.com/${owner}?tab=repositories">Browse all public repositories ↗</a></div></main></body></html>`;
await fs.writeFile(path.join(root, 'preview.html'), preview, 'utf8');
console.log(`Generated ${projects.length} matching README and preview cards from ${repos.length} public repositories.`);
