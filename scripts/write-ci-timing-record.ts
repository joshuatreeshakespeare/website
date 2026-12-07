import { mkdir } from "node:fs/promises";
import { dirname } from "node:path";
import {
  buildCiTimingRecord,
  ciTimingRecordPath,
  classificationArgument,
  type RunView,
} from "../harness/ci-timing-record.ts";
import { gh } from "../harness/gh.ts";

const classification = classificationArgument(process.argv[2] ?? "");

const runId = process.env.GITHUB_RUN_ID;
if (runId === undefined) throw new Error("A CI Timing record reads the run GITHUB_RUN_ID names, and it isn't set");

const run = JSON.parse(await gh(["run", "view", runId, "--json", "headSha,headBranch,jobs"])) as RunView;
const path = ciTimingRecordPath(runId);
await mkdir(dirname(path), { recursive: true });
await Bun.write(path, JSON.stringify(buildCiTimingRecord(run, classification), null, 2));
