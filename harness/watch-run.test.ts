import { describe, expect, test } from "bun:test";
import { watchRun } from "./watch-run.ts";

function standInGh(listings: { databaseId: number }[][]) {
  const commands: string[] = [];
  const gh = async (args: string[]) => {
    commands.push(`gh ${args.join(" ")}`);
    return args[1] === "list" ? JSON.stringify(listings.shift()) : "";
  };
  return { gh, commands };
}

const noWait = async () => {};

describe("watchRun", () => {
  test("asks GitHub for the workflow's newest run on the commit", async () => {
    const { gh, commands } = standInGh([[{ databaseId: 42 }]]);

    await watchRun(gh, noWait, "checks.yml", "9f4129cdeadbeef");

    expect(commands[0]).toBe("gh run list --workflow checks.yml --commit 9f4129cdeadbeef --limit 1 --json databaseId");
  });

  test("watches that run until it finishes, failing when it fails", async () => {
    const { gh, commands } = standInGh([[{ databaseId: 42 }]]);

    await watchRun(gh, noWait, "checks.yml", "9f4129cdeadbeef");

    expect(commands.slice(-1)).toEqual(["gh run watch 42 --exit-status"]);
  });

  test("asks again after a wait while GitHub hasn't started the run", async () => {
    const { gh, commands } = standInGh([[], [], [{ databaseId: 42 }]]);
    const waits: number[] = [];

    await watchRun(gh, async (milliseconds) => void waits.push(milliseconds), "checks.yml", "9f4129cdeadbeef");

    expect({ waits, watched: commands.slice(-1) }).toEqual({
      waits: [5000, 5000],
      watched: ["gh run watch 42 --exit-status"],
    });
  });

  test("fails when GitHub hasn't started the run within a minute", async () => {
    const { gh } = standInGh(Array.from({ length: 13 }, () => []));

    const watching = watchRun(gh, noWait, "checks.yml", "9f4129cdeadbeef");

    await expect(watching).rejects.toThrow("No checks.yml run started on 9f4129cdeadbeef within a minute");
  });
});
