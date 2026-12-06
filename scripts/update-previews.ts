import { cp, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { changePreviewFolder, changePreviewOfFolder } from "../harness/change-preview.ts";
import { git } from "../harness/git.ts";
import type { ChangePreview } from "../harness/idle-change-previews.ts";
import { previewsUpdate, type PreviewsChange } from "../harness/previews-update.ts";

const usage = [
  "Updating the previews repo needs a clone of it and one of:",
  "  publish <PR number> <commit> <Build|Rebuild> <built Change preview folder>",
  "  remove <PR number> [file to list the removed PR in]",
  "  remove-idle <file to list the removed PRs in>",
].join("\n");

const [clone, kind, ...rest] = process.argv.slice(2);
if (clone === undefined) throw new Error(usage);

function pullRequestNumber(argument: string | undefined): number {
  const number = Number(argument);
  if (!Number.isInteger(number)) throw new Error(`${usage}\nNot a PR number: ${argument}`);
  return number;
}

async function lastUpdated(folder: string): Promise<Date> {
  return new Date((await git(["-C", clone as string, "log", "-1", "--format=%cI", "--", folder])).trim());
}

async function changePreviews(): Promise<ChangePreview[]> {
  const folders = (await git(["-C", clone as string, "ls-tree", "-d", "--name-only", "HEAD"])).split("\n");
  const pullRequestNumbers = folders.map(changePreviewOfFolder).filter((number) => number !== undefined);
  return Promise.all(
    pullRequestNumbers.map(async (number) => ({
      pullRequestNumber: number,
      lastUpdated: await lastUpdated(changePreviewFolder(number)),
    })),
  );
}

type RequestedChange = { change: PreviewsChange; builtFolder?: string; removedFile?: string };

function publishing([number, commit, verb, builtFolder]: string[]): RequestedChange {
  if (commit === undefined || (verb !== "Build" && verb !== "Rebuild") || builtFolder === undefined) {
    throw new Error(usage);
  }
  return {
    change: { kind: "publish", pullRequestNumber: pullRequestNumber(number), commit, verb, now: new Date() },
    builtFolder,
  };
}

async function requestedChange(): Promise<RequestedChange> {
  if (kind === "publish") return publishing(rest);
  if (kind === "remove") {
    return { change: { kind, pullRequestNumber: pullRequestNumber(rest[0]) }, removedFile: rest[1] };
  }
  if (kind === "remove-idle" && rest[0] !== undefined) {
    return { change: { kind, previews: await changePreviews(), now: new Date() }, removedFile: rest[0] };
  }
  throw new Error(usage);
}

const { change, builtFolder, removedFile } = await requestedChange();
const update = previewsUpdate(change);
console.log(update.message);

for (const folder of update.removedFolders) await rm(join(clone, folder), { recursive: true, force: true });
if (update.publishedFolder !== undefined && builtFolder !== undefined) {
  await cp(builtFolder, join(clone, update.publishedFolder), { recursive: true });
}
for (const [path, contents] of Object.entries(update.writtenFiles)) await writeFile(join(clone, path), contents);

await git(["-C", clone, "add", "--all"]);
const staged = await Bun.$`git -C ${clone} diff --cached --quiet`.nothrow();
if (staged.exitCode !== 0) await git(["-C", clone, "commit", "--quiet", "--message", update.message]);
if (removedFile !== undefined) {
  await writeFile(removedFile, staged.exitCode !== 0 ? update.removedPullRequests.join(" ") : "");
}
