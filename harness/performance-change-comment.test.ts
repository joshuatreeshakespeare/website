import { describe, expect, test } from "bun:test";
import {
  hasPerformanceChangeReport,
  isPerformanceChangeComment,
  performanceChangeComment,
  readHasPerformanceChangeReport,
} from "./performance-change-comment.ts";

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

describe("hasPerformanceChangeReport", () => {
  test("finds the report among the run's artifacts", () => {
    const artifacts = [
      { name: "timings", expired: false },
      { name: "performance-change-report", expired: false },
    ];
    const found = hasPerformanceChangeReport(artifacts);
    expect(found).toBe(true);
  });

  test("finds none when the run uploaded no report", () => {
    const artifacts = [{ name: "timings", expired: false }];
    const found = hasPerformanceChangeReport(artifacts);
    expect(found).toBe(false);
  });

  test("finds none when the run's report has expired", () => {
    const artifacts = [{ name: "performance-change-report", expired: true }];
    const found = hasPerformanceChangeReport(artifacts);
    expect(found).toBe(false);
  });
});

describe("readHasPerformanceChangeReport", () => {
  test("reads the run's artifacts from GitHub", async () => {
    const gh = (args: string[]) => {
      if (args.join(" ") !== "api repos/{owner}/{repo}/actions/runs/20012345678/artifacts?per_page=100")
        throw new Error(`gh ${args.join(" ")}`);
      return Promise.resolve(
        JSON.stringify({ total_count: 1, artifacts: [{ id: 5, name: "performance-change-report", expired: false }] }),
      );
    };

    const found = await readHasPerformanceChangeReport(gh, "20012345678");

    expect(found).toBe(true);
  });
});
