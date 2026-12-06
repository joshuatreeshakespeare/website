import { describe, expect, test } from "bun:test";
import { idleChangePreviews } from "./idle-change-previews.ts";

const now = new Date("2026-12-06T12:00:00Z");

describe("idleChangePreviews", () => {
  test("chooses a Change preview last updated more than 7 days ago", () => {
    const previews = [{ pullRequestNumber: 51, lastUpdated: new Date("2026-11-28T12:00:00Z") }];

    expect(idleChangePreviews(previews, now)).toEqual([51]);
  });

  test("keeps a Change preview updated less than 7 days ago", () => {
    const previews = [{ pullRequestNumber: 52, lastUpdated: new Date("2026-11-30T12:00:01Z") }];

    expect(idleChangePreviews(previews, now)).toEqual([]);
  });

  test("chooses a Change preview last updated exactly 7 days ago", () => {
    const previews = [{ pullRequestNumber: 53, lastUpdated: new Date("2026-11-29T12:00:00Z") }];

    expect(idleChangePreviews(previews, now)).toEqual([53]);
  });
});
