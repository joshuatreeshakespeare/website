import {
  changePreviewComment,
  forkComment,
  isChangePreviewComment,
  removedComment,
} from "../harness/change-preview-comment.ts";
import { commentInPlace } from "../harness/comment-in-place.ts";
import { gh } from "../harness/gh.ts";

const pullRequestNumber = Number(process.argv[2]);
if (!Number.isInteger(pullRequestNumber)) {
  throw new Error(`Commenting on a Change preview needs a PR number, not ${process.argv[2]}`);
}

const subject = process.argv[3];
if (subject === undefined) {
  throw new Error(
    "Commenting on a Change preview needs the commit it was built from, --from-fork, --removed-on-close, --removed-idle or --removed-by-hand",
  );
}

const comments: Record<string, () => string> = {
  "--from-fork": forkComment,
  "--removed-on-close": () => removedComment("closed"),
  "--removed-idle": () => removedComment("idle"),
  "--removed-by-hand": () => removedComment("by hand"),
};

const body = comments[subject]?.() ?? changePreviewComment(pullRequestNumber, subject);
console.log(body);
await commentInPlace(gh, pullRequestNumber, body, isChangePreviewComment);
