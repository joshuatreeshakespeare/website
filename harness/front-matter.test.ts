import { describe, expect, test } from "bun:test";
import { validateFrontMatter } from "./front-matter.ts";

describe("validateFrontMatter", () => {
  test("accepts a title and a description", () => {
    const frontMatter = { title: "About", description: "Who we are." };

    expect(validateFrontMatter(frontMatter)).toEqual([]);
  });

  test("reports a missing title", () => {
    const frontMatter = { description: "Who we are." };

    expect(validateFrontMatter(frontMatter)).toEqual(["title is missing"]);
  });

  test("reports a missing description", () => {
    const frontMatter = { title: "About" };

    expect(validateFrontMatter(frontMatter)).toEqual(["description is missing"]);
  });

  test("reports a title that isn't text", () => {
    const frontMatter = { title: 1599, description: "Who we are." };

    expect(validateFrontMatter(frontMatter)).toEqual(["title should be text"]);
  });

  test("reports a key the site doesn't know", () => {
    const frontMatter = { title: "About", description: "Who we are.", tittle: "About" };

    expect(validateFrontMatter(frontMatter)).toEqual(["tittle isn't a setting the site knows"]);
  });
});
