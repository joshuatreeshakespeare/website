export function worktreeRefusal({ gitIsFolder }: { gitIsFolder: boolean }): string | undefined {
  if (gitIsFolder) return undefined;
  return "act can't run from a git worktree: its .git file points outside the folder act copies into the container, so `bun install` fails there. Run it from a plain clone (git clone --branch <branch> git@github.com:joshuatreeshakespeare/website.git).";
}
