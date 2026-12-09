import { fullMatrixFailureIssue } from "../harness/full-matrix-failure-issue.ts";
import { gh } from "../harness/gh.ts";
import { openOrCommentOnIssue } from "../harness/open-or-comment-on-issue.ts";

const runUrl = process.argv[2];
if (runUrl === undefined) throw new Error("report:full-matrix-failure needs the failing run's address");
await openOrCommentOnIssue(fullMatrixFailureIssue(runUrl), gh);
