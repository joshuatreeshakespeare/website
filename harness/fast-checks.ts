import type { TimedCommand } from "./pre-commit-timing-record.ts";

export const fastChecks = [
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

export type TimeCommand = (name: string) => Promise<TimedCommand>;

export async function runUntilFirstFailure(
  names: readonly string[],
  timeCommand: TimeCommand,
): Promise<TimedCommand[]> {
  const timedCommands: TimedCommand[] = [];
  for (const name of names) {
    const timedCommand = await timeCommand(name);
    timedCommands.push(timedCommand);
    if (timedCommand.exitCode !== 0) break;
  }
  return timedCommands;
}

export function fastChecksExitCode(timedCommands: readonly TimedCommand[]): number {
  return timedCommands.at(-1)?.exitCode ?? 0;
}
