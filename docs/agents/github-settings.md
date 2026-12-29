# GitHub settings

Settings on GitHub that shape how this repo works but aren't in its files. Before planning or walking someone through work that leans on one, check it is still true with the command beside it.

## The org

- **Deploy keys are off** for every repo in `joshuatreeshakespeare`, and the org keeps that policy (`gh api orgs/joshuatreeshakespeare --jq .deploy_keys_enabled_for_repositories`). Anything that needs to write to another repo uses an org-owned GitHub App instead, as Change previews do.
- **The previews App**, `jtsc-website-previews`, can write the contents of `website-previews` and nothing else, and receives no events. Its Client ID is the `PREVIEWS_APP_CLIENT_ID` variable and its private key the `PREVIEWS_APP_PRIVATE_KEY` secret (`gh variable list`, `gh secret list`). Which repos it's installed on shows only in the org's Settings → GitHub Apps, because `gh`'s token can't list an App's installation.
- **The board App**, `jtsc-website-board`, can write the org's projects and this repo's issues (to reopen a revived ticket), read its pull requests, and receives no events (`gh api apps/jtsc-website-board --jq .permissions`). Sync the board mints its token. Its Client ID is the `BOARD_APP_CLIENT_ID` variable and its private key the `BOARD_APP_PRIVATE_KEY` secret.
- **The Website project's built-in rules** are read through the API with `gh api graphql -f query='{organization(login:"joshuatreeshakespeare"){projectV2(number:1){workflows(first:20){nodes{name enabled}}}}}'`, and switched on or off only in the project's ⋯ → Workflows. Sync the board doesn't depend on them: it corrects any card they move within 30 seconds of an event, or at the next 5-minute sweep, and its run summary names `github-project-automation` when one did.

## The repo

- **`Protect main`**, a ruleset, blocks deleting or force-pushing `main` and requires a pull request whose `checks` status passed, with no approvals (`gh api repos/joshuatreeshakespeare/website/rulesets`).
- **Pull requests merge with a merge commit.** Squash and rebase are allowed, but every change since the first commit reached `main` through a merge commit. Merged branches are deleted automatically (`gh api repos/joshuatreeshakespeare/website --jq .delete_branch_on_merge`), so a pull request stacked on another retargets to `main` when the one beneath it merges.
- **Editing a pull request's description re-runs `checks`**, because its Intended changes section lives there. Write the description, including every `Closes #…` line, in one edit instead of several.

## Watching a run

`bun run watch:run <workflow> [commit]` waits for that workflow's run on the commit (HEAD by default) to start, then watches it, exiting nonzero when it fails. It fails after a minute when no run starts, such as for a workflow that the commit's event doesn't trigger. For a pull request's required checks, `gh pr checks <number> --watch --required` does the same.
