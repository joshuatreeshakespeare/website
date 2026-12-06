import { describe, expect, test } from "bun:test";
import { pagePath, pagePaths, pageUrl } from "./page-paths.ts";

describe("pagePath", () => {
  test("addresses a folder's index.html by its folder", () => {
    expect(pagePath("about/index.html")).toBe("/about/");
  });

  test("addresses the top index.html as the home page", () => {
    expect(pagePath("index.html")).toBe("/");
  });

  test("addresses another HTML file by its name", () => {
    expect(pagePath("404.html")).toBe("/404.html");
  });
});

describe("pagePaths", () => {
  test("lists only the HTML files", () => {
    expect(pagePaths(["index.html", "css/site.css", "about/index.html"])).toEqual(["/", "/about/"]);
  });
});

describe("pageUrl", () => {
  test("addresses a page under the site's path", () => {
    expect(pageUrl("/about/", "http://localhost:4801/website/")).toBe("http://localhost:4801/website/about/");
  });
});
