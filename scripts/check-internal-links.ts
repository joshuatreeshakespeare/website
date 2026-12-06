import { readBaseUrl } from "../harness/base-url.ts";
import { changePreviewUrl } from "../harness/change-preview.ts";
import { describeUnresolvedReference, findUnresolvedReferences } from "../harness/internal-links.ts";
import { readBuiltSite } from "../harness/read-built-site.ts";

const foldersThe404PageAnswers = ["m/"];
const [changePreviewNumber] = process.argv.slice(2);
const baseUrl = changePreviewNumber === undefined ? await readBaseUrl() : changePreviewUrl(Number(changePreviewNumber));

const unresolved = findUnresolvedReferences(await readBuiltSite("public"), baseUrl, foldersThe404PageAnswers);
if (unresolved.length > 0) {
  console.error(unresolved.map(describeUnresolvedReference).join("\n"));
  process.exit(1);
}
