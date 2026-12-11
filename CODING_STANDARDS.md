# Coding standards

The rules `/code-review` checks a Developer change against. Content changes touch only pages, so these rules don't apply to them.

## Architecture

- Functional core, imperative shell. The core is pure functions holding all the logic: given the same input, the same output, with no I/O.
- The shell does the side effects and nothing else: running `git diff`, reading files, downloading, unpacking, running Hugo, Playwright and pixelmatch. Keep business logic out of it.
- Pass side effects in (dependency injection), so the core is tested without them and the shell is tested with test doubles.
- Adapters keep vendor and outside-world details (Hugo, GitHub, git, the file system) out of the core.
- Adapters and orchestrators are deliberate boundaries, not middle men. An adapter marks the edge with something outside. An orchestrator is thin: it composes its components and has no logic of its own. Code that only delegates without doing either shouldn't exist.

## Design

- Single Responsibility: each abstraction has one reason to change, and a change touches only one shared abstraction.
- The four rules of simple design: passes the tests, reveals intent, no duplication, fewest elements.
- Make the change easy, then make the easy change. Refactor toward a feature before adding it.
- Boy scout rule: small cleanups you run into belong in the same change. Bigger ones become an issue.
- Every script uses the repo's own Hugo, never one on PATH (ADR 0001).
- A new or changed feature follows the mobile-first rule (BARS.md, Mobile-first stylesheet): anything a wide screen offers is also reachable on a narrow one.

## Testing

- Test first: red, then green, then refactor as a separate step.
- Test pyramid: many fast unit tests of the core, a few Playwright tests of the built site, nothing slower than it needs to be.
- Test behavior someone outside the code would notice, through the seam, never the internals.
- Shape is arrange, act, assert. The ideal test is three lines. When it needs more, a blank line separates arrange from act and act from assert. No `// arrange` comments.
- The description names the one behavior under test. If it needs "and" or "or", split the test.
- One behavior per test. Several assertions are fine only when they check that one behavior.
- Several arrange steps mean the code knows too much; split it. Several act steps mean its interface isn't clear to callers.
- Shell tests use stand-ins that follow the documented formats of what the outside world sends (GitHub release files, checksum files, `git diff --name-only` output).
- Visual changes are reported, not tested, and fail the checks only when they weren't intended (ADR 0002, ADR 0003).

## Naming

- Follow Clean Code: simple, direct, no abbreviations.
- A name describes what the abstraction does; derive it from the test description.
- Use `GLOSSARY.md`'s terms, not the synonyms it lists under _Avoid_.

## Comments

As few as possible, preferably none. When one is needed, say briefly what the code does and why. Never narrate history; git holds it.

## Error handling

- Make errors loud and visible. Never swallow one.
- Don't code defensively or anticipate errors. Add handling when a real failure shows it's needed, following Clean Code.

## Checks

- Fast checks run in the pre-commit hook; never bypass it with `--no-verify`. If a hook blocks you, run the check directly and fix the cause.
- Tooling is open source: strict TypeScript, ESLint with a complexity rule, Prettier, Stylelint and html-validate.
- Each check belongs to one tier. A new check joins the fastest tier it fits in.
  - **Pre-commit**, on every commit, under 15 seconds: `check:fast`, which is `check:bun`, `install:missing-hugo`, `format:check`, `lint`, `lint:css`, `typecheck`, `test:unit`, `check:front-matter`, `check:bars` and `check:vendors`.
  - **Fast tier**, the `fast` job of `checks`, on every push to a pull request, draft or not: `classify:change`, `check:front-matter`, `check:bars`, `check:vendors`, on a Developer change `format:check`, `lint`, `lint:css`, `typecheck` and `test:unit`, then `build` and `check:links`.
  - **Slow tier**, once a pull request is marked ready for review and on every push or description edit while it isn't a draft: the site tests (`test:site` on a Developer change, `test:content-site` on a Content change), split across two `site-tests` shards, and `report:visual-changes` in the `visual-changes` job, all in parallel. Lighthouse budgets join it later.
  - **Weekly**, the `full-matrix` workflow, on `main` every Sunday: `test:full-matrix`, the Weekly full matrix of site tests, every engine at every screen, 18 projects in all, split across two shards. It sits outside `checks` because the screens and engines a change leaves out would slow every change for bugs that seldom show in only one of them; it never blocks a merge, and a failure opens or comments on an issue instead.
  - Locally, an agent runs act (`bun run act`) only on a change that touches a workflow, and says in its report that it did.
- `checks`, the one check `main` requires, is the job that passes when no job of either tier failed. A draft can't merge, so the Slow tier always runs on the commit that merges.
- `checks` also runs both tiers on every push to `main`. There the change is compared with itself, an empty Developer change, so its Timing record has every step. After each successful run there, the `baseline` job, the only job that can write the repo's contents, pushes that Timing record as `baseline/timing-record.json` to a new `baseline/<UTC time>` branch, unless the push changed only that file. It opens no pull request: merging a Baseline is a person's choice. A pull request's Timing record is compared with the Baseline as it stands on `main`, never with the pull request's own copy.

## Commits

- One line, starting with a capital letter and a present-tense verb, for example "Add the change classifier". Small and granular.
- Made with Ian's GitHub noreply address. The repo is public: no personal email address, EIN, IRS letters or subscriber list anywhere in it or its history.
