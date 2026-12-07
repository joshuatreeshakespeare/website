import { mkdir } from "node:fs/promises";
import { readStagedPaths } from "../harness/changed-paths.ts";
import { classifyChange } from "../harness/classify-change.ts";
import { git } from "../harness/git.ts";
import { buildPreCommitTimingRecord, type TimedCommand } from "../harness/pre-commit-timing-record.ts";

const fastChecks = [
  "check:bun",
  "install:missing-hugo",
  "format:check",
  "lint",
  "lint:css",
  "typecheck",
  "test:unit",
  "check:front-matter",
  "check:bars",
  "check:vendors",
];

const timedCommands: TimedCommand[] = [];
for (const name of fastChecks) {
  const timedCommand = await timeCommand(name);
  timedCommands.push(timedCommand);
  if (timedCommand.exitCode !== 0) break;
}

const record = buildPreCommitTimingRecord(
  {
    commit: (await git(["rev-parse", "HEAD"])).trim(),
    branch: (await git(["branch", "--show-current"])).trim(),
    classification: classifyChange(await readStagedPaths(git)),
  },
  timedCommands,
);
await mkdir(".timings", { recursive: true });
await Bun.write(
  `.timings/pre-commit-${new Date().toISOString().replaceAll(":", "-")}.json`,
  JSON.stringify(record, null, 2),
);

process.exit(timedCommands.at(-1)?.exitCode ?? 0);

async function timeCommand(name: string): Promise<TimedCommand> {
  const startedAt = new Date().toISOString();
  const start = performance.now();
  const exitCode = await Bun.spawn(["bun", "run", name], { stdio: ["inherit", "inherit", "inherit"] }).exited;
  return { name, startedAt, durationMilliseconds: Math.round(performance.now() - start), exitCode };
}
