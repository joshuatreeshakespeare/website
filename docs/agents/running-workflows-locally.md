# Running workflows locally

`bun run act` runs a workflow in `.github/workflows/` on your machine, in Docker, with [act](https://github.com/nektos/act). Use it to see which steps a change to a workflow runs before pushing it.

act is open source and runs on your machine, so it isn't a Vendor. The runner image it pulls comes from the GitHub Container Registry, which is one, listed in VENDORS.md.

## What the repo pins

- **act**: `.act-version` holds the version on its first line, followed by lines copied from that release's `checksums.txt` for each platform's release file. `bun run act` installs it into `.tools/` on first use, checked against those hashes, and never uses an `act` found on your machine, as with Hugo ([ADR 0001](../adr/0001-repo-installs-its-own-hugo.md)). The weekly `bump-pins` workflow opens a pull request when a newer act is released, with the new version and its hashes (README, Keeping the pins current).
- **The runner image**: `.actrc` maps `ubuntu-latest` to `ghcr.io/catthehacker/ubuntu:act-24.04`, pinned by the digest of its multi-platform index, so act runs the image built for your machine's architecture: `linux/arm64` on Apple Silicon, `linux/amd64` on Intel. GitHub's runner stays `linux/amd64`. Running natively is much faster than emulating amd64, and every tool the workflows download (Bun, Hugo, Playwright's Chromium) has a Linux arm64 build. To upgrade, change the digest to another multi-platform index's.
- **A network per job**: `bun run act` runs act with `--network bridge`, so each job's container gets its own network instead of sharing the Docker host's, act's default. Jobs that run at once, such as the two `site-tests` shards, then each serve the test sites on the same ports without clashing, as each job does on its own GitHub runner. act refuses this flag in a project `.actrc` too.
- **No token**: `bun run act` passes act an empty `GITHUB_TOKEN`, so act doesn't borrow the one `gh auth token` would give it. The workflows a change runs need none locally.
- **No cache server**: `bun run act` runs act with `--no-cache-server`, so a run never restores a cache an earlier run saved. With it on, a second run restored a Bun cache with no `bun` in it and `setup-bun` failed. act refuses this flag, like the token, in a project `.actrc`, so the script passes it.

## Disk space

A run fills Docker's disk quickly: the runner image alone is several GB, and each run adds its own containers and volumes. On a Mac, Docker's disk is Colima's VM, kept in your home folder; when it filled the Mac's disk, the VM went read-only and Docker failed with I/O errors.

- **Before a run**, `bun run act` checks that Docker answers, then refuses to start when the folder Docker keeps its data in has less than 15 GB free, saying how much is free. That folder is your home folder on a Mac and `/var/lib/docker` on Linux.
- **After every run**, passed or failed, it leaves nothing behind, then exits with act's own exit code. Ctrl-C stops act and still cleans up.
  - On a Mac it deletes the Colima VM with its data disk (`colima delete --force --data`), act's Action cache (`~/.cache/act`) and Colima's image cache (`~/Library/Caches/colima`). The VM's disk never gives space back to macOS, so deleting it is the only way to free it. Start Colima again before the next run.
  - On Linux it removes the containers and volumes act created (their names start with `act-`; the tool cache is `act-toolcache`), the runner image `.actrc` pins, and `~/.cache/act`. Docker Engine keeps running.
- **`bun run act:clean`** does the same cleanup without a run, for when a run didn't finish, such as when its terminal was closed. On Linux, where it needs Docker, it first checks that Docker answers and says what to install when it doesn't, as `bun run act` does.

## What you install

The repo can't install the container runtime. `bun run act` checks that Docker answers first and, if it doesn't, says what to install.

- macOS: `brew bundle` installs Colima and Docker from the `Brewfile`. Run `colima start --disk 20` before each `bun run act`, since each run deletes the VM. `--disk 20` caps the VM's disk at 20 GiB instead of Colima's 100: a run peaks at about 8–9 GB.
- Linux: install Docker Engine (<https://docs.docker.com/engine/install/>) and start it.

## Running `checks`

Run act only on a change that touches a workflow, and say in your report that you did. A run of `checks` takes minutes and fills Docker's disk; any other change is checked by `bun run check` and by `checks` on GitHub.

`checks` runs on a pull request and compares the change with `origin/<base branch>`, so give act a pull request event naming the base branch. Whether the pull request is a draft picks the tier: a draft runs only the Fast tier, and one that isn't runs the Slow tier too (CODING_STANDARDS.md, Checks).

```sh
echo '{"action":"synchronize","pull_request":{"draft":true,"base":{"ref":"main"}},"repository":{"default_branch":"main"}}' > /tmp/draft.json
bun run act pull_request -e /tmp/draft.json -W .github/workflows/checks.yml

echo '{"action":"ready_for_review","pull_request":{"draft":false,"base":{"ref":"main"}},"repository":{"default_branch":"main"}}' > /tmp/ready.json
bun run act pull_request -e /tmp/ready.json -W .github/workflows/checks.yml
```

act copies your working tree, `.git` included, into the container, so `checks` classifies your current branch against your `origin/main`. A git worktree's `.git` is a file pointing outside that tree, so `bun run act` refuses to run from one; run it from a plain clone of your branch. Its log prefixes each line with its job, padded to the longest job's name (`[checks/fast          ]`, `[checks/site-tests-1  ]`, `[checks/visual-changes]`), and prints `checks found a Content change` or `a Developer change`, then a `Success` or `Failure` line for each step that ran. A step or job its `if:` skips prints nothing. A matrix job's shards share one result, so when one shard fails, every shard ends with `Job failed`. The `checks` job prints the results of the jobs before it. On Apple Silicon, act warns that no container architecture is set; that's expected, since the runner runs natively.

To see what a workflow change does for each kind of change without touching your own branch, run it in a throwaway clone in a temporary folder: point `origin/main` at the workflow under test (`git update-ref refs/remotes/origin/main HEAD`), then commit a Content change on one branch and a Developer change on another, and run act on each. Never push the clone.

## Running `change-preview`

`change-preview` pushes into the previews repo, so run it against stand-ins kept in one folder under your home folder, which Colima shares with Docker, and mount that folder into the job's container:

- **The previews repo**: a bare repo with one commit on `main`. Point the workflow at it with the `PREVIEWS_REPOSITORY` variable.
- **This repo**: the `build-change-preview` job checks out the pull request's head, and the jobs that hold the previews App's key check out the base branch's commit, each with `git fetch` from `https://github.com/joshuatreeshakespeare/website.git`. A commit you haven't pushed isn't there, so make a bare clone of your branch beside the previews stand-in, let it hand over any commit by its SHA (`uploadpack.allowAnySHA1InWant`), and redirect that address to it with git's `GIT_CONFIG_*` environment variables, passed with `--env`. Name your commit as both the head and the base in the event.
- **The previews App**: a push mints a token from the App only when the previews repo's address is on `https://github.com/`, so a stand-in on a path needs no Client ID or key. Never give act the real ones.
- **The artifact**: the build job hands the built site to the push job as the `change-preview` artifact. `--artifact-server-path` starts act's own artifact server, storing it in the folder you name. act 0.2.99's server refuses the request `actions/upload-artifact` v7 sends (`unknown field "mime_type"`), so with the pinned Actions the build job fails at its upload and the push job never runs. To run the push job, run act in a throwaway clone of your branch, under the same folder, with both artifact Actions changed to `@v4` in a commit that's never pushed. Keep the clone's `origin` naming `git@github.com:joshuatreeshakespeare/website.git`: act reads `github.repository` from it, and with any other `origin` both jobs are skipped as if the pull request came from a fork. Make the bare clone of this repo from the throwaway clone.

```sh
git init --bare -b main ~/previews-stand-in/website-previews.git
# push one empty commit to its main from a scratch clone, then:
git clone --bare . ~/previews-stand-in/website.git
git -C ~/previews-stand-in/website.git config uploadpack.allowAnySHA1InWant true
echo '{"action":"synchronize","number":55,"pull_request":{"number":55,"head":{"sha":"'"$(git rev-parse HEAD)"'","repo":{"full_name":"joshuatreeshakespeare/website"}},"base":{"ref":"main","sha":"'"$(git rev-parse HEAD)"'"}},"repository":{"full_name":"joshuatreeshakespeare/website"}}' > /tmp/push.json
bun run act pull_request -e /tmp/push.json -W .github/workflows/change-preview.yml \
  --var PREVIEWS_REPOSITORY=/previews-stand-in/website-previews.git \
  --container-options "-v $HOME/previews-stand-in:/previews-stand-in" \
  --artifact-server-path "$HOME/previews-stand-in/artifacts" \
  --env GIT_CONFIG_COUNT=1 \
  --env GIT_CONFIG_KEY_0=url./previews-stand-in/website.git.insteadOf \
  --env GIT_CONFIG_VALUE_0=https://github.com/joshuatreeshakespeare/website.git
```

The `build-change-preview` job builds, checks the links and uploads the artifact. The `push-change-preview` job then prints the commit message, `Build the Change preview of #55 from <short SHA>`, and its push ends with `HEAD -> main`; the stand-in's `main` then holds `pr-55/` with its `.published` stamp, a root `robots.txt` and a root `.nojekyll`. Run it again on the same commit and the new commit changes only `pr-55/.published`, so the Change preview's last-commit date moves up though its files didn't change. To stand in for GitHub Pages, clone the stand-in and serve the clone under `/website-previews/`. The comment step prints the comment, then fails, as below.

To run removal on close, give act a `closed` event for the same pull request, with the same `--env` lines. Only the `remove-change-preview` job runs. It prints `Remove the Change preview of #55`, and its push ends with `HEAD -> main`, or prints `Everything up-to-date` when there was nothing to remove; the stand-in's `main` then holds no `pr-55/`. Its comment step prints the removed comment, then fails, as below.

```sh
echo '{"action":"closed","number":55,"pull_request":{"number":55,"merged":true,"head":{"sha":"'"$(git rev-parse HEAD)"'","repo":{"full_name":"joshuatreeshakespeare/website"}},"base":{"ref":"main","sha":"'"$(git rev-parse HEAD)"'"}},"repository":{"full_name":"joshuatreeshakespeare/website"}}' > /tmp/close.json
bun run act pull_request -e /tmp/close.json -W .github/workflows/change-preview.yml \
  --var PREVIEWS_REPOSITORY=/previews-stand-in/website-previews.git \
  --container-options "-v $HOME/previews-stand-in:/previews-stand-in" \
  --env GIT_CONFIG_COUNT=1 \
  --env GIT_CONFIG_KEY_0=url./previews-stand-in/website.git.insteadOf \
  --env GIT_CONFIG_VALUE_0=https://github.com/joshuatreeshakespeare/website.git
```

To run the daily idle cleanup, give the stand-in a `pr-<number>/` committed more than 7 days ago and another committed since (set `GIT_COMMITTER_DATE` on those commits), then give act a `schedule` event. It runs the code act copies from your working tree, so it needs neither the bare clone nor the `--env` lines. It prints `Remove the Change previews idle for 7 days: #<number>, ...`, naming each idle one, and its push ends with `HEAD -> main`; the stand-in's `main` then keeps only the recent one. Its comment step prints the removed comment for each idle one, then fails at the first, as below. The clone warns that `--filter is ignored in local clones`; that's expected for a stand-in on a path.

```sh
bun run act schedule -W .github/workflows/remove-idle-change-previews.yml \
  --var PREVIEWS_REPOSITORY=/previews-stand-in/website-previews.git \
  --container-options "-v $HOME/previews-stand-in:/previews-stand-in"
```

To run "Rebuild preview", give act a `workflow_dispatch` event naming a pull request. Its build job asks GitHub about the pull request with `gh` and the workflow's token, so under act, with no token, it fails at that step without reaching the build, and the push job never runs; its decision is covered by `harness/pull-request-head.test.ts`. With a token, it fetches the pull request's head from GitHub's public repo, not your working tree, and the push ends with `HEAD -> main`.

```sh
echo '{"inputs":{"pull-request-number":"55"}}' > /tmp/rebuild.json
bun run act workflow_dispatch -e /tmp/rebuild.json -W .github/workflows/rebuild-change-preview.yml \
  --var PREVIEWS_REPOSITORY=/previews-stand-in/website-previews.git \
  --container-options "-v $HOME/previews-stand-in:/previews-stand-in"
```

To run "Remove preview", give act a `workflow_dispatch` event naming a pull request whose `pr-<number>/` is in the stand-in. It runs the code act copies from your working tree, so it needs neither the bare clone nor the `--env` lines. It prints `Remove the Change preview of #<number>`, its push ends with `HEAD -> main`, and its comment step prints the removed comment, then fails, as below. Name a pull request with no Change preview and it prints `Everything up-to-date` and comments nothing.

```sh
echo '{"inputs":{"pull-request-number":"55"}}' > /tmp/remove.json
bun run act workflow_dispatch -e /tmp/remove.json -W .github/workflows/remove-change-preview.yml \
  --var PREVIEWS_REPOSITORY=/previews-stand-in/website-previews.git \
  --container-options "-v $HOME/previews-stand-in:/previews-stand-in"
```

Delete the stand-ins, the throwaway clone and the artifact folder afterwards.

## What can't run locally

- **Uploading artifacts**: without `--artifact-server-path`, `actions/upload-artifact` fails with `Unable to get the ACTIONS_RUNTIME_TOKEN env variable`, because only GitHub's runner hands it the token for GitHub's artifact store, and with it the pinned v7 is refused as above. In `checks` and `full-matrix` it's `continue-on-error`, so the job still succeeds; `bun run report:visual-changes` writes the same images into `visual-changes/` when you want them, and `full-matrix`'s shards still write their Playwright JSON reports into `full-matrix-reports/`.
- **Pushing, commenting or opening issues**: with no token, any step that calls the GitHub API as the workflow fails. In `checks`, "Write the run's Timing record" fails at `gh run view`, so the Performance-change report step finds no record and fails too; both are `continue-on-error`, so `checks` still passes. Its `baseline` job pushes a branch, but it runs only on a push to `main`. `bump-pins` and `check-outside-links` do, so run their scripts with `--dry-run` instead of running them under act. `full-matrix` opens or comments on its failure issue only on `main`, so under act on a branch its `report-failure` job is skipped. `change-preview`'s, `remove-change-preview`'s and `remove-idle-change-previews`' comment steps fail the same way, after printing the comment, `rebuild-change-preview` fails at the step that asks GitHub about the pull request, and `change-preview-fork` does nothing but comment. `performance-change-comment` starts on `workflow_run` and fails at its first step that asks GitHub about the pull request, so check it on a real run instead.
