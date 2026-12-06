import { existsSync } from "node:fs";
import { findMissingChecks, parseBars } from "../harness/bars.ts";

const { scripts } = (await Bun.file("package.json").json()) as { scripts: Record<string, string> };
const checkExists = (check: string) => check in scripts || existsSync(check);

const problems = findMissingChecks(parseBars(await Bun.file("BARS.md").text()), checkExists);
if (problems.length > 0) {
  console.error(problems.join("\n"));
  process.exit(1);
}
