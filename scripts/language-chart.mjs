const overrides = new Map([
  ['ConPty-Shell-One-Liner', 'PowerShell'],
  ['PhantomMSI', 'Batchfile'],
  ['FreeBuff-JB', 'Prompt package (AGENTS.md)'],
  ['Notepad-RCE-via-Command-Injection', 'Documentation'],
  ['win-power-tweaks', 'Power plan (.pow)'],
  ['win-nvidia-tweaks', 'NVIDIA profile (.nip)'],
  ['Darkus-CS1.6', 'Compiled DLL (source unavailable)']
]);
const nonCodeLabels = new Set(['Documentation', 'Prompt package (AGENTS.md)', 'Power plan (.pow)', 'NVIDIA profile (.nip)', 'Compiled DLL (source unavailable)', 'Unclassified', 'Not specified']);
const xml = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

export function effectiveLanguage(repo) {
  if (repo.language && repo.language !== 'Other') return repo.language;
  return overrides.get(repo.name) || (repo.language === 'Other' ? 'Unclassified' : 'Not specified');
}

export function makeLanguageChart(repos, owner, theme) {
  const projects = repos.filter(repo => repo.name !== owner);
  const counts = new Map();
  for (const repo of projects) {
    const language = effectiveLanguage(repo);
    if (!nonCodeLabels.has(language)) counts.set(language, (counts.get(language) || 0) + 1);
  }
  const rows = [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const coded = rows.reduce((sum, [, count]) => sum + count, 0);
  const excluded = projects.length - coded;
  const height = 162 + rows.length * 48;
  const max = Math.max(1, ...rows.map(([, count]) => count));
  const bars = rows.map(([language, count], index) => {
    const y = 122 + index * 48;
    const width = Math.round(680 * count / max);
    const color = theme.colors[index % theme.colors.length];
    return `<text x="34" y="${y + 19}" fill="${theme.text}" font-size="20" font-weight="650">${xml(language)}</text><rect x="300" y="${y}" width="700" height="27" rx="5" fill="${theme.track}"/><rect x="300" y="${y}" width="${width}" height="27" rx="5" fill="${color}"/><text x="1046" y="${y + 20}" fill="${color}" font-size="20" font-weight="700">${count}</text>`;
  }).join('');
  const summary = `Primary languages across ${coded} of ${projects.length} public project repositories; ${excluded} unclassified, documentation, profile or binary repositories excluded.`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="${height}" viewBox="0 0 1200 ${height}" role="img" aria-labelledby="chart-title chart-desc"><title id="chart-title">Languages I build with</title><desc id="chart-desc">${xml(summary)} ${rows.map(([lang, count]) => `${lang}: ${count}`).join('; ')}.</desc><rect x="1" y="1" width="1198" height="${height - 2}" rx="17" fill="${theme.background}" stroke="${theme.border || theme.colors[0]}" stroke-width="1.5"/><path d="M0 0h12v${height}H0z" fill="${theme.colors[0]}"/><path d="M850 0 710 ${height}M1000 0 860 ${height}M1150 0 1010 ${height}" stroke="${theme.colors[0]}" stroke-opacity=".07" stroke-width="28"/><g font-family="Segoe UI,Arial,sans-serif"><text x="34" y="46" fill="${theme.colors[0]}" font-size="14" font-weight="700" letter-spacing="3">REPOSITORY LANGUAGE MAP</text><text x="34" y="83" fill="${theme.text}" font-size="29" font-weight="750">Languages I build with</text>${bars}<text x="34" y="${height - 20}" fill="${theme.muted}" font-size="14">${coded} coded projects · ${excluded} unclassified or non-code projects · One primary language per repository</text></g></svg>`;
  return { svg, summary, counts: Object.fromEntries(rows), coded, excluded };
}
