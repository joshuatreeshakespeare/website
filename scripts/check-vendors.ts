import { readBaseUrl } from "../harness/base-url.ts";
import { git } from "../harness/git.ts";
import { findUnlistedVendors } from "../harness/unlisted-vendors.ts";
import { isScannedForVendors } from "../harness/vendor-references.ts";
import { parseVendors } from "../harness/vendors.ts";

const paths = (await git(["ls-files", "-z"])).split("\0").filter(isScannedForVendors);
const files = await Promise.all(paths.map(async (path) => ({ path, contents: await Bun.file(path).text() })));

const problems = findUnlistedVendors(files, parseVendors(await Bun.file("VENDORS.md").text()), await readBaseUrl());
if (problems.length > 0) {
  console.error(problems.join("\n"));
  process.exit(1);
}
