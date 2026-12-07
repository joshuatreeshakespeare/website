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

Sync the board (`.github/workflows/sync-board.yml`, `bun run sync:board`) works out each card's Status from the ticket's state in GitHub and corrects any card that differs, whoever moved it. It runs on pull request and issue events, again 30 seconds later, and as a sweep of every card every 15 minutes. Each run's summary lists its corrections with who last set the card. `bun run sync:board all --dry-run` lists them without making them.

The first rule that matches a ticket sets its Status:

| Ticket                                                | Status                                     |
| ----------------------------------------------------- | ------------------------------------------ |
| Closed as not planned or duplicate                    | Not done                                   |
| Closed by a merged PR that touches the site           | Ready for release, until a Release (#32)   |
| Closed any other way                                  | Done                                       |
| Open, with an open linked PR that's ready for review  | In review                                  |
| Open, with an open linked draft PR                    | In progress                                |
| Open, with open sub-issues                            | the least advanced open sub-issue's Status |
| Open, with a linked PR closed without merging         | Not done                                   |
| Open, and a person set it In progress                 | left In progress                           |
| Open, labelled `ready-for-agent` or `ready-for-human` | Ready                                      |
| Open, any other                                       | Backlog                                    |

A PR touches the site when it changes `content/`, `layouts/`, `assets/`, `static/` or `hugo.toml`; the rule judges the whole PR, not each ticket. Least advanced runs Not done, Backlog, Ready, In progress, In review, Ready for release, Done. A PR links to a ticket through its `Closes #…` lines, so write them when you open the draft.

**Reviving a defective ticket.** When a ticket fixes a defect another ticket left, file it as that ticket's sub-issue. The sync reopens the closed ticket with a comment naming its fix, and the revived ticket follows its fix through the board. The fix's pull request closes both (`Closes #<fix>` and `Closes #<revived>`).

Issue types decide the view. A **Task** is a ticket and shows in the Board view, where In progress holds at most two: one agent ticket and one human ticket. A **Feature** is a spec or an initiative and shows in the Roadmap view, with its sub-issues' progress. Every card is a real issue; the board holds no draft items, because they'd bypass the public-repo rule below.

The only card to move by hand is a human ticket you're working on, to In progress:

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
