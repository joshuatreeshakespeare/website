import { describe, expect, test } from "bun:test";
import { brokenLinksIssueBody } from "./broken-links-issue.ts";

describe("brokenLinksIssueBody", () => {
  test("lists each broken link with its problem and the page it's on", () => {
    const brokenLinks = [
      { url: "https://www.zeffy.com/gone", pages: ["/"], problem: "HTTP 404" },
      { url: "https://example.org/moved", pages: ["/about/"], problem: "timed out" },
    ];

    const body = brokenLinksIssueBody(brokenLinks);

    expect(body).toBe(
      "The weekly `check-outside-links` workflow found these outside links broken:\n\n" +
        "- https://www.zeffy.com/gone (HTTP 404) on `/`\n" +
        "- https://example.org/moved (timed out) on `/about/`\n",
    );
  });

  test("names every page a broken link is on", () => {
    const brokenLinks = [{ url: "https://www.zeffy.com/gone", pages: ["/", "/about/"], problem: "HTTP 404" }];

    const body = brokenLinksIssueBody(brokenLinks);

    expect(body).toEndWith("- https://www.zeffy.com/gone (HTTP 404) on `/`, `/about/`\n");
  });
});
