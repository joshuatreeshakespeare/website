import { describe, expect, test } from "bun:test";
import { readChangedPaths } from "./changed-paths.ts";

function standInGit(output: string) {
  return async (args: string[]) => {
    if (args.join(" ") !== "diff --name-only -z --no-renames origin/main...HEAD")
      throw new Error(`git ${args.join(" ")}`);
    return output;
  };
}

describe("readChangedPaths", () => {
  test("lists each path git diff names against the base", async () => {
    const git = standInGit("content/romeo-&-juliet-auditions/index.md\0layouts/index.html\0");

    const changedPaths = await readChangedPaths("origin/main", git);

    expect(changedPaths).toEqual(["content/romeo-&-juliet-auditions/index.md", "layouts/index.html"]);
  });

  test("lists no paths when git diff names none", async () => {
    expect(await readChangedPaths("origin/main", standInGit(""))).toEqual([]);
  });
});
