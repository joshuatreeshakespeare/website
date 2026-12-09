import { describe, expect, test } from "bun:test";
import { findMissingChecks, parseBars } from "./bars.ts";

const accessibilityBar = `## Accessibility

### No accessibility violations

- Measure: axe violations on every built page
- Threshold: 0
- Checks: \`site-tests/accessibility.spec.ts\`
- Runs: Developer change only
`;

describe("parseBars", () => {
  test("reads a Bar under its area", () => {
    const bars = parseBars(accessibilityBar);

    expect(bars).toEqual([
      {
        area: "Accessibility",
        name: "No accessibility violations",
        measure: "axe violations on every built page",
        limit: { kind: "threshold", value: "0" },
        checks: ["site-tests/accessibility.spec.ts"],
        runs: "Developer change only",
      },
    ]);
  });

  test("reads a ratchet in place of a threshold", () => {
    const register = accessibilityBar.replace("- Threshold: 0", "- Ratchet: 92, never lower");

    expect(parseBars(register)[0]?.limit).toEqual({ kind: "ratchet", value: "92, never lower" });
  });

  test("reads every check a Bar names", () => {
    const register = accessibilityBar.replace(
      "- Checks: `site-tests/accessibility.spec.ts`",
      "- Checks: `lint`, `typecheck`",
    );

    expect(parseBars(register)[0]?.checks).toEqual(["lint", "typecheck"]);
  });

  test("puts each Bar under the area above it", () => {
    const register = `${accessibilityBar}\n${accessibilityBar.replace("## Accessibility", "## Code")}`;

    expect(parseBars(register).map((bar) => bar.area)).toEqual(["Accessibility", "Code"]);
  });

  test("ignores a field under a new area before its first Bar", () => {
    const register = `${accessibilityBar}\n## Code\n\n- Measure: not a Bar's\n`;

    expect(parseBars(register)[0]?.measure).toBe("axe violations on every built page");
  });

  test("ignores the words above the first area", () => {
    const register = `# Bars\n\nWhat a change must meet.\n\n${accessibilityBar}`;

    expect(parseBars(register)).toHaveLength(1);
  });

  test("refuses a Bar missing its measure, naming the Bar", () => {
    const register = accessibilityBar.replace("- Measure: axe violations on every built page\n", "");

    expect(() => parseBars(register)).toThrow(`BARS.md: the Bar "No accessibility violations" has no Measure`);
  });

  test("refuses a Bar with neither a threshold nor a ratchet, naming the Bar", () => {
    const register = accessibilityBar.replace("- Threshold: 0\n", "");

    expect(() => parseBars(register)).toThrow(
      `BARS.md: the Bar "No accessibility violations" has neither a Threshold nor a Ratchet`,
    );
  });

  test("reads a Bar that runs weekly on main", () => {
    const register = accessibilityBar.replace("Developer change only", "Weekly on main");

    expect(parseBars(register)[0]?.runs).toBe("Weekly on main");
  });

  test("refuses a Bar that runs at a time the checks don't know, naming the Bar", () => {
    const register = accessibilityBar.replace("Developer change only", "Sometimes");

    expect(() => parseBars(register)).toThrow(
      `BARS.md: the Bar "No accessibility violations" runs "Sometimes", which isn't Every change, Developer change only, Weekly against the Production site or Weekly on main`,
    );
  });
});

describe("findMissingChecks", () => {
  const bars = parseBars(accessibilityBar.replace("`site-tests/accessibility.spec.ts`", "`lint`, `lint:spelling`"));

  test("finds nothing when every check exists", () => {
    const checkExists = () => true;

    const missingChecks = findMissingChecks(bars, checkExists);

    expect(missingChecks).toEqual([]);
  });

  test("reports a check that doesn't exist, naming its Bar", () => {
    const checkExists = (check: string) => check === "lint";

    expect(findMissingChecks(bars, checkExists)).toEqual([
      `BARS.md: the Bar "No accessibility violations" names the check "lint:spelling", which doesn't exist`,
    ]);
  });
});
