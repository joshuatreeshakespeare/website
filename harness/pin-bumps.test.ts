import { describe, expect, test } from "bun:test";
import { decidePinBumps, hugoVersionFileFrom } from "./pin-bumps.ts";

const pins = {
  hugoVersionFile: `0.171.1
b73248d5343272af5ba9b7b31910afcb5cee34352ef05a6e3b0a89217abdb6b6  hugo_0.171.1_darwin-universal.pkg
fafdf1a78bb49fcf477407e11cb5a4e746cb819aeb870e80253b9e3a6be3537f  hugo_0.171.1_linux-amd64.tar.gz
`,
  bunVersionFile: "1.4.5\n",
};

describe("decidePinBumps", () => {
  test("bumps nothing when both pins are the latest releases", () => {
    const bumps = decidePinBumps(pins, { hugoTag: "v0.171.1", bunTag: "bun-v1.4.5" });

    expect(bumps).toEqual([]);
  });

  test("bumps Hugo when its latest release is newer than the pin", () => {
    const bumps = decidePinBumps(pins, { hugoTag: "v0.172.0", bunTag: "bun-v1.4.5" });

    expect(bumps).toEqual([{ tool: "Hugo", from: "0.171.1", to: "0.172.0" }]);
  });

  test("bumps Bun when its latest release is newer than the pin", () => {
    const bumps = decidePinBumps(pins, { hugoTag: "v0.171.1", bunTag: "bun-v1.4.10" });

    expect(bumps).toEqual([{ tool: "Bun", from: "1.4.5", to: "1.4.10" }]);
  });

  test("bumps each pin that is behind its latest release", () => {
    const bumps = decidePinBumps(pins, { hugoTag: "v1.0.0", bunTag: "bun-v2.0.0" });

    expect(bumps.map((bump) => bump.tool)).toEqual(["Hugo", "Bun"]);
  });

  test("keeps a pin that is newer than the latest release", () => {
    const bumps = decidePinBumps(pins, { hugoTag: "v0.99.0", bunTag: "bun-v1.4.5" });

    expect(bumps).toEqual([]);
  });
});

const checksumsFile = `26bba1dbe42a8ef2577ce69535d0692ef7b31344e5af35d8ffa616f6466e05d5  hugo_withdeploy_0.172.0_linux-amd64.deb
1111111111111111111111111111111111111111111111111111111111111111  hugo_0.172.0_linux-amd64.tar.gz
2222222222222222222222222222222222222222222222222222222222222222  hugo_0.172.0_darwin-universal.pkg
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
`);
  });

  test("refuses a checksums file missing a pinned release file", () => {
    const withoutMacOS = checksumsFile.replace(/.*darwin-universal\.pkg\n/, "");

    const build = () => hugoVersionFileFrom("0.172.0", withoutMacOS);

    expect(build).toThrow("Hugo 0.172.0's checksums file has no line for hugo_0.172.0_darwin-universal.pkg");
  });
});
