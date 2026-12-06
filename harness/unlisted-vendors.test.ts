import { describe, expect, test } from "bun:test";
import { findUnlistedVendors } from "./unlisted-vendors.ts";
import type { Vendor } from "./vendors.ts";

const github: Vendor = {
  name: "GitHub",
  purpose: "holds the code and runs the checks",
  cost: "free to the company",
  alternatives: "a self-hosted Forgejo",
  vettedIn: "#50",
  hosts: ["github.com"],
  actionPublishers: ["actions"],
};
const siteAddress = "https://joshuatreeshakespeare.github.io/website/";

describe("findUnlistedVendors", () => {
  test("names the file, the address and the register for an address no Vendor lists", () => {
    const files = [{ path: "hugo.toml", contents: 'donate = "https://www.zeffy.com/en-US/donation-form/jtsc"' }];

    expect(findUnlistedVendors(files, [github], siteAddress)).toEqual([
      "hugo.toml: reaches https://www.zeffy.com/en-US/donation-form/jtsc, whose host www.zeffy.com VENDORS.md doesn't list",
    ]);
  });

  test("names an address once in a file that reaches it twice", () => {
    const files = [{ path: "hugo.toml", contents: "https://www.zeffy.com/donate https://www.zeffy.com/donate" }];

    expect(findUnlistedVendors(files, [github], siteAddress)).toHaveLength(1);
  });

  test("finds nothing when a Vendor lists the address's host", () => {
    const files = [{ path: "harness/hugo-release.ts", contents: "https://github.com/gohugoio/hugo/releases" }];

    expect(findUnlistedVendors(files, [github], siteAddress)).toEqual([]);
  });

  test("leaves out a local address whose port is filled in when the script runs", () => {
    const files = [{ path: "scripts/report-visual-changes.ts", contents: "`http://localhost:${mainPort}/`" }];

    expect(findUnlistedVendors(files, [github], siteAddress)).toEqual([]);
  });

  test("leaves out an address that's only an example", () => {
    const files = [{ path: "harness/outside-links.test.ts", contents: '"https://example.org/moved"' }];

    expect(findUnlistedVendors(files, [github], siteAddress)).toEqual([]);
  });

  test("leaves out the site's own address", () => {
    const files = [{ path: "hugo.toml", contents: `baseURL = "${siteAddress}"` }];

    expect(findUnlistedVendors(files, [github], siteAddress)).toEqual([]);
  });

  test("names the file, the Action and the register for an Action whose publisher no Vendor lists", () => {
    const files = [{ path: ".github/workflows/checks.yml", contents: "      - uses: oven-sh/setup-bun@0c5077e5\n" }];

    expect(findUnlistedVendors(files, [github], siteAddress)).toEqual([
      ".github/workflows/checks.yml: uses the Action oven-sh/setup-bun@0c5077e5, whose publisher oven-sh VENDORS.md doesn't list",
    ]);
  });

  test("finds nothing when a Vendor lists the Action's publisher", () => {
    const files = [{ path: ".github/workflows/checks.yml", contents: "      - uses: actions/checkout@3d3c42e5\n" }];

    expect(findUnlistedVendors(files, [github], siteAddress)).toEqual([]);
  });

  test("looks for Actions only in workflows", () => {
    const files = [{ path: "harness/check-outside-links.test.ts", contents: "  uses: number[];\n" }];

    expect(findUnlistedVendors(files, [github], siteAddress)).toEqual([]);
  });
});
