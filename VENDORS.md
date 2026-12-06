# Vendors

Every Vendor the New site or its checks depend on: an outside company whose hosted service or closed tool we rely on, free or not. Open-source packages aren't listed here; they're reviewed in the pull request that adds them. Open-source code the company runs itself isn't a Vendor.

`bun run check:vendors` fails when a workflow, script, the harness, the site tests, the site's templates and scripts, or `hugo.toml` reaches an address whose host no Vendor lists, uses an Action whose publisher no Vendor lists, or when `.actrc` names a runner image whose registry no Vendor lists. It names the file, the address, Action or image, and this register. The words under `content/` aren't scanned: a link to a partner's site isn't depending on a Vendor, and the no-other-domain Bar in [BARS.md](BARS.md) already fails any page that loads from another domain. Addresses that are only examples or local (`localhost`, `example.org`) and the site's own address aren't Vendors.

## Proposing a Vendor

Before anything that reaches a new Vendor is installed, open an issue proposing it. Say what it would do, what it costs the company, and compare it with at least one open-source or self-hosted option. Add its entry here, linking that issue, in the same pull request that first reaches it. Cloudflare and any CDN stay out until a separate discussion settles them.

## How a Vendor is written

Each Vendor is a `###` heading under Vendors, with these lines:

- Purpose: what it does for the New site or its checks.
- Cost: what it costs the company.
- Alternatives considered: what it was compared with.
- Vetted in: the issue that vetted it.
- Reaches: each host the site and its checks reach it at, in backticks. A host no file names, such as one a tool downloads from, is listed here by hand, and no check watches it.
- Actions: each publisher of the Actions that run on it, in backticks. Optional.

## Vendors

### GitHub

- Purpose: holds the code, pull requests and issues; runs the workflows on Actions and keeps the artifacts they pass between jobs, such as a built Change preview; serves the Preview site, and Change previews from the `website-previews` repo, on Pages; takes the `git push` of each Change preview, made with a token its GitHub App mints; hosts the Hugo, Bun and act releases the checks, `bun run act` and `bump-pins` download; answers the API that `bump-pins` and `gh` call
- Cost: free for a public repo
- Alternatives considered: Codeberg (hosted Forgejo), a self-hosted Forgejo with Forgejo Actions
- Vetted in: [#43](https://github.com/joshuatreeshakespeare/website/issues/43)
- Reaches: `github.com`, `api.github.com`, `joshuatreeshakespeare.github.io`, `objects.githubusercontent.com`, `release-assets.githubusercontent.com`
- Actions: `actions`, `oven-sh`

### Zeffy

- Purpose: takes donations and sells tickets; the site only links to it, from the donate and Zeffy links in `hugo.toml`
- Cost: free to the company; donors are asked for an optional tip
- Alternatives considered: Open Collective, a self-hosted pretix
- Vetted in: [#44](https://github.com/joshuatreeshakespeare/website/issues/44)
- Reaches: `www.zeffy.com`

### Facebook

- Purpose: the company's page, where shows and news are posted; the site only links to it, from the Facebook link in `hugo.toml`, and loads nothing from it
- Cost: free
- Alternatives considered: a Mastodon account, a Pixelfed account
- Vetted in: [#45](https://github.com/joshuatreeshakespeare/website/issues/45)
- Reaches: `www.facebook.com`

### Playwright's browser downloads

- Purpose: serves the Chromium build that `bunx playwright install chromium` downloads for the site tests; Playwright's CDN can hand the download to Microsoft's download host or to Google Cloud Storage
- Cost: free
- Alternatives considered: Chromium from the OS package manager, Chromium from Nix
- Vetted in: [#46](https://github.com/joshuatreeshakespeare/website/issues/46)
- Reaches: `cdn.playwright.dev`, `playwright.download.prss.microsoft.com`, `storage.googleapis.com`

### GitHub (Container Registry)

- Purpose: hosts the runner image, pinned by digest in `.actrc`, that `bun run act` pulls to run a workflow locally in Docker
- Cost: free; public images pull without an account
- Alternatives considered: Docker Hub, building the image locally from its Dockerfile, act's `-self-hosted` mode
- Vetted in: [#47](https://github.com/joshuatreeshakespeare/website/issues/47)
- Reaches: `ghcr.io`
