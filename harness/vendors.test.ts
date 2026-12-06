import { describe, expect, test } from "bun:test";
import { parseVendors } from "./vendors.ts";

const zeffyVendor = `### Zeffy

- Purpose: takes donations and sells tickets
- Cost: free to the company
- Alternatives considered: Open Collective, a self-hosted Pretix
- Vetted in: #50
- Reaches: \`www.zeffy.com\`
`;

describe("parseVendors", () => {
  test("reads a Vendor with the addresses it reaches", () => {
    const vendors = parseVendors(zeffyVendor);

    expect(vendors).toEqual([
      {
        name: "Zeffy",
        purpose: "takes donations and sells tickets",
        cost: "free to the company",
        alternatives: "Open Collective, a self-hosted Pretix",
        vettedIn: "#50",
        hosts: ["www.zeffy.com"],
        actionPublishers: [],
      },
    ]);
  });

  test("reads the publishers of the Actions a Vendor runs", () => {
    const register = `${zeffyVendor}- Actions: \`actions\`, \`oven-sh\`\n`;

    expect(parseVendors(register)[0]?.actionPublishers).toEqual(["actions", "oven-sh"]);
  });

  test("ignores the words under other headings", () => {
    const register = `# Vendors\n\n## Proposing a Vendor\n\n- Purpose: not a Vendor\n\n## Vendors\n\n${zeffyVendor}`;

    expect(parseVendors(register).map((vendor) => vendor.name)).toEqual(["Zeffy"]);
  });

  test("refuses a Vendor missing its vetting issue, naming the Vendor", () => {
    const register = zeffyVendor.replace("- Vetted in: #50\n", "");

    expect(() => parseVendors(register)).toThrow(`VENDORS.md: the Vendor "Zeffy" has no Vetted in`);
  });
});
