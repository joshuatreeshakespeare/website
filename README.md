# Joshua Tree Shakespeare Company website

The public website of Joshua Tree Shakespeare Company, built with [Hugo](https://gohugo.io) and served by GitHub Pages at <https://joshuatreeshakespeare.github.io/website/>.

## Changing the site

Each page is a folder under `content/` holding its words and its images. Propose a change with a pull request; every merge to `main` deploys.

Each page starts with its settings, its front matter, between two `---` lines. `title` and `description` are required text. `image` (the name of an image in the page's folder) and `menu` (the page's place in the site menu) are optional. Any other setting is refused, so a typo can't be silently ignored. `bun run check:front-matter` names each page and setting that's wrong, and `checks` runs it on every change.

## Developing

You need [Bun](https://bun.sh) at the version in `.bun-version`.

```sh
bun install      # also points git at the hooks in hooks/
bun run setup    # installs the Hugo pinned in .hugo-version into .tools/
bun run build    # builds the site into public/, failing on any Hugo warning
bun run hugo server
bun test
```

The pre-commit hook in `hooks/` runs the fast checks: the Bun and Hugo version checks (installing the pinned Hugo when it's missing), `format:check`, `lint`, `lint:css`, `typecheck`, `bun test` and `check:front-matter`. Each is a script in `package.json` you can run on its own, and the `checks` workflow runs the same ones. On a Content change, where every changed path is under `content/`, `checks` skips them and only checks the front matter, builds the site and checks its links; `bun run classify:change` shows which kind your branch is against `origin/main`.

The repo installs its own Hugo and never uses one found on your machine ([ADR 0001](docs/adr/0001-repo-installs-its-own-hugo.md)). `.hugo-version` holds the version on its first line, followed by lines copied from that release's `checksums.txt` for each platform's release file. To upgrade, change all of them together.

## License

The code is under the [MIT license](LICENSE).

The site's content, everything under `content/`, is © Joshua Tree Shakespeare Company, all rights reserved. See [`content/NOTICE.txt`](content/NOTICE.txt).
