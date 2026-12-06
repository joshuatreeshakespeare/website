import type { Gh } from "./gh.ts";

export type Wait = (milliseconds: number) => Promise<void>;

const timeBetweenAsks = 5000;
const waitsBeforeGivingUp = 12;

export async function watchRun(gh: Gh, wait: Wait, workflow: string, commit: string): Promise<void> {
  let run = await newestRun(gh, workflow, commit);
  for (let waits = 0; run === undefined; waits++) {
    if (waits === waitsBeforeGivingUp) {
      throw new Error(`No ${workflow} run started on ${commit} within a minute`);
    }
    await wait(timeBetweenAsks);
    run = await newestRun(gh, workflow, commit);
  }
  await gh(["run", "watch", String(run), "--exit-status"]);
}

async function newestRun(gh: Gh, workflow: string, commit: string): Promise<number | undefined> {
  const runs = JSON.parse(
    await gh(["run", "list", "--workflow", workflow, "--commit", commit, "--limit", "1", "--json", "databaseId"]),
  ) as { databaseId: number }[];
  return runs[0]?.databaseId;
}
