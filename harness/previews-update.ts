import { changePreviewFolder } from "./change-preview.ts";
import { idleChangePreviews, idleDays, type ChangePreview } from "./idle-change-previews.ts";
import { shortCommit } from "./short-commit.ts";

export type PreviewsChange =
  | { kind: "publish"; pullRequestNumber: number; commit: string; verb: "Build" | "Rebuild"; now: Date }
  | { kind: "remove"; pullRequestNumber: number }
  | { kind: "remove-idle"; previews: readonly ChangePreview[]; now: Date };

export type PreviewsUpdate = {
  removedFolders: string[];
  publishedFolder: string | undefined;
  writtenFiles: Record<string, string>;
  message: string;
  removedPullRequests: number[];
};

const rootFiles = {
  "robots.txt": "User-agent: *\nDisallow: /\n",
  ".nojekyll": "",
};

function removal(removedPullRequests: number[], message: string): PreviewsUpdate {
  return {
    removedFolders: removedPullRequests.map(changePreviewFolder),
    publishedFolder: undefined,
    writtenFiles: rootFiles,
    message,
    removedPullRequests,
  };
}

export function previewsUpdate(change: PreviewsChange): PreviewsUpdate {
  switch (change.kind) {
    case "publish": {
      const folder = changePreviewFolder(change.pullRequestNumber);
      return {
        removedFolders: [folder],
        publishedFolder: folder,
        writtenFiles: { ...rootFiles, [`${folder}/.published`]: `${change.now.toISOString()}\n` },
        message: `${change.verb} the Change preview of #${change.pullRequestNumber} from ${shortCommit(change.commit)}`,
        removedPullRequests: [],
      };
    }
    case "remove":
      return removal([change.pullRequestNumber], `Remove the Change preview of #${change.pullRequestNumber}`);
    case "remove-idle": {
      const idle = idleChangePreviews(change.previews, change.now);
      const pullRequests = idle.map((pullRequestNumber) => `#${pullRequestNumber}`).join(", ");
      return removal(idle, `Remove the Change previews idle for ${idleDays} days: ${pullRequests}`);
    }
  }
}
