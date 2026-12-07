import { mkdir } from "node:fs/promises";
import { buildCiTimingRecord, type RunView } from "../harness/ci-timing-record.ts";
import type { ChangeKind } from "../harness/classify-change.ts";
import { gh } from "../harness/gh.ts";

const changeKinds: ChangeKind[] = ["Content change", "Developer change"];
const classificationArgument = process.argv[2] ?? "";
const classification = changeKinds.find((kind) => kind === classificationArgument);
if (classificationArgument !== "" && classification === undefined) {
  throw new Error(`A CI Timing record's classification is a change kind or empty, not "${classificationArgument}"`);
}

const runId = process.env.GITHUB_RUN_ID;
if (runId === undefined) throw new Error("A CI Timing record reads the run GITHUB_RUN_ID names, and it isn't set");

const run = JSON.parse(await gh(["run", "view", runId, "--json", "headSha,headBranch,jobs"])) as RunView;
await mkdir(".timings", { recursive: true });
await Bun.write(`.timings/ci-${runId}.json`, JSON.stringify(buildCiTimingRecord(run, classification), null, 2));
