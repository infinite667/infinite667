# Set up the graphite and orange profile README

This is an alternate color treatment inspired by PROJECT Renekton's dark armor and orange energy. The graphics are original interface artwork and contain no League of Legends character art. Compare `preview.html` with the first design before choosing which package to publish.

This folder is a replacement for the root of the `infinite667/infinite667` profile repository. `preview.html` is a local visual concept preview; GitHub renders `README.md` with its own typography and table styling.

1. Review `README.md` and open `preview.html` locally to check the design.
2. Copy `README.md`, `assets/`, `data/`, `scripts/`, and `.github/` into the root of `infinite667/infinite667`. Commit and push them to its default branch.
3. In that repository, open **Actions → Refresh profile README → Run workflow** once. The workflow then refreshes daily at 05:17 UTC. GitHub can delay scheduled runs.

The action reads GitHub's public repository API, updates the public and project counts, groups all public non-profile repositories, and refreshes descriptions, languages, order, and the language chart. It commits only when the generated README, preview, or chart changes. It needs the repository's `GITHUB_TOKEN` to have **Contents: read and write** permission. If the workflow cannot push, check **Settings → Actions → General → Workflow permissions** and branch protection rules.

Known projects are assigned to tracks in `scripts/update-readme.mjs`; new repositories are grouped from their name, description, and topics. Add accurate GitHub descriptions and topics to make new projects display well. Private repositories are excluded. The `data/public-repos.snapshot.json` file is only the offline snapshot used to produce this preview.

The AI Jailbreaks section appears above Other work. It stays empty until a public repository has a matching name, description, or topic such as `jailbreak` or `prompt-injection`, or you add its exact name to the `aiJailbreaks` set in the script.

The language chart counts one primary coding language per public project repository. GitHub's language is used when available. The `scripts/language-chart.mjs` file supplies checked labels for repositories GitHub leaves unclassified: PowerShell for the ConPty one-liner and Batchfile for the PhantomMSI CMD command. Documentation, configuration profiles and the compiled DLL without published source are labeled by type in the tables and omitted from coding-language totals. Update these overrides if those repositories gain source files.

To regenerate the supplied offline preview, run `node scripts/update-readme.mjs --snapshot`. To refresh from GitHub immediately, run `node scripts/update-readme.mjs` in an environment with network access.
