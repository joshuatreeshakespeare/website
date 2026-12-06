import { readBaseUrl } from "../harness/base-url.ts";
import { describeUnresolvedReference, findUnresolvedReferences } from "../harness/internal-links.ts";
import { readBuiltSite } from "../harness/read-built-site.ts";

const unresolved = findUnresolvedReferences(await readBuiltSite("public"), await readBaseUrl());
if (unresolved.length > 0) {
  console.error(unresolved.map(describeUnresolvedReference).join("\n"));
  process.exit(1);
}
