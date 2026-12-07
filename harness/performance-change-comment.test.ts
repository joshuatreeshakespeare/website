import { describe, expect, test } from "bun:test";
import { isPerformanceChangeComment, performanceChangeComment } from "./performance-change-comment.ts";

const report = "## Performance-change report\n\nNo step changed by both 20% and 5 seconds.";

describe("performanceChangeComment", () => {
  test("marks the Performance-change report as this PR's one comment of its kind", () => {
    const comment = performanceChangeComment(report);

    expect(comment).toBe(
      "<!-- performance-change-report -->\n## Performance-change report\n\nNo step changed by both 20% and 5 seconds.",
    );
  });
});

describe("isPerformanceChangeComment", () => {
  test("recognises a comment made from a Performance-change report", () => {
    const comment = performanceChangeComment(report);
    const recognised = isPerformanceChangeComment(comment);
    expect(recognised).toBe(true);
  });

  test("passes over a comment that only quotes the report", () => {
    const quote = `> ${report}`;
    const recognised = isPerformanceChangeComment(quote);
    expect(recognised).toBe(false);
  });
});
