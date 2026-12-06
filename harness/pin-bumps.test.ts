import { describe, expect, test } from "bun:test";
import { decidePinBumps } from "./pin-bumps.ts";

const pins = {
  Hugo: `0.171.1
b73248d5343272af5ba9b7b31910afcb5cee34352ef05a6e3b0a89217abdb6b6  hugo_0.171.1_darwin-universal.pkg
fafdf1a78bb49fcf477407e11cb5a4e746cb819aeb870e80253b9e3a6be3537f  hugo_0.171.1_linux-amd64.tar.gz
`,
  Bun: "1.4.5\n",
  act: `0.2.99
53e650238211e6af86458c252e896dac30497eb16fecf08dd7fef4d9ce6eec5b  act_Darwin_arm64.tar.gz
244abf6b011257ae959be907d618a8243863991020190c9107e151b545e32cdd  act_Linux_x86_64.tar.gz
`,
};
const latestReleases = { Hugo: "v0.171.1", Bun: "bun-v1.4.5", act: "v0.2.99" };

describe("decidePinBumps", () => {
  test("bumps nothing when every pin is the latest releases", () => {
    const bumps = decidePinBumps(pins, latestReleases);

    expect(bumps).toEqual([]);
  });

  test("bumps Hugo when its latest release is newer than the pin", () => {
    const bumps = decidePinBumps(pins, { ...latestReleases, Hugo: "v0.172.0" });

    expect(bumps).toEqual([{ tool: "Hugo", from: "0.171.1", to: "0.172.0" }]);
  });

  test("bumps Bun when its latest release is newer than the pin", () => {
    const bumps = decidePinBumps(pins, { ...latestReleases, Bun: "bun-v1.4.10" });

    expect(bumps).toEqual([{ tool: "Bun", from: "1.4.5", to: "1.4.10" }]);
  });

  test("bumps each pin that is behind its latest release", () => {
    const bumps = decidePinBumps(pins, { Hugo: "v1.0.0", Bun: "bun-v2.0.0", act: "v1.0.0" });

    expect(bumps.map((bump) => bump.tool)).toEqual(["Hugo", "Bun", "act"]);
  });

  test("bumps act when its latest release is newer than the pin", () => {
    const bumps = decidePinBumps(pins, { ...latestReleases, act: "v0.2.100" });

    expect(bumps).toEqual([{ tool: "act", from: "0.2.99", to: "0.2.100" }]);
  });

  test("keeps a pin that is newer than the latest release", () => {
    const bumps = decidePinBumps(pins, { ...latestReleases, Hugo: "v0.99.0" });

    expect(bumps).toEqual([]);
  });
});
