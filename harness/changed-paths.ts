import type { Git } from "./git.ts";

export async function readChangedPaths(base: string, git: Git): Promise<string[]> {
  return paths(await git(["diff", "--name-only", "-z", "--no-renames", `${base}...HEAD`]));
}

export async function readStagedPaths(git: Git): Promise<string[]> {
  return paths(await git(["diff", "--cached", "--name-only", "-z", "--no-renames"]));
}

function paths(output: string): string[] {
  return output.split("\0").filter((path) => path !== "");
}
