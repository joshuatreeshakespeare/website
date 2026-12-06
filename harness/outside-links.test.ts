import { describe, expect, test } from "bun:test";
import { findOutsideLinks } from "./outside-links.ts";

const baseUrl = "https://joshuatreeshakespeare.github.io/website/";

describe("findOutsideLinks", () => {
  test("lists a link to another site with the page it's on", () => {
    const site = { "about/index.html": '<a href="https://www.facebook.com/jtsc">Facebook</a>' };

    expect(findOutsideLinks(site, baseUrl)).toEqual([{ url: "https://www.facebook.com/jtsc", pages: ["/about/"] }]);
  });

  test("lists a link on several pages once, with each page it's on", () => {
    const site = {
      "index.html": '<a href="https://www.zeffy.com/donate">Donate</a>',
      "about/index.html": '<a href="https://www.zeffy.com/donate">Donate</a>',
    };

    expect(findOutsideLinks(site, baseUrl)).toEqual([{ url: "https://www.zeffy.com/donate", pages: ["/", "/about/"] }]);
  });

  test("leaves out a link within the site", () => {
    const site = { "index.html": '<a href="/website/about/">About</a>', "about/index.html": "" };

    expect(findOutsideLinks(site, baseUrl)).toEqual([]);
  });

  test("leaves out a link that isn't to a web page", () => {
    const site = { "index.html": '<a href="mailto:info@example.org">Email us</a>' };

    expect(findOutsideLinks(site, baseUrl)).toEqual([]);
  });
});
