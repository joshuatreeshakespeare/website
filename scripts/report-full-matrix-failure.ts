import type { JSONReport } from "@playwright/test/reporter";
import { failingSiteTests, siteTestRunErrors } from "../harness/failing-site-tests.ts";
import { fullMatrixFailureIssue } from "../harness/full-matrix-failure-issue.ts";
import { gh } from "../harness/gh.ts";
import { openOrCommentOnIssue } from "../harness/open-or-comment-on-issue.ts";

const [runUrl, ...reportPaths] = process.argv.slice(2);
if (runUrl === undefined) throw new Error("report:full-matrix-failure needs the failing run's address");
const reports = await Promise.all(reportPaths.map(async (path) => (await Bun.file(path).json()) as JSONReport));
const failures = { failingTests: reports.flatMap(failingSiteTests), runErrors: reports.flatMap(siteTestRunErrors) };
await openOrCommentOnIssue(fullMatrixFailureIssue(runUrl, failures), gh);
