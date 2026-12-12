import { mkdtemp, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { tempLeftoversRefusal, unitTestsExitCode } from "../harness/temp-leftovers.ts";

const runTemp = await mkdtemp(join(tmpdir(), "unit-tests-"));
const testExitCode = await Bun.spawn(["bun", "test", ...process.argv.slice(2)], {
  env: { ...process.env, TMPDIR: runTemp },
  stdio: ["inherit", "inherit", "inherit"],
}).exited;
const leftovers = await readdir(runTemp);
await rm(runTemp, { recursive: true, force: true });
const refusal = tempLeftoversRefusal(leftovers);
if (refusal !== undefined) console.error(refusal);
process.exit(unitTestsExitCode(testExitCode, leftovers));
