export type Git = (args: string[]) => Promise<string>;

export async function readChangedPaths(base: string, git: Git): Promise<string[]> {
  const output = await git(["diff", "--name-only", "-z", "--no-renames", `${base}...HEAD`]);
  return output.split("\0").filter((path) => path !== "");
}
