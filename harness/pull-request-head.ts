export function pullRequestHead(references: string, pullRequestNumber: number): string {
  const lines = references
    .trim()
    .split("\n")
    .map((line) => line.split("\t"));
  const head = lines.find(([, name]) => name === `refs/pull/${pullRequestNumber}/head`)?.[0];
  if (head === undefined) {
    throw new Error(`#${pullRequestNumber} has no head in this repo, so it isn't a PR here`);
  }
  if (!lines.some(([commit, name]) => commit === head && name?.startsWith("refs/heads/"))) {
    throw new Error(
      `#${pullRequestNumber} comes from a fork, or its branch is gone: its head ${head} is no branch of this repo, so it gets no Change preview`,
    );
  }
  return head;
}
