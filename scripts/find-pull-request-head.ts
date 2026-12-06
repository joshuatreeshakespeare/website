import { git } from "../harness/git.ts";
import { pullRequestHead } from "../harness/pull-request-head.ts";

const pullRequestNumber = Number(process.argv[2]);
if (!Number.isInteger(pullRequestNumber)) {
  throw new Error(`Finding a PR's head needs a PR number, not ${process.argv[2]}`);
}

const repository = process.argv[3];
if (repository === undefined) {
  throw new Error("Finding a PR's head needs the repo's address");
}

console.log(
  pullRequestHead(
    await git(["ls-remote", repository, "refs/heads/*", `refs/pull/${pullRequestNumber}/head`]),
    pullRequestNumber,
  ),
);
