import { changePreviewComment, forkComment } from "../harness/change-preview-comment.ts";
import { commentChangePreview } from "../harness/comment-change-preview.ts";
import { gh } from "../harness/gh.ts";

const pullRequestNumber = Number(process.argv[2]);
if (!Number.isInteger(pullRequestNumber)) {
  throw new Error(`Commenting on a Change preview needs a PR number, not ${process.argv[2]}`);
}

const commitOrFork = process.argv[3];
if (commitOrFork === undefined) {
  throw new Error("Commenting on a Change preview needs the commit it was built from, or --from-fork");
}

const body = commitOrFork === "--from-fork" ? forkComment() : changePreviewComment(pullRequestNumber, commitOrFork);
console.log(body);
await commentChangePreview(gh, pullRequestNumber, body);
