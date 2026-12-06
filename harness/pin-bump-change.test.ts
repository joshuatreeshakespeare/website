import { describe, expect, test } from "bun:test";
import { pinBumpChange } from "./pin-bump-change.ts";

const checksumsUrl = "https://github.com/gohugoio/hugo/releases/download/v0.172.0/hugo_0.172.0_checksums.txt";
const checksumsFile = `1111111111111111111111111111111111111111111111111111111111111111  hugo_0.172.0_linux-amd64.tar.gz
2222222222222222222222222222222222222222222222222222222222222222  hugo_0.172.0_darwin-universal.pkg
3333333333333333333333333333333333333333333333333333333333333333  hugo_0.172.0_linux-arm64.tar.gz
`;

async function standInRelease(url: string) {
  if (url !== checksumsUrl) throw new Error(`404 Not Found: ${url}`);
  return new TextEncoder().encode(checksumsFile);
}

const hugoBump = { tool: "Hugo", from: "0.171.1", to: "0.172.0" } as const;
const bunBump = { tool: "Bun", from: "1.4.5", to: "1.4.6" } as const;

describe("pinBumpChange", () => {
  test("writes the Hugo hashes from the release's checksums file", async () => {
    const change = await pinBumpChange(hugoBump, standInRelease);

    expect(change.files).toEqual({
      ".hugo-version": `0.172.0
2222222222222222222222222222222222222222222222222222222222222222  hugo_0.172.0_darwin-universal.pkg
1111111111111111111111111111111111111111111111111111111111111111  hugo_0.172.0_linux-amd64.tar.gz
3333333333333333333333333333333333333333333333333333333333333333  hugo_0.172.0_linux-arm64.tar.gz
`,
    });
  });

  test("writes the new Bun version", async () => {
    const change = await pinBumpChange(bunBump, standInRelease);

    expect(change.files).toEqual({ ".bun-version": "1.4.6\n" });
  });

  test("names the branch after the tool and its new version", async () => {
    const change = await pinBumpChange(hugoBump, standInRelease);

    expect(change.branch).toBe("bump-hugo-0.172.0");
  });

  test("titles the pull request with the old and new versions", async () => {
    const change = await pinBumpChange(bunBump, standInRelease);

    expect(change.title).toBe("Bump Bun from 1.4.5 to 1.4.6");
  });

  test("links the release notes in the pull request body", async () => {
    const change = await pinBumpChange(hugoBump, standInRelease);

    expect(change.body).toContain("https://github.com/gohugoio/hugo/releases/tag/v0.172.0");
  });
});
