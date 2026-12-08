# Board status is derived from the repo

A card's Status on the Website project is derived from the repo by a fixed list of rules, first match wins, and only Sync the board (`bun run sync:board`) sets it. It runs as the `jtsc-website-board` App, so a card's last Status change by anyone else is a person's Drag. Every rule lives in one pure planner, `planBoard`, which takes one snapshot of the tickets and returns planned changes; the shell reads the snapshot through `gh`, applies the changes and writes the summary. A new rule is a new test at the planner. The same sync runs on the dev-waymark board in the Pragmint org (its decision 0007), and the two boards are meant to behave alike. The differences are JTSC's Ready for release column and its closed-ticket rules.

## The rules

The first rule that matches sets the Status:

1. A ticket labelled `moves-manually` is left alone, except that its card follows a change to its issue status.
2. Closed as not planned or duplicate: Not done.
3. Closed by a merged PR that touches the site: Ready for release, until a Release.
4. Closed any other way: Done.
5. Open and dragged to Not done by a person: closed as not planned.
6. Open with an open PR that is ready for review: In review.
7. Open with an open draft PR: In progress.
8. Open with open sub-issues: the least advanced of their Statuses.
9. Open with a linked PR closed without merging, ignoring PRs closed before the last Revival: Not done.
10. Labelled `ready-for-agent` or `ready-for-human` and dragged to In progress by a person (a Claim): In progress.
11. Labelled `ready-for-agent` or `ready-for-human`: Ready.
12. Anything else, draft cards included: Backlog.

A ticket closed as completed with open sub-issues is reopened with a comment naming them, and closed again once they have all closed, unless a person has reopened it or dragged its card since. One closed as not planned or duplicate stays closed, at Not done.

## Drags, Claims and Revival

A Drag counts only if it is later than whatever it would undo. Dragging an open ticket to Not done closes it as not planned. A Revival happens when a person drags a ticket out of Not done, or reopens one closed as not planned or duplicate: the sync reopens it, adds the `revived` label and comments "Revived by @who". A reopen counts only if it came after the sync last set the card, so reopens from before the sync existed revive nothing. The revival time is when `revived` was last added, and PRs closed before it no longer count against the ticket. A Claim keeps a ready ticket at In progress before a PR exists; an unlabelled ticket dragged there goes back to Backlog. A draft card is Backlog unless a person put it elsewhere, and one dragged to Not done is archived.

## The issue status mirror

Each open ticket's issue status follows its card: Backlog to Backlog, Ready to Todo, In progress to In progress, In review to In review. Done and Ready for release both show Done, so a Done status never counts as a Drag out of Ready for release. Not done shows Not planned, and Duplicate counts as Not done. A person's change to the issue status counts as a Drag to the matching column. A closed ticket's issue status is left to GitHub, and an open ticket at Not done keeps its status. A `moves-manually` ticket follows whichever of card and issue status changed last, closing or reopening with it, and a close by a merged PR or commit moves no card and sets no issue status, so the ticket stays closed and its card stays put until a person moves the card or changes the issue status, which lets the work be checked before it is moved to Done. GitHub records no event for a status change, so the sync treats an issue updated after the last item on its timeline and its last edit as having had its status changed then.

## Considered Options

- **GitHub's built-in project workflows**: each moves a card only on the event it watches, so cards drift, and nothing derives a Status from linked PRs, sub-issues or labels. Eight of them set a Status or close issues and are switched off; only auto-add, auto-add sub-issues and auto-archive stay.
- **A third-party board app**: none derives Status from linked PRs or sweeps the board back into line.
- **Rules spread across the shell's reads and writes**: they can't be tested without GitHub, and a dry run could differ from a live run.
- **A personal access token instead of the App**: writes would be tied to one person, and a person's Drag couldn't be told from the sync's own move.

## Consequences

- The sync reads only a card's current Status and who last set it, not where a Drag started, so any person's Drag of a ticket the rules had at Not done counts as a Drag out of Not done.
- A status change is seen only until something else happens to the issue. Changed and then commented on before the next Sweep, it loses to the card.
- GitHub's own status changes count as a person's.
- A ready ticket moved to In progress for a draft PR keeps its Claim if the PR disappears without closing.
- Switching off the eight built-in rules is a step for the maintainer in the project's Workflows; automation can't do it.
