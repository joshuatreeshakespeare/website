import { describe, expect, test } from "bun:test";
import { changePreviewComment, forkComment, removedComment } from "./change-preview-comment.ts";

describe("changePreviewComment", () => {
  test("links the Change preview built from the PR's latest commit", () => {
    const comment = changePreviewComment(52, "9f4129cdeadbeef");

    expect(comment).toBe(
      "<!-- change-preview -->\n" +
        "The Change preview of this pull request, built from 9f4129c, is at " +
        "https://joshuatreeshakespeare.github.io/website-previews/pr-52/\n\n" +
        "It's rebuilt on every push, and search engines are asked not to list it. " +
        "GitHub Pages can take a minute or two to show the latest build.\n",
    );
  });
});

describe("forkComment", () => {
  test("explains why a PR from a fork gets no Change preview", () => {
    expect(forkComment()).toBe(
      "<!-- change-preview -->\n" +
        "This pull request comes from a fork, so it gets no Change preview: " +
        "a fork's workflows can't hold the key that pushes Change previews to their site. " +
        "Its Intended changes are still checked.\n",
    );
  });
});

describe("removedComment", () => {
  test("says the Change preview was removed when its PR was merged or closed", () => {
    expect(removedComment("closed")).toBe(
      "<!-- change-preview -->\n" +
        "The Change preview of this pull request was removed because the pull request was merged or closed.\n\n" +
        "To bring it back, run the rebuild-change-preview workflow with this pull request's number: " +
        "https://github.com/joshuatreeshakespeare/website/actions/workflows/rebuild-change-preview.yml\n",
    );
  });

  test("says the Change preview was removed when it was idle for 7 days", () => {
    expect(removedComment("idle")).toBe(
      "<!-- change-preview -->\n" +
        "The Change preview of this pull request was removed because it wasn't rebuilt for 7 days.\n\n" +
        "To bring it back, run the rebuild-change-preview workflow with this pull request's number: " +
        "https://github.com/joshuatreeshakespeare/website/actions/workflows/rebuild-change-preview.yml\n",
    );
  });

  test("says the Change preview was removed when someone ran the remove workflow", () => {
    expect(removedComment("by hand")).toBe(
      "<!-- change-preview -->\n" +
        "The Change preview of this pull request was removed because someone ran the remove-change-preview workflow.\n\n" +
        "To bring it back, run the rebuild-change-preview workflow with this pull request's number: " +
        "https://github.com/joshuatreeshakespeare/website/actions/workflows/rebuild-change-preview.yml\n",
    );
  });
});
