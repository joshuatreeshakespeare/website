# Running workflows locally

`bun run act` runs a workflow in `.github/workflows/` on your machine, in Docker, with [act](https://github.com/nektos/act). Use it to see which steps a change to a workflow runs before pushing it.

act is open source and runs on your machine, so it isn't a Vendor. The runner image it pulls comes from the GitHub Container Registry, which is one, listed in VENDORS.md.

## What the repo pins

- **act**: `.act-version` holds the version on its first line, followed by lines copied from that release's `checksums.txt` for each platform's release file. `bun run act` installs it into `.tools/` on first use, checked against those hashes, and never uses an `act` found on your machine, as with Hugo ([ADR 0001](../adr/0001-repo-installs-its-own-hugo.md)). The weekly `bump-pins` workflow opens a pull request when a newer act is released, with the new version and its hashes (README, Keeping the pins current).
- **The runner image**: `.actrc` maps `ubuntu-latest` to `ghcr.io/catthehacker/ubuntu:act-24.04`, pinned by digest, and runs it as `linux/amd64` to match GitHub's runner. To upgrade, change the digest.
- **No token**: `bun run act` passes act an empty `GITHUB_TOKEN`, so act doesn't borrow the one `gh auth token` would give it. The workflows a change runs need none locally.

## What you install

The repo can't install the container runtime. `bun run act` checks that Docker answers first and, if it doesn't, says what to install.

- macOS: `brew bundle` installs Colima and Docker from the `Brewfile`. Run `colima start` before `bun run act`. On Apple Silicon, `colima start --vm-type vz --vz-rosetta` runs the `linux/amd64` image through Rosetta, which is much faster than emulating it.
- Linux: install Docker Engine (<https://docs.docker.com/engine/install/>) and start it.

## Running `checks`

`checks` runs on a pull request and compares the change with `origin/<base branch>`, so give act a pull request event naming the base branch:

```sh
echo '{"pull_request":{"base":{"ref":"main"}},"repository":{"default_branch":"main"}}' > /tmp/pull-request.json
bun run act pull_request -e /tmp/pull-request.json -W .github/workflows/checks.yml -j checks
```

act copies your working tree, `.git` included, into the container, so `checks` classifies your current branch against your `origin/main`. Its log prints `checks found a Content change` or `a Developer change`, then a `Success` or `Failure` line for each step that ran. A step its `if:` skips prints nothing.

To see what a workflow change does for each kind of change without touching your own branch, run it in a throwaway clone in a temporary folder: point `origin/main` at the workflow under test (`git update-ref refs/remotes/origin/main HEAD`), then commit a Content change on one branch and a Developer change on another, and run act on each. Never push the clone.

## What can't run locally

- **Uploading artifacts**: `actions/upload-artifact` fails with `Unable to get the ACTIONS_RUNTIME_TOKEN env variable`, because only GitHub's runner hands it the token for GitHub's artifact store. In `checks` it's `continue-on-error`, so the job still succeeds; `bun run report:visual-changes` writes the same images into `visual-changes/` when you want them.
- **Pushing, commenting or opening issues**: with no token, any step that calls the GitHub API as the workflow fails. `checks` has none; `bump-pins` and `check-outside-links` do, so run their scripts with `--dry-run` instead of running them under act.
