import { gh } from "../harness/gh.ts";
import { git } from "../harness/git.ts";
import { watchRun } from "../harness/watch-run.ts";

const workflow = process.argv[2];
if (workflow === undefined) {
  throw new Error("Watching a run needs a workflow, such as checks.yml, and optionally a commit (HEAD by default)");
}

const commit = (await git(["rev-parse", process.argv[3] ?? "HEAD"])).trim();
await watchRun(gh, Bun.sleep, workflow, commit);
console.log(`The ${workflow} run on ${commit} passed`);
