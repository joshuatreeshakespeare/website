# Issue tracker: GitHub

Issues and specs for this repo live in its GitHub Issues, `joshuatreeshakespeare/website`. Use the `gh` CLI; inside a clone it infers the repo from `git remote -v`.

## Commands

- **Read**: `gh issue view <number> --comments`
- **List**: `gh issue list --label <label>`
- **Create**: `gh issue create --title "..." --body-file -` with the body in a heredoc
- **Comment**: `gh issue comment <number> --body "..."`
- **Label**: `gh issue edit <number> --add-label <label>` or `--remove-label <label>`
- **Close**: `gh issue close <number> --comment "..."`

## Scope changes

When Ian widens or narrows a ticket mid-session, comment it on the issue at once. The Spec reviewer in `/code-review` reads the issue and its comments, so agreed work isn't reported as scope creep.

## Public repo

Issues are public. Never put a personal email address, the EIN, IRS letters or a subscriber list in an issue or comment.

## When a skill says "publish to the issue tracker"

Create a GitHub issue in this repo.

## When a skill says "fetch the relevant ticket"

Run `gh issue view <number> --comments`.
