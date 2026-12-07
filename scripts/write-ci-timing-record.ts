import { mkdir } from "node:fs/promises";
import {
  buildCiTimingRecord,
  ciTimingRecordPath,
  classificationArgument,
  type RunView,
} from "../harness/ci-timing-record.ts";
import { gh } from "../harness/gh.ts";
import { timingRecordsFolder } from "../harness/timing-record.ts";

const classification = classificationArgument(process.argv[2] ?? "");

const runId = process.env.GITHUB_RUN_ID;
if (runId === undefined) throw new Error("A CI Timing record reads the run GITHUB_RUN_ID names, and it isn't set");

const run = JSON.parse(await gh(["run", "view", runId, "--json", "headSha,headBranch,jobs"])) as RunView;
await mkdir(timingRecordsFolder, { recursive: true });
await Bun.write(ciTimingRecordPath(runId), JSON.stringify(buildCiTimingRecord(run, classification), null, 2));
