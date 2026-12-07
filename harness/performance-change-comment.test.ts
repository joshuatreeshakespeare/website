import { describe, expect, test } from "bun:test";
import { isPerformanceChangeComment, performanceChangeComment } from "./performance-change-comment.ts";

const report = "## Performance-change report\n\nNo step changed by both 20% and 5 seconds.";

describe("performanceChangeComment", () => {
  test("marks the Performance-change report as this PR's one comment of its kind", () => {
    expect(performanceChangeComment(report)).toBe(
      "<!-- performance-change-report -->\n## Performance-change report\n\nNo step changed by both 20% and 5 seconds.",
    );
  });
});

describe("isPerformanceChangeComment", () => {
  test("recognises a comment made from a Performance-change report", () => {
    expect(isPerformanceChangeComment(performanceChangeComment(report))).toBe(true);
  });

  test("passes over a comment that only quotes the report", () => {
    expect(isPerformanceChangeComment(`> ${report}`)).toBe(false);
  });
});
