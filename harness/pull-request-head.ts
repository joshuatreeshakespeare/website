export type PullRequest = { number: number; isCrossRepository: boolean };

export function pullRequestHead(pullRequest: PullRequest): string {
  if (pullRequest.isCrossRepository) {
    throw new Error(
      `#${pullRequest.number} comes from a fork, so it gets no Change preview: a fork's code never runs beside the previews App's key`,
    );
  }
  return `refs/pull/${pullRequest.number}/head`;
}
