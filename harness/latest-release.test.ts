import { describe, expect, test } from "bun:test";
import { readLatestReleaseTag } from "./latest-release.ts";

const latestReleaseResponse = JSON.stringify({
  url: "https://api.github.com/repos/gohugoio/hugo/releases/1",
  html_url: "https://github.com/gohugoio/hugo/releases/tag/v0.172.0",
  id: 1,
  tag_name: "v0.172.0",
  target_commitish: "master",
  name: "v0.172.0",
  draft: false,
  prerelease: false,
  assets: [{ name: "hugo_0.172.0_checksums.txt" }],
});

function standInGh(args: string[]) {
  if (args.join(" ") !== "api repos/gohugoio/hugo/releases/latest") throw new Error(`gh ${args.join(" ")}`);
  return Promise.resolve(latestReleaseResponse);
}

describe("readLatestReleaseTag", () => {
  test("reads the tag of the repository's latest release", async () => {
    const tag = await readLatestReleaseTag("gohugoio/hugo", standInGh);

    expect(tag).toBe("v0.172.0");
  });
});
