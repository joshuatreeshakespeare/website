import type { Git } from "./git.ts";

export async function readChangedPaths(base: string, git: Git): Promise<string[]> {
  const output = await git(["diff", "--name-only", "-z", "--no-renames", `${base}...HEAD`]);
  return output.split("\0").filter((path) => path !== "");
}
