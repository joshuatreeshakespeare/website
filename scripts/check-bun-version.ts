import { compareBunVersion } from "../harness/bun-version.ts";

const comparison = compareBunVersion(await Bun.file(".bun-version").text(), Bun.version);
if (!comparison.matches) {
  console.error(comparison.message);
  process.exit(1);
}
