import { mkdir } from "node:fs/promises";
import { dirname } from "node:path";
import { readStagedPaths } from "../harness/changed-paths.ts";
import { fastChecks, fastChecksExitCode, runUntilFirstFailure } from "../harness/fast-checks.ts";
import { git } from "../harness/git.ts";
import {
  buildPreCommitTimingRecord,
  preCommitTimingRecordPath,
  ranByPreCommit,
  type TimedCommand,
} from "../harness/pre-commit-timing-record.ts";

const timedCommands = await runUntilFirstFailure(fastChecks, timeCommand);

if (ranByPreCommit(process.argv.slice(2))) {
  const record = buildPreCommitTimingRecord(
    {
      commit: (await git(["rev-parse", "HEAD"])).trim(),
      branch: (await git(["branch", "--show-current"])).trim(),
      stagedPaths: await readStagedPaths(git),
    },
    timedCommands,
  );
  const path = preCommitTimingRecordPath(new Date());
  await mkdir(dirname(path), { recursive: true });
  await Bun.write(path, JSON.stringify(record, null, 2));
}

process.exit(fastChecksExitCode(timedCommands));

async function timeCommand(name: string): Promise<TimedCommand> {
  const startedAt = new Date().toISOString();
  const start = performance.now();
  const exitCode = await Bun.spawn(["bun", "run", name], { stdio: ["inherit", "inherit", "inherit"] }).exited;
  return { name, startedAt, durationMilliseconds: Math.round(performance.now() - start), exitCode };
}
