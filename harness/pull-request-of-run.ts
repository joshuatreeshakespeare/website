import type { Gh } from "./gh.ts";

export type OpenPullRequest = { number: number; head: { sha: string } };

export type RunHead = { owner: string; branch: string; commit: string };

export function pullRequestOfRun(pulls: readonly OpenPullRequest[], headCommit: string): number | undefined {
  return pulls.find((pull) => pull.head.sha === headCommit)?.number;
}

export async function readPullRequestOfRun(gh: Gh, { owner, branch, commit }: RunHead): Promise<number | undefined> {
  const pulls = JSON.parse(
    await gh([
      "api",
      "--method",
      "GET",
      "repos/{owner}/{repo}/pulls",
      "-f",
      "state=open",
      "-f",
      `head=${owner}:${branch}`,
    ]),
  ) as OpenPullRequest[];
  return pullRequestOfRun(pulls, commit);
}
