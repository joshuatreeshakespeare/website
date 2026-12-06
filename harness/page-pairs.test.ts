import { describe, expect, test } from "bun:test";
import { pairPages } from "./page-pairs.ts";

describe("pairPages", () => {
  test("pairs a page both sites have", () => {
    expect(pairPages(["/about/"], ["/about/"])).toEqual([{ page: "/about/", kind: "on both sites" }]);
  });

  test("marks a page only the change has as a new page", () => {
    expect(pairPages([], ["/workshop/"])).toEqual([{ page: "/workshop/", kind: "new page" }]);
  });

  test("marks a page only main has as a removed page", () => {
    expect(pairPages(["/workshop/"], [])).toEqual([{ page: "/workshop/", kind: "removed page" }]);
  });

  test("orders the pages by path", () => {
    const pairs = pairPages(["/workshop/", "/"], ["/about/", "/"]);

    expect(pairs.map(({ page }) => page)).toEqual(["/", "/about/", "/workshop/"]);
  });
});
