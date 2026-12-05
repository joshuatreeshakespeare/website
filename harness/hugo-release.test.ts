import { describe, expect, test } from "bun:test";
import { installedHugoPath, selectHugoRelease } from "./hugo-release.ts";

const versionFile = `0.171.1
b73248d5343272af5ba9b7b31910afcb5cee34352ef05a6e3b0a89217abdb6b6  hugo_0.171.1_darwin-universal.pkg
fafdf1a78bb49fcf477407e11cb5a4e746cb819aeb870e80253b9e3a6be3537f  hugo_0.171.1_linux-amd64.tar.gz
`;

describe("selectHugoRelease", () => {
  test("names the Linux x64 release file and its expected hash", () => {
    const release = selectHugoRelease(versionFile, { os: "linux", arch: "x64" });

    expect(release).toMatchObject({
      fileName: "hugo_0.171.1_linux-amd64.tar.gz",
      expectedHash: "fafdf1a78bb49fcf477407e11cb5a4e746cb819aeb870e80253b9e3a6be3537f",
    });
  });

  test("names the universal macOS package for Apple Silicon", () => {
    const release = selectHugoRelease(versionFile, { os: "darwin", arch: "arm64" });

    expect(release).toMatchObject({
      fileName: "hugo_0.171.1_darwin-universal.pkg",
      expectedHash: "b73248d5343272af5ba9b7b31910afcb5cee34352ef05a6e3b0a89217abdb6b6",
    });
  });

  test("refuses a platform the version file has no release file for", () => {
    const selectForWindows = () => selectHugoRelease(versionFile, { os: "win32", arch: "x64" });

    expect(selectForWindows).toThrow("No pinned Hugo release file for win32 x64");
  });

  test("downloads from the official gohugoio/hugo release", () => {
    const release = selectHugoRelease(versionFile, { os: "linux", arch: "x64" });

    expect(release.downloadUrl).toBe(
      "https://github.com/gohugoio/hugo/releases/download/v0.171.1/hugo_0.171.1_linux-amd64.tar.gz",
    );
  });
});

describe("installedHugoPath", () => {
  test("keys the installed Hugo by version inside the tools folder", () => {
    const path = installedHugoPath(versionFile);

    expect(path).toBe(".tools/hugo/0.171.1/hugo");
  });
});
