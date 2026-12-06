import { rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { changePreviewFolder, changePreviewOfFolder } from "../harness/change-preview.ts";
import { git } from "../harness/git.ts";
import { idleChangePreviews, idleDays } from "../harness/idle-change-previews.ts";

const previewsClone = process.argv[2];
if (previewsClone === undefined) {
  throw new Error("Removing idle Change previews needs a clone of the previews repo");
}

const removedFile = process.argv[3];
if (removedFile === undefined) {
  throw new Error("Removing idle Change previews needs a file to list the PRs whose Change previews it removes");
}

const folders = (await git(["-C", previewsClone, "ls-tree", "-d", "--name-only", "HEAD"])).split("\n");
const previews = await Promise.all(
  folders
    .map(changePreviewOfFolder)
    .filter((pullRequestNumber) => pullRequestNumber !== undefined)
    .map(async (pullRequestNumber) => ({
      pullRequestNumber,
      lastUpdated: new Date(
        (
          await git(["-C", previewsClone, "log", "-1", "--format=%cI", "--", changePreviewFolder(pullRequestNumber)])
        ).trim(),
      ),
    })),
);

const idle = idleChangePreviews(previews, new Date());
for (const pullRequestNumber of idle) {
  console.log(`Removing the Change preview of #${pullRequestNumber}, idle for ${idleDays} days`);
  await rm(join(previewsClone, changePreviewFolder(pullRequestNumber)), { recursive: true });
}
await writeFile(removedFile, idle.join(" "));
