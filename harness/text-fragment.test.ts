import { describe, expect, test } from "bun:test";
import { textFragmentLink } from "./text-fragment.ts";

const aboutPage = "https://joshuatreeshakespeare.github.io/website-previews/pr-124/about/";

describe("textFragmentLink", () => {
  test("links to the page with a text fragment of the whole text", () => {
    expect(textFragmentLink(aboutPage, "Our story")).toBe(`${aboutPage}#:~:text=Our%20story`);
  });

  test("encodes the dashes a text fragment reads as its own syntax", () => {
    expect(textFragmentLink(aboutPage, "Romeo-Juliet")).toBe(`${aboutPage}#:~:text=Romeo%2DJuliet`);
  });

  test("collapses the text's runs of whitespace into single spaces", () => {
    expect(textFragmentLink(aboutPage, "  Our\n   story ")).toBe(`${aboutPage}#:~:text=Our%20story`);
  });

  test("names a long text by its first and last words", () => {
    const text = "Shakespeare under the stars in the high desert every spring";

    expect(textFragmentLink(aboutPage, text)).toBe(
      `${aboutPage}#:~:text=Shakespeare%20under%20the,desert%20every%20spring`,
    );
  });
});
