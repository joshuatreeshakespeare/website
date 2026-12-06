import { describe, expect, test } from "bun:test";
import { findActions, findAddresses, isScannedForVendors } from "./vendor-references.ts";

describe("findAddresses", () => {
  test("finds an address in a script", () => {
    const script = 'const release = await download("https://github.com/gohugoio/hugo/releases/latest");';

    expect(findAddresses(script)).toEqual(["https://github.com/gohugoio/hugo/releases/latest"]);
  });

  test("leaves the punctuation after an address off it", () => {
    const sentence = "Donate at https://www.zeffy.com/donate, or by post.";

    expect(findAddresses(sentence)).toEqual(["https://www.zeffy.com/donate"]);
  });

  test("leaves out an address whose host is filled in when the script runs", () => {
    const script = "const page = `http://${host}/website/`;";

    expect(findAddresses(script)).toEqual([]);
  });
});

describe("findActions", () => {
  test("finds an Action a workflow step uses", () => {
    const workflow = "    steps:\n      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1\n";

    expect(findActions(workflow)).toEqual(["actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1"]);
  });

  test("leaves out an Action kept in the repo itself", () => {
    const workflow = "    steps:\n      - uses: ./.github/actions/build\n";

    expect(findActions(workflow)).toEqual([]);
  });
});

describe("isScannedForVendors", () => {
  test.each([
    ".github/workflows/checks.yml",
    "hooks/pre-commit",
    "scripts/check-vendors.ts",
    "harness/download.ts",
    "site-tests/settings.toml",
    "layouts/_default/baseof.html",
    "assets/js/site.ts",
    "hugo.toml",
    "playwright.config.ts",
    ".actrc",
  ])("scans %s", (path) => {
    expect(isScannedForVendors(path)).toBe(true);
  });

  test.each([
    "content/about/index.md",
    "site-tests/fixture/content/_index.md",
    "README.md",
    "VENDORS.md",
    "bun.lock",
    "content/_index/logo.png",
    "site-tests/fixture/content/about/banner.jpg",
  ])("leaves out %s", (path) => {
    expect(isScannedForVendors(path)).toBe(false);
  });
});
