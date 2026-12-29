import { describe, expect, test } from "bun:test";
import { changePreviewFolder, changePreviewOfFolder, changePreviewOfRun, changePreviewUrl } from "./change-preview.ts";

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

describe("changePreviewFolder", () => {
  test("names the previews repo's folder that holds a PR's Change preview", () => {
    expect(changePreviewFolder(51)).toBe("pr-51");
  });
});

describe("changePreviewOfFolder", () => {
  test("reads the PR number a Change preview's folder is named for", () => {
    expect(changePreviewOfFolder("pr-51")).toBe(51);
  });

  test("finds no Change preview in a folder named otherwise", () => {
    expect(changePreviewOfFolder("assets")).toBeUndefined();
  });
});

describe("changePreviewOfRun", () => {
  test("addresses the Change preview of the pull request the run checks", () => {
    expect(changePreviewOfRun({ CHANGE_PREVIEW_PULL_REQUEST: "124" })).toBe(
      "https://joshuatreeshakespeare.github.io/website-previews/pr-124/",
    );
  });

  test("finds no Change preview for a run whose pull request has none", () => {
    expect(changePreviewOfRun({ CHANGE_PREVIEW_PULL_REQUEST: "" })).toBeUndefined();
  });

  test("finds no Change preview for a run outside a pull request", () => {
    expect(changePreviewOfRun({})).toBeUndefined();
  });
});
