import { join } from "node:path";
import type { BuiltSite } from "./internal-links.ts";

export async function readBuiltSite(folder: string): Promise<BuiltSite> {
  const site: BuiltSite = {};
  for await (const filePath of new Bun.Glob("**/*").scan(folder)) {
    site[filePath] = filePath.endsWith(".html") ? await Bun.file(join(folder, filePath)).text() : "";
  }
  return site;
}
