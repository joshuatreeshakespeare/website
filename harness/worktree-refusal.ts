export type DotGit = "folder" | "file" | "missing";

const plainClone =
  "Run it from a plain clone (git clone --branch <branch> git@github.com:joshuatreeshakespeare/website.git).";

const refusals: Record<DotGit, string | undefined> = {
  folder: undefined,
  file: `act can't run from a git worktree: its .git file points outside the folder act copies into the container, so \`bun install\` fails there. ${plainClone}`,
  missing: `act can't run without a .git folder: it reads the branch and commit to run from git. ${plainClone}`,
};

export function worktreeRefusal({ dotGit }: { dotGit: DotGit }): string | undefined {
  return refusals[dotGit];
}
