import { describe, expect, test } from "bun:test";
import { fastChecksExitCode, runUntilFirstFailure } from "./fast-checks.ts";
import type { TimedCommand } from "./pre-commit-timing-record.ts";

function timedCommand(name: string, exitCode: number): TimedCommand {
  return { name, startedAt: "2026-12-06T10:00:00.000Z", durationMilliseconds: 42, exitCode };
}

function standInTimeCommand(failing: string) {
  return (name: string) => Promise.resolve(timedCommand(name, name === failing ? 1 : 0));
}

describe("runUntilFirstFailure", () => {
  test("stops at the first failing check", async () => {
    const timeCommand = standInTimeCommand("lint");

    const timedCommands = await runUntilFirstFailure(["check:bun", "lint", "typecheck"], timeCommand);

    expect(timedCommands.map((each) => each.name)).toEqual(["check:bun", "lint"]);
  });

  test("runs every check of a passing run", async () => {
    const timeCommand = standInTimeCommand("none");

    const timedCommands = await runUntilFirstFailure(["check:bun", "lint", "typecheck"], timeCommand);

    expect(timedCommands.map((each) => each.name)).toEqual(["check:bun", "lint", "typecheck"]);
  });
});

describe("fastChecksExitCode", () => {
  test("is the failing check's exit code", () => {
    const timedCommands = [timedCommand("check:bun", 0), timedCommand("typecheck", 2)];
    const exitCode = fastChecksExitCode(timedCommands);
    expect(exitCode).toBe(2);
  });

  test("is 0 when every check passed", () => {
    const timedCommands = [timedCommand("check:bun", 0), timedCommand("typecheck", 0)];
    const exitCode = fastChecksExitCode(timedCommands);
    expect(exitCode).toBe(0);
  });

  test("is 0 when no check ran", () => {
    const timedCommands: TimedCommand[] = [];
    const exitCode = fastChecksExitCode(timedCommands);
    expect(exitCode).toBe(0);
  });
});
