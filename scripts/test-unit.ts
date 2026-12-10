import { mkdtemp, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { tempLeftoversRefusal } from "../harness/temp-leftovers.ts";

const runTemp = await mkdtemp(join(tmpdir(), "unit-tests-"));
const testExitCode = await Bun.spawn(["bun", "test", ...process.argv.slice(2)], {
  env: { ...process.env, TMPDIR: runTemp },
  stdio: ["inherit", "inherit", "inherit"],
}).exited;
const refusal = tempLeftoversRefusal(await readdir(runTemp));
await rm(runTemp, { recursive: true, force: true });
if (refusal !== undefined) console.error(refusal);
process.exit(testExitCode !== 0 ? testExitCode : refusal === undefined ? 0 : 1);
