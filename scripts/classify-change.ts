import { readChangedPaths } from "../harness/changed-paths.ts";
import { classifyChange } from "../harness/classify-change.ts";
import { git } from "../harness/git.ts";

const [base = "origin/main"] = process.argv.slice(2);
console.log(classifyChange(await readChangedPaths(base, git)));
