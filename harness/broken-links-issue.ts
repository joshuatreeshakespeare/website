import type { OutsideLink } from "./outside-links.ts";

export type BrokenLink = OutsideLink & { problem: string };

function brokenLinkLine({ url, pages, problem }: BrokenLink): string {
  return `- ${url} (${problem}) on ${pages.map((page) => `\`${page}\``).join(", ")}\n`;
}

export function brokenLinksIssueBody(brokenLinks: BrokenLink[]): string {
  return (
    "The weekly `check-outside-links` workflow found these outside links broken:\n\n" +
    brokenLinks.map(brokenLinkLine).join("")
  );
}
