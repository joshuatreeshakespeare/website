# The repo installs its own Hugo

The site is built with the exact Hugo version named in `.hugo-version`, which the repo downloads from the official `gohugoio/hugo` release, checks against SHA-256 hashes committed alongside the version, and keeps in `.tools/`. Every script uses that binary, never a `hugo` found on the machine, so a developer's laptop and CI build with the same Hugo and a package manager's version or timing can't change the output.

## Considered Options

- **Homebrew or another package manager:** lags official releases by hours to days, and each machine drifts to its own version.
- **A third-party "setup Hugo" GitHub Action:** CI only, so local builds could still differ, and it is one more Action to vet.

## Consequences

- Upgrading Hugo means changing the version and its hashes together. A weekly job opens that pull request, and because a workflow's own token can't trigger CI, it then starts the checks itself with `workflow_dispatch`.
- macOS releases come only as a `.pkg`, which the install script unpacks with `pkgutil --expand-full` rather than installing.
