# Unintended Visual changes fail the checks

This follows up ADR 0002, which still decides how Visual changes are found: `main` and the proposed change are built, screenshotted and diffed in the same run. What changes is that the report no longer only informs a reviewer. Each pull request lists its Intended changes, the pages it means to change visually, in a fixed section of its description that the PR template carries. The report marks each Visual change as intended or not, and fails the checks on any Visual change on a page that isn't listed. A pull request that lists nothing promises no Visual change at all, so a refactor proves it changed nothing. A listed page with no Visual change is reported but doesn't fail.

## Considered Options

- **Keep the report informational** (ADR 0002): an unintended Visual change, such as a change to one page quietly moving another, ships unless someone reads the report closely.
- **Compare against the Preview site** instead of building `main` in the same run: it depends on the Preview site's deploy being current, and screenshots taken on different runners can differ. `main` is what the Preview site shows, so the same-run build compares with it anyway, and it works for pull requests from forks, which get no Change preview.

## Consequences

- A pull request's description is part of what the checks read. Editing it reruns `checks`, so fixing the list doesn't need a new push.
- A run with no pull request, such as `workflow_dispatch` or `bun run report:visual-changes` locally, has no description, so it declares nothing and fails on any Visual change. Set `PULL_REQUEST_DESCRIPTION` to list Intended changes locally.
- Pages are matched by path at every width: listing a page intends its change at desktop and mobile alike.
- A Content change declares the pages whose files under `content/` it touches as Intended changes without listing them, each file belonging to the page whose folder holds it, plus any pages its description lists. The report runs on Content changes too, so an edit that changes a page it neither touched nor listed fails. An Editor who changes a file shared across pages, such as the logo, lists the pages it changes.
