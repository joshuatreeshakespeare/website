import { describe, expect, test } from "bun:test";
import { act } from "./act-release.ts";
import { installedPath, selectRelease } from "./tool-release.ts";

const versionFile = `0.2.99
53e650238211e6af86458c252e896dac30497eb16fecf08dd7fef4d9ce6eec5b  act_Darwin_arm64.tar.gz
67129cc527906cad2cbfe90fbae73d0fc9c077d481c8fea2da874c94e0500203  act_Darwin_x86_64.tar.gz
e7544abd0d74a06fd63a158a45c0f935c54a3f8759bf4c615034b1eb66d3a950  act_Linux_arm64.tar.gz
244abf6b011257ae959be907d618a8243863991020190c9107e151b545e32cdd  act_Linux_x86_64.tar.gz
`;

describe("selectRelease of act", () => {
  test("names the Apple Silicon release file", () => {
    const release = selectRelease(act, versionFile, { os: "darwin", arch: "arm64" });

    expect(release.fileName).toBe("act_Darwin_arm64.tar.gz");
  });

  test("expects the hash the version file pins for the release file", () => {
    const release = selectRelease(act, versionFile, { os: "darwin", arch: "arm64" });

    expect(release.expectedHash).toBe("53e650238211e6af86458c252e896dac30497eb16fecf08dd7fef4d9ce6eec5b");
  });

  test("names the Intel Mac release file", () => {
    const release = selectRelease(act, versionFile, { os: "darwin", arch: "x64" });

    expect(release.fileName).toBe("act_Darwin_x86_64.tar.gz");
  });

  test("names the Linux x64 release file", () => {
    const release = selectRelease(act, versionFile, { os: "linux", arch: "x64" });

    expect(release.fileName).toBe("act_Linux_x86_64.tar.gz");
  });

  test("names the Linux arm64 release file", () => {
    const release = selectRelease(act, versionFile, { os: "linux", arch: "arm64" });

    expect(release.fileName).toBe("act_Linux_arm64.tar.gz");
  });

  test("downloads from the official nektos/act release", () => {
    const release = selectRelease(act, versionFile, { os: "linux", arch: "x64" });

    expect(release.downloadUrl).toBe("https://github.com/nektos/act/releases/download/v0.2.99/act_Linux_x86_64.tar.gz");
  });
});

describe("installedPath of act", () => {
  test("keys the installed act by version inside the tools folder", () => {
    const path = installedPath(act, versionFile);

    expect(path).toBe(".tools/act/0.2.99/act");
  });
});
