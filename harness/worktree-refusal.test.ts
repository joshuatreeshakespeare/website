import { describe, expect, test } from "bun:test";
import { worktreeRefusal } from "./worktree-refusal.ts";

describe("worktreeRefusal", () => {
  test("accepts a plain clone, whose .git is a folder", () => {
    const refusal = worktreeRefusal({ gitIsFolder: true });

    expect(refusal).toBeUndefined();
  });

  test("refuses a git worktree, whose .git is a file, asking for a plain clone", () => {
    const refusal = worktreeRefusal({ gitIsFolder: false });

    expect(refusal).toBe(
      "act can't run from a git worktree: its .git file points outside the folder act copies into the container, so `bun install` fails there. Run it from a plain clone (git clone --branch <branch> git@github.com:joshuatreeshakespeare/website.git).",
    );
  });
});
