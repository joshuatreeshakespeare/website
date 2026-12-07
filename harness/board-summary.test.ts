import { describe, expect, test } from "bun:test";
import { boardSummary } from "./board-summary.ts";

const url = "https://github.com/joshuatreeshakespeare/website/issues/63";

describe("boardSummary", () => {
  test("counts the corrections in its heading", () => {
    const summary = boardSummary({ corrections: [], revived: [] }, false);

    expect(summary).toBe("### Sync the board: 0 correction(s)");
  });

  test("says when it was a dry run", () => {
    const summary = boardSummary({ corrections: [], revived: [] }, true);

    expect(summary).toBe("### Sync the board: 0 correction(s) (dry run)");
  });

  test("lists each reopened ticket", () => {
    const summary = boardSummary({ corrections: [], revived: [url] }, false);

    expect(summary.split("\n")[1]).toBe(`- Did reopen ${url}`);
  });

  test("lists each move with who last set the card", () => {
    const correction = {
      url,
      from: "In review",
      to: "In progress" as const,
      lastChangedBy: "github-project-automation",
      lastChangedAt: "2026-12-07T01:37:27Z",
    };

    const summary = boardSummary({ corrections: [correction], revived: [] }, true);

    expect(summary.split("\n")[1]).toBe(
      `- Would move ${url}: In review → In progress, last set by github-project-automation at 2026-12-07T01:37:27Z`,
    );
  });

  test("names a card that isn't on the board yet", () => {
    const correction = {
      url,
      from: undefined,
      to: "Done" as const,
      lastChangedBy: undefined,
      lastChangedAt: undefined,
    };

    const summary = boardSummary({ corrections: [correction], revived: [] }, false);

    expect(summary.split("\n")[1]).toBe(`- Did move ${url}: not on the board → Done`);
  });
});
