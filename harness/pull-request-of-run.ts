export type OpenPullRequest = { number: number; head: { sha: string } };

export function pullRequestOfRun(pulls: readonly OpenPullRequest[], headCommit: string): number | undefined {
  return pulls.find((pull) => pull.head.sha === headCommit)?.number;
}
