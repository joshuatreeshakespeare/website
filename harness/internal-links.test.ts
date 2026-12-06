import { describe, expect, test } from "bun:test";
import { describeUnresolvedReference, findUnresolvedReferences } from "./internal-links.ts";

const baseUrl = "https://joshuatreeshakespeare.github.io/website/";

describe("findUnresolvedReferences", () => {
  test("resolves a link to a built page", () => {
    const site = { "index.html": '<a href="/website/about/">About</a>', "about/index.html": "" };

    expect(findUnresolvedReferences(site, baseUrl)).toEqual([]);
  });

  test("reports a link to a missing page, naming the page and the link", () => {
    const site = { "about/index.html": '<a href="/website/workshop/">Workshop</a>' };

    expect(findUnresolvedReferences(site, baseUrl)).toEqual([{ page: "/about/", reference: "/website/workshop/" }]);
  });

  test("reports a missing image, naming the page and the image", () => {
    const site = { "about/index.html": '<img src="cast.jpg" alt="The cast">' };

    expect(findUnresolvedReferences(site, baseUrl)).toEqual([{ page: "/about/", reference: "cast.jpg" }]);
  });

  test("accepts a link to an address the 404 page deliberately answers", () => {
    const site = { "index.html": '<a href="/website/m/">Sign in</a>' };

    expect(findUnresolvedReferences(site, baseUrl, ["m/"])).toEqual([]);
  });

  test("accepts a link to any address under a folder the 404 page deliberately answers", () => {
    const site = { "index.html": '<a href="/website/m/account">My Account</a>' };

    expect(findUnresolvedReferences(site, baseUrl, ["m/"])).toEqual([]);
  });

  test("ignores a link to another site", () => {
    const site = { "index.html": '<a href="https://www.zeffy.com/en-US/donation-form/jtsc">Donate</a>' };

    expect(findUnresolvedReferences(site, baseUrl)).toEqual([]);
  });

  test("resolves a percent-encoded link to the page's folder", () => {
    const site = {
      "index.html": '<a href="/website/romeo-%26-juliet-auditions/">Auditions</a>',
      "romeo-&-juliet-auditions/index.html": "",
    };

    expect(findUnresolvedReferences(site, baseUrl)).toEqual([]);
  });

  test("resolves an image whose address escapes its ampersand", () => {
    const site = {
      "romeo-&-juliet-auditions/index.html": '<img src="/website/romeo-&amp;-juliet-auditions/liz.jpg" alt="Liz">',
      "romeo-&-juliet-auditions/liz.jpg": "",
    };

    expect(findUnresolvedReferences(site, baseUrl)).toEqual([]);
  });

  test("resolves a link to a page without its trailing slash", () => {
    const site = { "index.html": '<a href="/website/about">About</a>', "about/index.html": "" };

    expect(findUnresolvedReferences(site, baseUrl)).toEqual([]);
  });

  test("reports a link that leaves out the base URL's path", () => {
    const site = { "index.html": '<a href="/about/">About</a>', "about/index.html": "" };

    expect(findUnresolvedReferences(site, baseUrl)).toEqual([{ page: "/", reference: "/about/" }]);
  });

  test("ignores a link that isn't to a web page", () => {
    const site = { "index.html": '<a href="mailto:info@example.org">Email us</a>' };

    expect(findUnresolvedReferences(site, baseUrl)).toEqual([]);
  });
});

describe("describeUnresolvedReference", () => {
  test("names the page and the reference that doesn't resolve", () => {
    const description = describeUnresolvedReference({ page: "/about/", reference: "/website/workshop/" });

    expect(description).toBe("/about/: /website/workshop/ doesn't resolve");
  });
});
