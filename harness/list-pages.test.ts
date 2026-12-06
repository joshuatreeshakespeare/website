import { describe, expect, test } from "bun:test";
import { parsePageList } from "./list-pages.ts";

const header = "path,slug,title,date,expiryDate,publishDate,draft,permalink,kind,section";
const date = "0001-01-01T00:00:00Z";

describe("parsePageList", () => {
  test("addresses each page Hugo lists by its permalink under the home page's", () => {
    const pageList = [
      header,
      `content/about/index.md,,About,${date},${date},${date},false,https://example.org/website/about/,page,`,
      `content/_index.md,,JTSC,${date},${date},${date},false,https://example.org/website/,home,`,
      "",
    ].join("\n");

    expect(parsePageList(pageList)).toEqual([
      { source: "content/about/index.md", page: "/about/" },
      { source: "content/_index.md", page: "/" },
    ]);
  });

  test("reads a title holding a comma, which Hugo quotes", () => {
    const pageList = [
      header,
      `content/_index.md,,JTSC,${date},${date},${date},false,https://example.org/,home,`,
      `content/romeo/index.md,,"Romeo, ""Juliet""",${date},${date},${date},false,https://example.org/romeo/,page,`,
    ].join("\n");

    expect(parsePageList(pageList)[1]).toEqual({ source: "content/romeo/index.md", page: "/romeo/" });
  });
});
