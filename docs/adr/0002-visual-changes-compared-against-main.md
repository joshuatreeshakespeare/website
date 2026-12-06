# Visual changes are found by comparing against main in the same run

For each Developer change, CI builds both `main` and the proposed change, screenshots every page of each at desktop and mobile widths on the same runner, and diffs them with pixelmatch. The result is a report, never a failing check, which a reviewer (often an AI) reads to flag any Visual change the pull request doesn't explain.

## Considered Options

- **Committed baseline images** (Playwright's `toHaveScreenshot`): every Content change makes them stale, so the next Developer change would flag old content edits as if they were unintended, and the images would need regenerating on CI's exact platform.

## Consequences

- No screenshots live in the repo, and changes to the CI runner can't show up as Visual changes, because both sides are captured in the same run.
- The check can't fail a pull request on its own. Catching an unintended Visual change depends on someone reading the report.

ADR 0003 revises this: the report now fails on a Visual change the pull request doesn't list in its Intended changes.
