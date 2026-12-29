import { describe, expect, test } from "bun:test";
import { worktreeRefusal } from "./worktree-refusal.ts";

describe("worktreeRefusal", () => {
  test("accepts a plain clone, whose .git is a folder", () => {
    const refusal = worktreeRefusal({ dotGit: "folder" });

    expect(refusal).toBeUndefined();
  });

  test("refuses a git worktree, whose .git is a file, asking for a plain clone", () => {
    const refusal = worktreeRefusal({ dotGit: "file" });

    expect(refusal).toBe(
      "act can't run from a git worktree: its .git file points outside the folder act copies into the container, so `bun install` fails there. Run it from a plain clone (git clone --branch <branch> git@github.com:joshuatreeshakespeare/website.git).",
    );
  });

  test("refuses a folder with no .git, asking for a plain clone", () => {
    const refusal = worktreeRefusal({ dotGit: "missing" });

    expect(refusal).toBe(
      "act can't run without a .git folder: it reads the branch and commit to run from git. Run it from a plain clone (git clone --branch <branch> git@github.com:joshuatreeshakespeare/website.git).",
    );
  });
});
