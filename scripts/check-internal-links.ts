import { describeUnresolvedReference, findUnresolvedReferences } from "../harness/internal-links.ts";
import { readBuiltSite } from "../harness/read-built-site.ts";

const { baseURL } = Bun.TOML.parse(await Bun.file("hugo.toml").text()) as { baseURL: string };
const unresolved = findUnresolvedReferences(await readBuiltSite("public"), baseURL);
if (unresolved.length > 0) {
  console.error(unresolved.map(describeUnresolvedReference).join("\n"));
  process.exit(1);
}
