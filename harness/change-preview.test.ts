import { describe, expect, test } from "bun:test";
import { changePreviewUrl } from "./change-preview.ts";

describe("changePreviewUrl", () => {
  test("addresses a PR's Change preview in its own folder on the previews site", () => {
    expect(changePreviewUrl(51)).toBe("https://joshuatreeshakespeare.github.io/website-previews/pr-51/");
  });

  test("addresses a PR's Change preview on another previews site", () => {
    expect(changePreviewUrl(51, "http://localhost:4804/website-previews/")).toBe(
      "http://localhost:4804/website-previews/pr-51/",
    );
  });
});
