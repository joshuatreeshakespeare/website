import { describe, expect, test } from "bun:test";
import { siteTestRun } from "./site-test-run.ts";

describe("siteTestRun", () => {
  test("is a Developer change when SITE_TEST_RUN isn't set", () => {
    expect(siteTestRun({})).toBe("Developer change");
  });

  test("is the Content change SITE_TEST_RUN names", () => {
    expect(siteTestRun({ SITE_TEST_RUN: "Content change" })).toBe("Content change");
  });

  test("is the weekly run on main SITE_TEST_RUN names", () => {
    expect(siteTestRun({ SITE_TEST_RUN: "Weekly on main" })).toBe("Weekly on main");
  });

  test("refuses a SITE_TEST_RUN that names no site-test run", () => {
    expect(() => siteTestRun({ SITE_TEST_RUN: "content" })).toThrow(
      'SITE_TEST_RUN is "content", which isn\'t "Developer change", "Content change" or "Weekly on main"',
    );
  });
});
