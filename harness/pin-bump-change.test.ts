import { describe, expect, test } from "bun:test";
import { pinBumpChange } from "./pin-bump-change.ts";

const hugoChecksumsUrl = "https://github.com/gohugoio/hugo/releases/download/v0.172.0/hugo_0.172.0_checksums.txt";
const hugoChecksumsFile = `1111111111111111111111111111111111111111111111111111111111111111  hugo_0.172.0_linux-amd64.tar.gz
2222222222222222222222222222222222222222222222222222222222222222  hugo_0.172.0_darwin-universal.pkg
3333333333333333333333333333333333333333333333333333333333333333  hugo_0.172.0_linux-arm64.tar.gz
`;

const actChecksumsUrl = "https://github.com/nektos/act/releases/download/v0.2.100/checksums.txt";
const actChecksumsFile = `4444444444444444444444444444444444444444444444444444444444444444  act_Darwin_arm64.tar.gz
5555555555555555555555555555555555555555555555555555555555555555  act_Darwin_x86_64.tar.gz
6666666666666666666666666666666666666666666666666666666666666666  act_Linux_arm64.tar.gz
7777777777777777777777777777777777777777777777777777777777777777  act_Linux_armv6.tar.gz
8888888888888888888888888888888888888888888888888888888888888888  act_Linux_x86_64.tar.gz
9999999999999999999999999999999999999999999999999999999999999999  act_Windows_x86_64.zip
`;

const releaseFiles: Record<string, string> = {
  [hugoChecksumsUrl]: hugoChecksumsFile,
  [actChecksumsUrl]: actChecksumsFile,
};

async function standInRelease(url: string) {
  const file = releaseFiles[url];
  if (file === undefined) throw new Error(`404 Not Found: ${url}`);
  return new TextEncoder().encode(file);
}

const hugoBump = { tool: "Hugo", from: "0.171.1", to: "0.172.0" } as const;
const bunBump = { tool: "Bun", from: "1.4.5", to: "1.4.6" } as const;
const actBump = { tool: "act", from: "0.2.99", to: "0.2.100" } as const;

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

  test("writes the act hashes from the release's checksums file", async () => {
    const change = await pinBumpChange(actBump, standInRelease);

    expect(change.files).toEqual({
      ".act-version": `0.2.100
4444444444444444444444444444444444444444444444444444444444444444  act_Darwin_arm64.tar.gz
5555555555555555555555555555555555555555555555555555555555555555  act_Darwin_x86_64.tar.gz
6666666666666666666666666666666666666666666666666666666666666666  act_Linux_arm64.tar.gz
8888888888888888888888888888888888888888888888888888888888888888  act_Linux_x86_64.tar.gz
`,
    });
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
