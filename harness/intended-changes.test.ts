import { describe, expect, test } from "bun:test";
import { parseIntendedChanges } from "./intended-changes.ts";

describe("parseIntendedChanges", () => {
  test("reads each page listed under the Intended changes heading", () => {
    const description = "## Intended changes\n\n- `/about/`\n- `/workshop/`\n";

    expect(parseIntendedChanges(description)).toEqual(["/about/", "/workshop/"]);
  });

  test("ignores pages listed under another heading", () => {
    const description =
      "## What changed\n\n- `/about/`\n\n## Intended changes\n\n- `/workshop/`\n\n## Notes\n\n- `/`\n";

    expect(parseIntendedChanges(description)).toEqual(["/workshop/"]);
  });

  test("declares nothing when the description has no Intended changes heading", () => {
    expect(parseIntendedChanges("## What changed\n\n- `/about/`\n")).toEqual([]);
  });

  test("reads a description with Windows line endings, as GitHub sends one edited in the browser", () => {
    const description = "## Intended changes\r\n\r\n- `/about/`\r\n";

    expect(parseIntendedChanges(description)).toEqual(["/about/"]);
  });

  test("ignores the template's example, which sits inside a comment", () => {
    const description = "## Intended changes\n\n<!--\n- `/about/`\n-->\n\n- `/workshop/`\n";

    expect(parseIntendedChanges(description)).toEqual(["/workshop/"]);
  });
});
