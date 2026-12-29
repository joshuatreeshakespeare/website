import type { Gh } from "./gh.ts";

export type Issue = { title: string; body: string };

async function findOpenIssueTitled(title: string, gh: Gh): Promise<number | undefined> {
  const openIssues = JSON.parse(
    await gh(["issue", "list", "--state", "open", "--search", `"${title}" in:title`, "--json", "number,title"]),
  ) as { number: number; title: string }[];
  return openIssues.find((issue) => issue.title === title)?.number;
}

export async function openOrCommentOnIssue({ title, body }: Issue, gh: Gh): Promise<void> {
  const openIssue = await findOpenIssueTitled(title, gh);
  if (openIssue === undefined) await gh(["issue", "create", "--title", title, "--body", body]);
  else await gh(["issue", "comment", String(openIssue), "--body", body]);
}
