# Publish and maintain the purple profile README

This folder replaces the root of the `infinite667/infinite667` profile repository. The README and `preview.html` use the **same generated SVG project cards**, so their project sections match closely. GitHub still controls page width, spacing, and outer typography.

## Publish

1. Review `preview.html` locally.
2. Copy `README.md`, `SETUP.md`, `assets/`, `data/`, `scripts/`, and `.github/` into the root of `infinite667/infinite667`. Commit and push them to its default branch.
3. In that repository, open **Actions → Refresh profile README → Run workflow**. The workflow will then run daily at 05:17 UTC. GitHub may delay scheduled jobs.

The workflow uses GitHub's public repository API and commits changes to the README, preview, language chart, and project card SVGs. It needs **Contents: read and write** workflow permission. If it cannot push, check **Settings → Actions → General → Workflow permissions** and any branch protection rules. A new repository appears after the next scheduled run, or after you manually run the workflow.

## Choose where a repository appears

On the new or existing GitHub repository page, click the gear icon beside **About**, add **one** of these Topics, and save:

| Topic | README section |
| --- | --- |
| `profile-ai-jailbreak` | AI Jailbreaks |
| `profile-game` | Game projects |
| `profile-security` | Security research |
| `profile-system` | Windows & system tools |
| `profile-other` | Other work |

The profile topic takes priority over the script's existing name assignments and keyword guesses. Add only one `profile-*` topic per repository. If there is no profile topic, known repos keep their current section; new repos are placed from their name, description, and ordinary topics. Anything unmatched goes to **Other work**. You can therefore move an existing repo by adding a profile topic without editing this package.

The AI Jailbreaks section is empty in the supplied snapshot. For example, after creating a public repository for that work, add `profile-ai-jailbreak`, then run the workflow. The project card will be generated and linked automatically. Add a clear repository description so the card has useful text.

## Language labels

The chart counts one primary coding language per public project repo. It uses GitHub's language when available. `scripts/language-chart.mjs` supplies checked labels for repos GitHub leaves unclassified: PowerShell for the ConPty one-liner and Batchfile for PhantomMSI's CMD command. Documentation, configuration profiles, and the compiled DLL without published source are labeled by type on their cards and omitted from the coding-language chart. Update these overrides if those repos gain source files.

Private repos do not appear. The `data/public-repos.snapshot.json` file is only for regenerating this offline preview. Run `node scripts/update-readme.mjs --snapshot` to regenerate it. Run `node scripts/update-readme.mjs` with network access to refresh from GitHub immediately.
