import { describe, expect, test } from "bun:test";
import { contentChangePages, type ListedPage } from "./content-change-pages.ts";

const listedPages: ListedPage[] = [
  { source: "content/_index.md", page: "/" },
  { source: "content/about/index.md", page: "/about/" },
  { source: "content/romeo-juliet-auditions/index.md", page: "/romeo-&-juliet-auditions/" },
];

describe("contentChangePages", () => {
  test("names the page whose own file changed", () => {
    expect(contentChangePages(["content/about/index.md"], listedPages)).toEqual(["/about/"]);
  });

  test("names the page whose folder holds a changed image", () => {
    expect(contentChangePages(["content/about/elks-lodge.jpg"], listedPages)).toEqual(["/about/"]);
  });

  test("names the home page for a changed image at the top of the content folder", () => {
    expect(contentChangePages(["content/banner.jpg"], listedPages)).toEqual(["/"]);
  });

  test("names a page once however many of its files changed", () => {
    const changedPaths = ["content/about/index.md", "content/about/elks-lodge.jpg"];

    expect(contentChangePages(changedPaths, listedPages)).toEqual(["/about/"]);
  });

  test("names both addresses of a page the change moves", () => {
    const mainAndChange = [...listedPages, { source: "content/about/index.md", page: "/about-us/" }];

    expect(contentChangePages(["content/about/index.md"], mainAndChange)).toEqual(["/about/", "/about-us/"]);
  });

  test("names a page by the address its settings give it, not its folder", () => {
    const changedPaths = ["content/romeo-juliet-auditions/index.md"];

    expect(contentChangePages(changedPaths, listedPages)).toEqual(["/romeo-&-juliet-auditions/"]);
  });
});
