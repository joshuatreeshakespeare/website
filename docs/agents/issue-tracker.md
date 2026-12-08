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

Sync the board (`.github/workflows/sync-board.yml`, `bun run sync:board`) works out each card's Status from the ticket's state in GitHub and corrects any card that differs, whoever moved it, except where a person's Drag is a request the rules allow (below). It runs on pull request and issue events, including edits, again 30 seconds later, and as a Sweep of every card every 5 minutes. Each run's summary lists its corrections with who last set the card. `bun run sync:board all --dry-run` lists them without making them. The decision is `docs/adr/0004-board-status-derived-from-the-repo.md`.

The first rule that matches a ticket sets its Status:

| Ticket                                                                                    | Status                                     |
| ----------------------------------------------------------------------------------------- | ------------------------------------------ |
| Labelled `moves-manually`                                                                 | left alone                                 |
| Closed as not planned or duplicate                                                        | Not done                                   |
| Closed by a merged PR that touches the site                                               | Ready for release, until a Release (#32)   |
| Closed any other way                                                                      | Done                                       |
| Open, and a person dragged it to Not done                                                 | closed as not planned                      |
| Open, with an open linked PR that's ready for review                                      | In review                                  |
| Open, with an open linked draft PR                                                        | In progress                                |
| Open, with open sub-issues                                                                | the least advanced open sub-issue's Status |
| Open, with a linked PR closed without merging (not before the last Revival)               | Not done                                   |
| Open, labelled `ready-for-agent` or `ready-for-human`, a person dragged it to In progress | In progress (a Claim)                      |
| Open, labelled `ready-for-agent` or `ready-for-human`                                     | Ready                                      |
| Open, any other                                                                           | Backlog                                    |

A PR touches the site when it changes `content/`, `layouts/`, `assets/`, `static/` or `hugo.toml`; the rule judges the whole PR, not each ticket. Least advanced runs Not done, Backlog, Ready, In progress, In review, Ready for release, Done. A PR links to a ticket through its `Closes #…` lines, so write them when you open the draft.

**Steering the board by hand.** Dragging a card is a request where the rules allow it:

- Drag an open ticket to Not done and the sync closes it as not planned. Drag it out of Not done, or reopen a ticket closed as not planned or duplicate, and the sync revives it: it reopens the ticket, adds the `revived` label and comments "Revived by @you". Don't add `revived` by hand. A reopen revives only when it came after the sync last set the card.
- Drag a `ready-for-agent` or `ready-for-human` ticket to In progress before a PR exists to claim it. An unlabelled ticket dragged there goes back to Backlog.
- Label a ticket `moves-manually` and the rules leave it alone. Its card and its issue status follow whichever you changed last, and a close by a merged PR or commit moves no card and doesn't reopen the ticket, so you can check the work before moving it to Done.
- A draft card is Backlog; one dragged to Not done is archived. The board holds none today.

**Issue status.** Each open ticket's issue status follows its card: Backlog, Ready (Todo), In progress, In review. Changing the issue status moves the card the same way. Done and Ready for release both show Done, Not done shows Not planned (Duplicate counts as Not done), and a closed ticket's issue status is left to GitHub.

**Reviving a defective ticket.** When a ticket fixes a defect another ticket left, file it as that ticket's sub-issue. The sync reopens the closed ticket with a comment naming its fix, and the revived ticket follows its fix through the board. The fix's pull request closes both (`Closes #<fix>` and `Closes #<revived>`). The sync closes the revived ticket again once its sub-issues are all closed. A ticket closed as not planned or duplicate is never reopened this way.

**Project rules.** The project keeps only the built-in rules that set no Status: Auto-add to project, Auto-add sub-issues to project and Auto-archive items. `gh api graphql` reads them through `organization.projectV2.workflows`. Any other rule fights the sync and makes cards jitter.

Issue types decide the view. A **Task** is a ticket and shows in the Board view, where In progress holds at most two: one agent ticket and one human ticket. A **Feature** is a spec or an initiative and shows in the Roadmap view, with its sub-issues' progress. Every card is a real issue; the board holds no draft items, because they'd bypass the public-repo rule below.

To claim a human ticket you're working on from a terminal, set its card to In progress:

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
