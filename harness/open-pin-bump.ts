import type { Git } from "./changed-paths.ts";
import type { Gh } from "./gh.ts";
import type { PinBumpChange } from "./pin-bump-change.ts";
import { pinBumpFailureIssue } from "./pin-bump-failure-issue.ts";

export type WriteFile = (path: string, contents: string) => Promise<void>;
export type Outside = { git: Git; gh: Gh; writeFile: WriteFile };

export async function openPinBump(change: PinBumpChange, outside: Outside): Promise<void> {
  if ((await outside.git(["ls-remote", "--heads", "origin", change.branch])).trim() !== "") return;
  try {
    await pushPinBumpBranch(change, outside);
    await outside.gh([
      "pr",
      "create",
      "--base",
      "main",
      "--head",
      change.branch,
      "--title",
      change.title,
      "--body",
      change.body,
    ]);
  } catch (error) {
    await openFailureIssue(change, error as Error, outside.gh);
    throw error;
  }
  await outside.gh(["workflow", "run", "checks.yml", "--ref", change.branch]);
}

async function pushPinBumpBranch(change: PinBumpChange, { git, writeFile }: Outside) {
  await git(["switch", "--create", change.branch]);
  for (const [path, contents] of Object.entries(change.files)) await writeFile(path, contents);
  await git(["add", ...Object.keys(change.files)]);
  await git(["commit", "--message", change.title]);
  await git(["push", "origin", change.branch]);
  await git(["switch", "-"]);
}

async function openFailureIssue(change: PinBumpChange, error: Error, gh: Gh) {
  const { title, body } = pinBumpFailureIssue(change, error);
  await gh(["issue", "create", "--title", title, "--body", body]);
}
