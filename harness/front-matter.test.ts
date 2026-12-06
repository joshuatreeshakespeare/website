import { describe, expect, test } from "bun:test";
import { describeFrontMatterProblem, validateFrontMatter } from "./front-matter.ts";

describe("validateFrontMatter", () => {
  test("accepts front matter with every required setting", () => {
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

  test("accepts an image with its alt text", () => {
    const frontMatter = { title: "About", description: "Who we are.", image: "cast.jpg", imageAlt: "The cast" };

    expect(validateFrontMatter(frontMatter)).toEqual([]);
  });

  test("reports an image without its alt text", () => {
    const frontMatter = { title: "About", description: "Who we are.", image: "cast.jpg" };

    expect(validateFrontMatter(frontMatter)).toEqual(["imageAlt is missing, to say what the image shows"]);
  });

  test("reports an image that isn't text", () => {
    const frontMatter = { title: "About", description: "Who we are.", image: true };

    expect(validateFrontMatter(frontMatter)).toEqual(["image should be text"]);
  });

  test("accepts the name of a menu", () => {
    const frontMatter = { title: "About", description: "Who we are.", menu: "main" };

    expect(validateFrontMatter(frontMatter)).toEqual([]);
  });

  test("accepts a menu entry with its settings", () => {
    const frontMatter = { title: "About", description: "Who we are.", menu: { main: { weight: 2 } } };

    expect(validateFrontMatter(frontMatter)).toEqual([]);
  });

  test("reports a menu that is neither a name nor entries", () => {
    const frontMatter = { title: "About", description: "Who we are.", menu: 2 };

    expect(validateFrontMatter(frontMatter)).toEqual(["menu should name a menu or give its menu entries"]);
  });
});

describe("describeFrontMatterProblem", () => {
  test("describes a problem with the page it's on", () => {
    const description = describeFrontMatterProblem("content/about/index.md", "title is missing");

    expect(description).toBe("content/about/index.md: title is missing");
  });
});
