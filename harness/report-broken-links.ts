import { type BrokenLink, brokenLinksIssueBody } from "./broken-links-issue.ts";
import type { Gh } from "./gh.ts";
import { openOrCommentOnIssue } from "./open-or-comment-on-issue.ts";

export async function reportBrokenLinks(brokenLinks: BrokenLink[], gh: Gh): Promise<void> {
  if (brokenLinks.length === 0) return;
  await openOrCommentOnIssue({ title: "Broken outside links", body: brokenLinksIssueBody(brokenLinks) }, gh);
}
