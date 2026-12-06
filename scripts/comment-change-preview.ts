import { changePreviewComment, forkComment, removedComment } from "../harness/change-preview-comment.ts";
import { commentChangePreview } from "../harness/comment-change-preview.ts";
import { gh } from "../harness/gh.ts";

const pullRequestNumber = Number(process.argv[2]);
if (!Number.isInteger(pullRequestNumber)) {
  throw new Error(`Commenting on a Change preview needs a PR number, not ${process.argv[2]}`);
}

const subject = process.argv[3];
if (subject === undefined) {
  throw new Error(
    "Commenting on a Change preview needs the commit it was built from, --from-fork, --removed-on-close or --removed-idle",
  );
}

const comments: Record<string, () => string> = {
  "--from-fork": forkComment,
  "--removed-on-close": () => removedComment("closed"),
  "--removed-idle": () => removedComment("idle"),
};

const body = comments[subject]?.() ?? changePreviewComment(pullRequestNumber, subject);
console.log(body);
await commentChangePreview(gh, pullRequestNumber, body);
