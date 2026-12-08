import { mkdir } from "node:fs/promises";
import { dirname } from "node:path";
import {
  buildCiTimingRecord,
  ciTimingRecordPath,
  classificationArgument,
  type RunView,
} from "../harness/ci-timing-record.ts";
import { gh } from "../harness/gh.ts";
import { requiredEnvironment } from "../harness/required-environment.ts";

const classification = classificationArgument(process.argv[2] ?? "");

const runId = requiredEnvironment(process.env, "GITHUB_RUN_ID", "A CI Timing record");

const run = JSON.parse(await gh(["run", "view", runId, "--json", "headSha,headBranch,jobs"])) as RunView;
const path = ciTimingRecordPath(runId);
await mkdir(dirname(path), { recursive: true });
await Bun.write(path, JSON.stringify(buildCiTimingRecord(run, classification), null, 2));
