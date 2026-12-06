import { readBaseUrl } from "../harness/base-url.ts";
import { describeUnresolvedReference, findUnresolvedReferences } from "../harness/internal-links.ts";
import { readBuiltSite } from "../harness/read-built-site.ts";

const foldersThe404PageAnswers = ["m/"];

const unresolved = findUnresolvedReferences(
  await readBuiltSite("public"),
  await readBaseUrl(),
  foldersThe404PageAnswers,
);
if (unresolved.length > 0) {
  console.error(unresolved.map(describeUnresolvedReference).join("\n"));
  process.exit(1);
}
