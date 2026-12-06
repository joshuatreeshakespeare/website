import { describe, expect, test } from "bun:test";
import { shortCommit } from "./short-commit.ts";

describe("shortCommit", () => {
  test("shortens a full commit SHA to GitHub's 7 characters", () => {
    expect(shortCommit("9f4129cdeadbeef0123456789abcdef012345678")).toBe("9f4129c");
  });
});
