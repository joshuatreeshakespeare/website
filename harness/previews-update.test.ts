import { describe, expect, test } from "bun:test";
import { previewsUpdate } from "./previews-update.ts";

const now = new Date("2026-12-06T12:00:00Z");

describe("previewsUpdate publishing a Change preview", () => {
  const publish = { kind: "publish", pullRequestNumber: 55, commit: "9f4129cdeadbeef", verb: "Build", now } as const;

  test("replaces the PR's folder with the built Change preview", () => {
    const update = previewsUpdate(publish);

    expect([update.removedFolders, update.publishedFolder]).toEqual([["pr-55"], "pr-55"]);
  });

  test("names the PR and the short commit it was built from in the commit message", () => {
    expect(previewsUpdate(publish).message).toBe("Build the Change preview of #55 from 9f4129c");
  });

  test("stamps the Change preview with the time it was published, so an unchanged build still refreshes it", () => {
    expect(previewsUpdate(publish).writtenFiles["pr-55/.published"]).toBe("2026-12-06T12:00:00.000Z\n");
  });

  test("asks every crawler to stay out of the previews site at its root", () => {
    expect(previewsUpdate(publish).writtenFiles["robots.txt"]).toBe("User-agent: *\nDisallow: /\n");
  });

  test("keeps GitHub Pages from running Jekyll on the previews site", () => {
    expect(previewsUpdate(publish).writtenFiles[".nojekyll"]).toBe("");
  });
});

describe("previewsUpdate removing a Change preview", () => {
  const remove = { kind: "remove", pullRequestNumber: 55 } as const;

  test("removes the PR's folder", () => {
    const update = previewsUpdate(remove);

    expect([update.removedFolders, update.publishedFolder]).toEqual([["pr-55"], undefined]);
  });

  test("names the PR in the commit message", () => {
    expect(previewsUpdate(remove).message).toBe("Remove the Change preview of #55");
  });

  test("names the PR whose Change preview it removes", () => {
    expect(previewsUpdate(remove).removedPullRequests).toEqual([55]);
  });

  test("keeps the previews site's root files", () => {
    expect(Object.keys(previewsUpdate(remove).writtenFiles)).toEqual(["robots.txt", ".nojekyll"]);
  });
});

describe("previewsUpdate removing the idle Change previews", () => {
  const removeIdle = {
    kind: "remove-idle",
    previews: [
      { pullRequestNumber: 51, lastUpdated: new Date("2026-11-28T12:00:00Z") },
      { pullRequestNumber: 52, lastUpdated: new Date("2026-12-05T12:00:00Z") },
      { pullRequestNumber: 53, lastUpdated: new Date("2026-11-20T12:00:00Z") },
    ],
    now,
  } as const;

  test("removes the folders of the Change previews idle for 7 days", () => {
    expect(previewsUpdate(removeIdle).removedFolders).toEqual(["pr-51", "pr-53"]);
  });

  test("names the idle period and the PRs in the commit message", () => {
    expect(previewsUpdate(removeIdle).message).toBe("Remove the Change previews idle for 7 days: #51, #53");
  });

  test("names the PRs whose Change previews it removes", () => {
    expect(previewsUpdate(removeIdle).removedPullRequests).toEqual([51, 53]);
  });

  test("publishes no Change preview", () => {
    expect(previewsUpdate(removeIdle).publishedFolder).toBeUndefined();
  });
});
