import { describe, expect, test } from "bun:test";
import { hugo } from "./hugo-release.ts";
import { installRelease } from "./install-release.ts";
import type { Platform } from "./platform.ts";
import type { Unpack } from "./tool-release.ts";

const versionFile = `0.171.1
a30d29889401b19712f1994e7083d32588d28a23040b7c9e85025ea820258fd8  hugo_0.171.1_linux-amd64.tar.gz
`;
const linux: Platform = { os: "linux", arch: "x64" };
const releaseUrl = "https://github.com/gohugoio/hugo/releases/download/v0.171.1/hugo_0.171.1_linux-amd64.tar.gz";

function standInRelease(contents: string) {
  return async (url: string) => {
    if (url !== releaseUrl) throw new Error(`404 Not Found: ${url}`);
    return new TextEncoder().encode(contents);
  };
}

function recordingUnpack() {
  const unpacked: { fileName: string; destination: string }[] = [];
  const unpack: Unpack = async (fileName, _file, destination) => {
    unpacked.push({ fileName, destination });
  };
  return { unpack, unpacked };
}

describe("installRelease of Hugo", () => {
  test("unpacks the pinned release file into the versioned tools folder", async () => {
    const { unpack, unpacked } = recordingUnpack();

    await installRelease({ ...hugo, unpack }, versionFile, linux, standInRelease("a stand-in release file"));

    expect(unpacked).toEqual([{ fileName: "hugo_0.171.1_linux-amd64.tar.gz", destination: ".tools/hugo/0.171.1" }]);
  });

  test("unpacks nothing when the download's hash doesn't match", async () => {
    const { unpack, unpacked } = recordingUnpack();

    await expect(
      installRelease({ ...hugo, unpack }, versionFile, linux, standInRelease("a tampered release file")),
    ).rejects.toThrow("Refusing hugo_0.171.1_linux-amd64.tar.gz: expected SHA-256");

    expect(unpacked).toEqual([]);
  });
});
