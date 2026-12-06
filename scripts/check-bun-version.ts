import { compareBunVersion } from "../harness/bun-version.ts";
import { pinnedTools } from "../harness/pinned-tools.ts";

const comparison = compareBunVersion(await Bun.file(pinnedTools.Bun.versionFile).text(), Bun.version);
if (!comparison.matches) {
  console.error(comparison.message);
  process.exit(1);
}
