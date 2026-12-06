## Agent skills

### Issue tracker

Issues live in this repo's GitHub Issues, through the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

The default five: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single context: one root `GLOSSARY.md` and `docs/adr/`. See `docs/agents/domain.md`.

### Checking a branch or pull request

`bun run check` runs every check a Developer change gets in CI. See `README.md`, Developing.

### Running workflows locally

`bun run act` runs a workflow in Docker with the repo's pinned act, to see which steps a change runs before pushing it. See `docs/agents/running-workflows-locally.md`.

### Coding standards

`CODING_STANDARDS.md`, which `/code-review` reads.
