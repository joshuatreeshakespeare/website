import { describe, expect, test } from "bun:test";
import { decidePinBumps } from "./pin-bumps.ts";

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
