# Publish and maintain the purple profile README

This folder replaces the root of the `infinite667/infinite667` profile repository. The README and `preview.html` use the **same generated SVG project cards**, so their project sections match closely. GitHub still controls page width, spacing, and outer typography.

## Publish

1. Review `preview.html` locally.
2. Copy `README.md`, `SETUP.md`, `assets/`, `data/`, `scripts/`, and `.github/` into the root of `infinite667/infinite667`. Commit and push them to its default branch.
3. **Check that `.github/workflows/refresh-readme.yml` is present on the `main` branch.** GitHub Actions will show **Refresh profile README** only after that file is committed. The commit that adds it triggers the first refresh. You can also open **Actions → Refresh profile README → Run workflow**.

If `.github/` was skipped while uploading folders, use GitHub's **Add file → Create new file** in `infinite667/infinite667`. Enter `.github/workflows/refresh-readme.yml` as the new file name, paste the contents of the supplied workflow file, and commit it to `main`. GitHub's file name field can create the nested directories.

The workflow uses GitHub's public repository API and commits changes to the README, preview, language chart, and project card SVGs. It needs **Contents: read and write** workflow permission. If it cannot push, check **Settings → Actions → General → Workflow permissions** and any branch protection rules. It checks for changes every 15 minutes at minutes 7, 22, 37, and 52 UTC; GitHub can delay scheduled jobs. Changes to this profile repository also trigger a refresh on push. Changes in other repositories are picked up by the next scheduled check unless you manually run the workflow. A cross-repository event can trigger `repository_dispatch`, but that requires separate authenticated setup in each source repo or a GitHub App.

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

The supplied snapshot includes `FreeBuff-JB` with the `profile-ai-jailbreak` topic. Once the workflow exists in the profile repository and runs, its card will appear under AI Jailbreaks. Add a clear repository description so the card has useful text.

## Language labels

The chart counts one primary coding language per public project repo. It uses GitHub's language when available. `scripts/language-chart.mjs` supplies checked labels for repos GitHub leaves unclassified: PowerShell for the ConPty one-liner and Batchfile for PhantomMSI's CMD command. Documentation, configuration profiles, and the compiled DLL without published source are labeled by type on their cards and omitted from the coding-language chart. Update these overrides if those repos gain source files.

Private repos do not appear. The `data/public-repos.snapshot.json` file is only for regenerating this offline preview. Run `node scripts/update-readme.mjs --snapshot` to regenerate it. Run `node scripts/update-readme.mjs` with network access to refresh from GitHub immediately.
