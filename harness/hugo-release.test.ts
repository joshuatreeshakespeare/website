import { describe, expect, test } from "bun:test";
import { hugo, hugoVersionFileFrom } from "./hugo-release.ts";
import { installedPath, selectRelease } from "./tool-release.ts";

const versionFile = `0.171.1
b73248d5343272af5ba9b7b31910afcb5cee34352ef05a6e3b0a89217abdb6b6  hugo_0.171.1_darwin-universal.pkg
fafdf1a78bb49fcf477407e11cb5a4e746cb819aeb870e80253b9e3a6be3537f  hugo_0.171.1_linux-amd64.tar.gz
3333333333333333333333333333333333333333333333333333333333333333  hugo_0.171.1_linux-arm64.tar.gz
`;

describe("selectRelease of Hugo", () => {
  test("names the Linux x64 release file and its expected hash", () => {
    const release = selectRelease(hugo, versionFile, { os: "linux", arch: "x64" });

    expect(release).toMatchObject({
      fileName: "hugo_0.171.1_linux-amd64.tar.gz",
      expectedHash: "fafdf1a78bb49fcf477407e11cb5a4e746cb819aeb870e80253b9e3a6be3537f",
    });
  });

  test("names the universal macOS package for Apple Silicon", () => {
    const release = selectRelease(hugo, versionFile, { os: "darwin", arch: "arm64" });

    expect(release).toMatchObject({
      fileName: "hugo_0.171.1_darwin-universal.pkg",
      expectedHash: "b73248d5343272af5ba9b7b31910afcb5cee34352ef05a6e3b0a89217abdb6b6",
    });
  });

  test("names the universal macOS package for Intel Macs", () => {
    const release = selectRelease(hugo, versionFile, { os: "darwin", arch: "x64" });

    expect(release.fileName).toBe("hugo_0.171.1_darwin-universal.pkg");
  });

  test("names the Linux arm64 release file and its expected hash", () => {
    const release = selectRelease(hugo, versionFile, { os: "linux", arch: "arm64" });

    expect(release).toMatchObject({
      fileName: "hugo_0.171.1_linux-arm64.tar.gz",
      expectedHash: "3333333333333333333333333333333333333333333333333333333333333333",
    });
  });

  test("refuses an unsupported platform, naming the supported ones", () => {
    const selectForWindows = () => selectRelease(hugo, versionFile, { os: "win32", arch: "x64" });

    expect(selectForWindows).toThrow(
      "No pinned Hugo release file for win32 x64. Hugo is set up only on darwin arm64, darwin x64, linux x64 and linux arm64; on Windows, use WSL.",
    );
  });

  test("downloads from the official gohugoio/hugo release", () => {
    const release = selectRelease(hugo, versionFile, { os: "linux", arch: "x64" });

    expect(release.downloadUrl).toBe(
      "https://github.com/gohugoio/hugo/releases/download/v0.171.1/hugo_0.171.1_linux-amd64.tar.gz",
    );
  });
});

describe("installedPath of Hugo", () => {
  test("keys the installed Hugo by version inside the tools folder", () => {
    const path = installedPath(hugo, versionFile);

    expect(path).toBe(".tools/hugo/0.171.1/hugo");
  });
});

const checksumsFile = `26bba1dbe42a8ef2577ce69535d0692ef7b31344e5af35d8ffa616f6466e05d5  hugo_withdeploy_0.172.0_linux-amd64.deb
1111111111111111111111111111111111111111111111111111111111111111  hugo_0.172.0_linux-amd64.tar.gz
2222222222222222222222222222222222222222222222222222222222222222  hugo_0.172.0_darwin-universal.pkg
4444444444444444444444444444444444444444444444444444444444444444  hugo_0.172.0_linux-arm64.tar.gz
d8637eb8a165962256c0933d42268dbb13cc418fb805a362de950ecf70a2edb8  hugo_withdeploy_0.172.0_linux-amd64.tar.gz
e58920948be09f51b51eaa0483a5d6f5f118a8c8ed0173c53cfbd3428a381f4d  hugo_withdeploy_0.172.0_darwin-universal.pkg
1111111111111111111111111111111111111111111111111111111111111111  hugo_extended_0.172.0_linux-amd64.tar.gz
`;

describe("hugoVersionFileFrom", () => {
  test("pins the version with the standard release files' lines from its checksums file", () => {
    const versionFile = hugoVersionFileFrom("0.172.0", checksumsFile);

    expect(versionFile).toBe(`0.172.0
2222222222222222222222222222222222222222222222222222222222222222  hugo_0.172.0_darwin-universal.pkg
1111111111111111111111111111111111111111111111111111111111111111  hugo_0.172.0_linux-amd64.tar.gz
4444444444444444444444444444444444444444444444444444444444444444  hugo_0.172.0_linux-arm64.tar.gz
`);
  });

  test("refuses a checksums file missing a pinned release file", () => {
    const withoutMacOS = checksumsFile.replace(/.*darwin-universal\.pkg\n/, "");

    const build = () => hugoVersionFileFrom("0.172.0", withoutMacOS);

    expect(build).toThrow("Hugo 0.172.0's checksums file has no line for hugo_0.172.0_darwin-universal.pkg");
  });
});
