# Joshua Tree Shakespeare Company website

The public website of Joshua Tree Shakespeare Company, built with [Hugo](https://gohugo.io) and served by GitHub Pages at <https://joshuatreeshakespeare.github.io/website/>.

## Changing the site

Each page is a folder under `content/` holding its words and its images. Propose a change with a pull request; every merge to `main` deploys.

## Developing

You need [Bun](https://bun.sh) at the version in `.bun-version`.

```sh
bun install
bun run setup    # installs the Hugo pinned in .hugo-version into .tools/
bun run build    # builds the site into public/, failing on any Hugo warning
bun run hugo server
bun test
```

The repo installs its own Hugo and never uses one found on your machine ([ADR 0001](docs/adr/0001-repo-installs-its-own-hugo.md)). `.hugo-version` holds the version on its first line, followed by lines copied from that release's `checksums.txt` for each platform's release file. To upgrade, change all of them together.

## License

The code is under the [MIT license](LICENSE).

The site's content, everything under `content/`, is © Joshua Tree Shakespeare Company, all rights reserved. See [`content/NOTICE.txt`](content/NOTICE.txt).
