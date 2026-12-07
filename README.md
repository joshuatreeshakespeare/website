# Joshua Tree Shakespeare Company website

The public website of Joshua Tree Shakespeare Company, built with [Hugo](https://gohugo.io) and served by GitHub Pages at <https://joshuatreeshakespeare.github.io/website/>.

## Changing the site

Each page is a folder under `content/` holding its words and its images. Propose a change with a pull request; every merge to `main` deploys.

Each page starts with its settings, its front matter, between two `---` lines. `title` and `description` are required text. `image` (the name of an image in the page's folder) and `menu` (the page's place in the site menu) are optional; a page with an `image` also needs `imageAlt`, the words a screen reader says for it. Any other setting is refused, so a typo can't be silently ignored. `bun run check:front-matter` names each page and setting that's wrong, and `checks` runs it on every change.

A page's `image` is the wide banner across its top. Images in its words are written `![what the image shows](file.jpg)`, naming a file in the page's folder; the words in brackets are what a screen reader says. The home page's folder also holds `logo.png`, the logo in every page's header.

A page is built from sections, each a full-width band:

- `{{< band title="..." >}}` ... `{{< /band >}}` holds words and images. `title` is optional.
- `{{< gallery title="..." >}}` ... `{{< /gallery >}}` lays out its images row by row in three columns, two on a phone, each image in the shortest column so far.
- `{{< columns title="..." >}}` ... `{{< /columns >}}` sets its parts side by side, separated by a line of three dashes (`---`); on a phone they stack.
- `{{< message-form title="..." heading="..." >}}` ... `{{< /message-form >}}` shows a form for a name, an email and a message, with the words beside it; written `{{< message-form title="..." />}}` it shows the form alone.
- `{{< subscribe-form title="..." button="..." >}}` ... `{{< /subscribe-form >}}` shows its words, then a form for an email. `button` names its button, Sign up unless given.
- `{{< facebook title="..." >}}` shows the Facebook icon, linked.
- `{{< carousel title="..." >}}` ... `{{< /carousel >}}` shows its images one at a time, with thumbnails below. With JavaScript it moves on every five seconds, unless the visitor prefers reduced motion, with Previous photo, Pause slideshow and Next photo buttons; without it, the photos scroll sideways and the thumbnails link to them.
- `{{< scrolling title="..." >}}` ... `{{< /scrolling >}}` scrolls its words and images across the band in one line, with a Pause scrolling switch. For a visitor who prefers reduced motion it stays still.

A form's button opens an email to the contact address, its subject the form's `subject` or else its `title`, and its body each field's label and value. Without JavaScript it still opens the email, with the subject and the message or the subscriber's email in its body.

Inside a section, `{{< contact >}}` writes the contact address, linked to send it an email (`text="..."` names the link instead, and `subject="..."` fills in the email's subject), `{{< address >}}` writes the street address, and `{{< zeffy >}}` writes the Zeffy link.

Each also takes a `look`: `story`, `cast`, `about`, `contact`, `peach`, `board-title`, `board`, `partners`, `workshop`, `subscribe`, `announcement`, `call`, `director` or `privacy`. Looks combine when separated by a space: `look="board square-photo"` shows a board member's photo square instead of round. A section can't hold another section.

The Facebook, donate and Zeffy links, the contact address, and the street address in the footer, are set once in `hugo.toml` under `[params]`.

## Developing

[BARS.md](BARS.md) lists every Bar a change must meet, with the checks that enforce each one and when they run. Read it first. `bun run check:bars` fails when a Bar names a check that doesn't exist. [VENDORS.md](VENDORS.md) lists every Vendor the site and its checks depend on, and how to propose a new one; `bun run check:vendors` fails when a workflow, script, template or `hugo.toml` reaches one it doesn't list.

You need [Bun](https://bun.sh) at the version in `.bun-version`, on macOS (Apple Silicon or Intel) or Linux (x64 or arm64), the platforms with a pinned Hugo. On Windows, use WSL.

```sh
bun install      # also points git at the hooks in hooks/
bun run setup    # installs the Hugo pinned in .hugo-version into .tools/
bun run build    # builds the site into public/, failing on any Hugo warning
bun run build:change-preview 51   # builds PR 51's Change preview into public/
bun run hugo server
bun run check:fast
bun run check
bun run report:visual-changes
```

`bun run hugo` and `bun run build` install the pinned Hugo first when it's missing.

A Change preview is built for its address on the previews site, `/pr-<number>/` under `https://joshuatreeshakespeare.github.io/website-previews/`, with `change-preview.toml` turning `searchable` off whatever `hugo.toml` says, so every page carries `noindex` and its `robots.txt` disallows every crawler. `bun run check:links <number>` checks a Change preview build's links against that address.

On every push to a pull request, the `change-preview` workflow builds its Change preview from the pull request's head commit, the one its comment names, checks its links with `bun run check:links <number>`, pushes it into `pr-<number>/` in the `website-previews` repo with a plain `git push`, keeps a `robots.txt` at that repo's root that disallows every crawler (crawlers read only a site's root one), keeps a `.nojekyll` beside it so GitHub Pages serves the files as Hugo built them, and comments the address on the pull request, updating that one comment on later pushes. Each push stamps `pr-<number>/.published` with the time, so a rebuild whose files didn't change still counts as an update. The previews repo's commit messages and the comment name a commit by its 7-character short SHA. When the pull request is merged or closed, the same workflow removes its `pr-<number>/`, succeeding when there's none, and updates the comment to say the Change preview was removed and how to bring it back.

The previews App's private key, from the `PREVIEWS_APP_PRIVATE_KEY` secret, never sits beside the pull request's code. The `build-change-preview` job checks out the pull request's head, runs its code through the local `build-change-preview` action with no secret, and uploads the built site as the `change-preview` artifact. The `push-change-preview` job, which holds that key, checks out the base branch's commit instead, downloads that artifact and pushes it through the local `push-change-preview` action; it installs nothing and runs no build. Removal and the idle cleanup below also run only the base branch's code. Every push goes through the local `update-previews` action, which mints a token that can write to the previews repo and nothing else, clones it, runs `bun run update:previews` to change it and pushes; which folders it removes, copies and writes, and the commit message, are decided in `harness/previews-update.ts`. Until the App's Client ID and key are set (#50), they fail saying so. A pull request from a fork can't hold that key, so it gets no Change preview; the `change-preview-fork` workflow comments why instead, running the base branch's code, never the fork's.

Every day, the `remove-idle-change-previews` workflow removes each `pr-<number>/` whose last commit in the `website-previews` repo is 7 or more days old, through the same action, then updates each of those pull requests' comments the same way, giving the reason. To bring a removed Change preview back, run the `rebuild-change-preview` workflow from the Actions tab with the pull request's number. It's split the same way: its build job asks GitHub about the pull request with the workflow's own token, refuses one from a fork, and otherwise builds the head GitHub keeps for the pull request (`refs/pull/<number>/head`), which outlasts a deleted branch; its push job runs only the code the workflow was started from, then pushes the build and updates the comment. A pull request branched before this split carries the older `build-change-preview` action, which pushes as well as builds and is never given the key, so it can't be rebuilt. To take a Change preview down early, run the `remove-change-preview` workflow with the pull request's number. It runs only the code it was started from, removes `pr-<number>/` through the same action, and updates the comment to say it was removed by hand; when there was no Change preview to remove, it pushes nothing and leaves the comment alone.

`bun run check:fast` runs the fast checks, which the pre-commit hook in `hooks/` runs too: the Bun version check, `install:missing-hugo`, `format:check`, `lint`, `lint:css`, `typecheck`, `test:unit`, `check:front-matter`, `check:bars` and `check:vendors`. It stops at the first failing check, and each run writes a Timing record of every check it ran to `.timings/`, which git ignores. `bun run summarise:timing-record <file>` prints a Timing record's total step time (`totalStepMilliseconds`, the sum of its step durations, longer than a CI run took because its jobs run in parallel), five slowest steps and failed steps as JSON, the same way for a pre-commit record and one from a CI run's `timings` artifact. `bun run check` runs every check a Developer change gets in `checks`: the fast checks, then the build, the link check and the site tests. Run it to check a branch or a pull request locally. Each is a script in `package.json` you can run on its own, and the `checks` workflow runs the same ones. On a Content change, where every changed path is under `content/`, `checks` skips them and only checks the front matter, the Bars register and the Vendor register, builds the site and checks its links, accepting only addresses under `/m/` (the member sign-in and account links, which the 404 page answers, as on the Old site) as links to no page, then runs the page-judging site tests on the Content site and reports Visual changes; `bun run classify:change` shows which kind your branch is against `origin/main`.

`checks` runs in two tiers (CODING_STANDARDS.md, Checks). The Fast tier runs on every push to a pull request, draft or not: the fast checks the change's kind gets, the build and the link check. The Slow tier, the site tests split across two parallel shards and the Visual change report beside them, runs once the pull request is marked ready for review, and on every push or description edit while it isn't a draft. Open a pull request as a draft while you work on it, and mark it ready when you want it merged. The `checks` job, which `main` requires, passes only when no job of either tier failed, and a draft can't merge, so the Slow tier always runs on the commit that merges. The pinned Hugo and Playwright's Chromium are cached between runs.

`bun run act` runs a workflow locally in Docker with [act](https://github.com/nektos/act), which is open source, so you can see which steps a change runs before pushing it. The repo pins act in `.act-version` as it pins Hugo, and its runner image by digest in `.actrc`; on macOS, `brew bundle` installs Colima and Docker from the `Brewfile`. On a Mac, start Colima with `colima start --disk 20` before each run. It refuses to start with less than 15 GB free for Docker's data, and leaves nothing behind after every run, passed or failed: on a Mac it deletes the Colima VM with its data disk and act's and Colima's caches. `bun run act:clean` does the same cleanup after a run that didn't finish. [docs/agents/running-workflows-locally.md](docs/agents/running-workflows-locally.md) says how to run `checks` with it.

`bun run test:site` tests what a visitor or a crawler sees. Playwright starts a server for each Test site in `site-tests/sites.ts`: it builds a content folder with the repo's Hugo and the site's settings, then serves the result with Bun under `/website/`, answering a missing address with the site's `404.html` as GitHub Pages does. Two Fixture sites build `site-tests/fixture`, a small content folder of the theme's own, one unsearchable and one searchable; the Content site builds the real `content/` folder with `hugo.toml`'s own settings, so the `noindex` and `robots.txt` tests expect what its `searchable` setting says, and the accessibility, valid-HTML and other-domain tests judge the pages a change really produces. The tests in `site-tests/` run at desktop and mobile widths in Chromium; `bun run check` installs it, or run `bunx playwright install chromium` once. On Linux, also run `bunx playwright install-deps chromium` once for the system libraries it needs. They aren't in the pre-commit hook, which never downloads a browser; `checks` runs them all on Developer changes, and on Content changes only the accessibility, valid-HTML, other-domain and `noindex` tests of the Content site, which `bun run test:content-site` picks by their `@content-site` tag.

The theme is plain HTML templates in `layouts/` and one stylesheet, `static/css/site.css`, checked by Stylelint. Its small first-party script, `assets/js/site.ts`, is TypeScript that Hugo bundles into each page; every page still works without it. Its fonts are self-hosted in `static/fonts/`, each folder holding a font's files and its SIL Open Font License; the site tests check that every font loads, that the menu lists every page with a menu entry, and that Facebook links come from the settings.

Visitors' privacy and access are tested on every page: a page fails if it requests anything from another domain (the test names each request), if axe finds an accessibility violation, or if its HTML doesn't pass html-validate's recommended rules.

In its Slow tier, `checks` also reports Visual changes ([ADR 0002](docs/adr/0002-visual-changes-compared-against-main.md)). It builds `main` and the change from their real `content/` folders, each with its own pinned Hugo, screenshots every page of both at desktop and mobile widths, and diffs each pair with pixelmatch. The report lists each changed page with its share of changed pixels, and new and removed pages; when `main` has no `.hugo-version` it has nothing to build, so every page is new. It goes to the job summary, and with the before, after and difference images of each changed page to the `visual-changes` artifact: `gh run download <run-id> --name visual-changes` fetches both. A pull request lists its Intended changes, the pages it means to change visually, under the Intended changes heading of its description, as the PR template shows ([ADR 0003](docs/adr/0003-unintended-visual-changes-fail-the-checks.md)). A Content change also declares the pages whose files it touches without listing them, found by asking each site's Hugo which page each folder under `content/` belongs to, so an edit that changes a page it neither touched nor listed fails; an Editor who changes a file shared across pages, such as the logo, lists the pages it changes. The report marks each Visual change as intended or not, and lists any listed page that didn't change, which doesn't fail. A Visual change on a page that isn't listed fails `checks`, so a pull request that lists nothing must change nothing; editing the description of a pull request that isn't a draft reruns the Slow tier. `bun run report:visual-changes` writes the same report and images into `visual-changes/` locally, comparing your working tree with `origin/main` or a ref you name; set `PULL_REQUEST_DESCRIPTION` to a description to list Intended changes, or every Visual change on a page your change doesn't declare counts as unintended.

Until the switchover the site stays out of search engines. While `searchable` in `hugo.toml` is `false`, every page says `noindex` and `robots.txt` disallows every crawler; setting it to `true` removes both.

Outside links aren't part of `checks`, so a site that goes down never blocks a change. The weekly `check-outside-links` workflow builds the site and asks each outside link with HEAD, falling back to GET, pausing between requests to the same host. When any are broken it opens a "Broken outside links" issue naming each one and its pages, or comments on that issue while it's still open. `bun run check:outside-links --dry-run` checks a local build's outside links without touching GitHub.

The repo installs its own Hugo and never uses one found on your machine ([ADR 0001](docs/adr/0001-repo-installs-its-own-hugo.md)). `.hugo-version` holds the version on its first line, followed by lines copied from that release's `checksums.txt` for each platform's release file. To upgrade, change all of them together.

### Keeping the pins current

Every Action in the workflows is pinned by full commit SHA. Dependabot checks the Bun packages and the Actions weekly, grouping minor and patch updates into one pull request and opening a separate one for each major update; nothing merges automatically. TypeScript and typescript-eslint get a minor-and-patch pull request of their own, because typescript-eslint caps the TypeScript it supports.

The weekly `bump-pins` workflow compares `.hugo-version`, `.bun-version` and `.act-version` with the latest Hugo, Bun and act releases. For each one that's behind, it pushes a `bump-<tool>-<version>` branch with the new version (and, for Hugo and act, the hashes from the release's checksums file), opens a pull request and starts `checks` on it, because a workflow's own token can't trigger CI. A bump with an open pull request is left alone; one whose branch was pushed without a pull request gets its pull request on the next run. If it can't open the pull request, it opens an issue. `bun run bump:pins --dry-run` shows what it would change without touching git or GitHub.

### Protecting main

`main` accepts changes only by pull request with `checks` passing, and nobody can force-push, delete it or bypass that; `.github/CODEOWNERS` requests Ian's review on everything outside `content/` without requiring it. The ruleset lives in `.github/rulesets/main.json`: `gh api --method POST repos/joshuatreeshakespeare/website/rulesets --input .github/rulesets/main.json` creates it, and `--method PUT` to `rulesets/<id>` re-applies it.

## License

The code is under the [MIT license](LICENSE).

The site's content, everything under `content/`, is © Joshua Tree Shakespeare Company, all rights reserved. See [`content/NOTICE.txt`](content/NOTICE.txt).
