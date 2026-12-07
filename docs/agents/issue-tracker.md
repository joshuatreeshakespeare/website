# Issue tracker: GitHub

Issues and specs for this repo live in its GitHub Issues, `joshuatreeshakespeare/website`. Use the `gh` CLI; inside a clone it infers the repo from `git remote -v`.

## Commands

- **Read**: `gh issue view <number> --comments`
- **List**: `gh issue list --label <label>`
- **Create**: `gh issue create --title "..." --type Task --body-file -` with the body in a heredoc. Use `--type Feature` for a spec or an initiative.
- **Comment**: `gh issue comment <number> --body "..."`
- **Label**: `gh issue edit <number> --add-label <label>` or `--remove-label <label>`
- **Close**: `gh issue close <number> --comment "..."`

## Project board

Work is tracked on the org's public [Website project](https://github.com/orgs/joshuatreeshakespeare/projects/1). Every issue in this repo joins it, and its Status says how far along the work is. The triage labels still say who can pick it up.

| Status            | Meaning                                                                  | Moved by                                                                                                                                                                        |
| ----------------- | ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Backlog           | Needs triage, more info, or splitting into tickets                       | GitHub, when an issue joins                                                                                                                                                     |
| Ready             | Labelled `ready-for-agent` or `ready-for-human`                          | Whoever applies the label; GitHub, when an issue reopens                                                                                                                        |
| In progress       | Its draft pull request is open, or a person is working on it             | Sync the board, when the PR opens as a draft or goes back to draft; you, for a human ticket                                                                                     |
| In review         | Its pull request is ready for review                                     | Sync the board, when the PR is marked ready                                                                                                                                     |
| Not done          | Its pull request was closed without merging, and the issue is still open | Sync the board, when the PR closes; reopening the PR moves it back to In progress or In review                                                                                  |
| Ready for release | Merged in a PR that touches the site, waiting for a Release              | Sync the board, when the merge closes the issue                                                                                                                                 |
| Done              | On the Production site, or closed without needing a Release              | Sync the board, when a merge that touches only pipelines or the harness closes it, or it closes as not planned or without a merge; the Release workflow, when it finishes (#32) |

**Sync the board** (`.github/workflows/sync-board.yml`, `bun run sync:board`) moves the tickets a pull request closes, so write the `Closes #…` lines when you open the draft: a pull request without them moves nothing. A PR touches the site when it changes `content/`, `layouts/`, `assets/`, `static/` or `hugo.toml`; the rule judges the whole PR, not each ticket.

Issue types decide the view. A **Task** is a ticket and shows in the Board view, where In progress holds at most two: one agent ticket and one human ticket. A **Feature** is a spec or an initiative and shows in the Roadmap view, with its sub-issues' progress. Every card is a real issue; the board holds no draft items, because they'd bypass the public-repo rule below.

To move a card by hand, such as for a human ticket, look up its item and set its Status:

```sh
item=$(gh api graphql -f query='{repository(owner:"joshuatreeshakespeare",name:"website"){issue(number:<number>){projectItems(first:1){nodes{id}}}}}' --jq '.data.repository.issue.projectItems.nodes[0].id')
gh project item-edit --project-id PVT_kwDOFcaLmc4Bu38y --field-id PVTSSF_lADOFcaLmc4Bu38yzhs6W00 --id "$item" --single-select-option-id <option>
```

Option ids: Backlog `2712a902`, Ready `cbe4a85a`, In progress `4de943f8`, In review `3beb01b0`, Not done `745ee25b`, Ready for release `455a1c68`, Done `200c43b9`. If one fails, `gh project field-list 1 --owner joshuatreeshakespeare --format json` shows the current ids.

## Scope changes

When Ian widens or narrows a ticket mid-session, comment it on the issue at once. The Spec reviewer in `/code-review` reads the issue and its comments, so agreed work isn't reported as scope creep.

## Public repo

Issues are public. Never put a personal email address, the EIN, IRS letters or a subscriber list in an issue or comment.

## When a skill says "publish to the issue tracker"

Create a GitHub issue in this repo.

## When a skill says "fetch the relevant ticket"

Run `gh issue view <number> --comments`.
