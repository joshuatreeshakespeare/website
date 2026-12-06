import { readBaseUrl } from "../harness/base-url.ts";
import { brokenLinksIssueBody } from "../harness/broken-links-issue.ts";
import { checkOutsideLinks } from "../harness/check-outside-links.ts";
import { gh } from "../harness/gh.ts";
import { findOutsideLinks } from "../harness/outside-links.ts";
import { readBuiltSite } from "../harness/read-built-site.ts";
import { reportBrokenLinks } from "../harness/report-broken-links.ts";

const dryRun = process.argv.includes("--dry-run");
const links = findOutsideLinks(await readBuiltSite("public"), await readBaseUrl());
console.log(`Checking ${links.length} outside links.`);
const brokenLinks = await checkOutsideLinks(links, { fetch, sleep: Bun.sleep });
console.log(brokenLinks.length === 0 ? "No outside link is broken." : brokenLinksIssueBody(brokenLinks));
if (!dryRun) await reportBrokenLinks(brokenLinks, gh);
