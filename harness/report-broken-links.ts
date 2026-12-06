import { type BrokenLink, brokenLinksIssueBody } from "./broken-links-issue.ts";
import type { Gh } from "./gh.ts";

const title = "Broken outside links";

async function findOpenBrokenLinksIssue(gh: Gh): Promise<number | undefined> {
  const openIssues = JSON.parse(
    await gh(["issue", "list", "--state", "open", "--search", `"${title}" in:title`, "--json", "number,title"]),
  ) as { number: number; title: string }[];
  return openIssues.find((issue) => issue.title === title)?.number;
}

export async function reportBrokenLinks(brokenLinks: BrokenLink[], gh: Gh): Promise<void> {
  if (brokenLinks.length === 0) return;
  const body = brokenLinksIssueBody(brokenLinks);
  const openIssue = await findOpenBrokenLinksIssue(gh);
  if (openIssue === undefined) await gh(["issue", "create", "--title", title, "--body", body]);
  else await gh(["issue", "comment", String(openIssue), "--body", body]);
}
