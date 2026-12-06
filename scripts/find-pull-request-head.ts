import { gh } from "../harness/gh.ts";
import { pullRequestHead, type PullRequest } from "../harness/pull-request-head.ts";

const pullRequestNumber = Number(process.argv[2]);
if (!Number.isInteger(pullRequestNumber)) {
  throw new Error(`Finding a PR's head needs a PR number, not ${process.argv[2]}`);
}

const pullRequest = JSON.parse(
  await gh(["pr", "view", String(pullRequestNumber), "--json", "number,isCrossRepository"]),
) as PullRequest;
console.log(pullRequestHead(pullRequest));
