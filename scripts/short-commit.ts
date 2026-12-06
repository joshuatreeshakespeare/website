import { shortCommit } from "../harness/short-commit.ts";

const commit = process.argv[2];
if (commit === undefined) {
  throw new Error("Shortening a commit needs its SHA");
}

console.log(shortCommit(commit));
