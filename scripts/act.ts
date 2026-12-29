import { existsSync } from "node:fs";
import { stat, statfs } from "node:fs/promises";
import { homedir } from "node:os";
import { dockerMissingMessage } from "../harness/docker-missing.ts";
import { dockerDataFolder, freeSpaceRefusal } from "../harness/free-space.ts";
import { act } from "../harness/act-release.ts";
import { dockerAnswers, removeEverythingActLeft } from "../harness/act-docker.ts";
import { currentPlatform } from "../harness/platform.ts";
import { pinnedBinary, pinnedVersionFile } from "../harness/pinned-binary.ts";
import { worktreeRefusal, type DotGit } from "../harness/worktree-refusal.ts";

const bytesNeeded = 15_000_000_000;

async function readDotGit(): Promise<DotGit> {
  if (!existsSync(".git")) return "missing";
  return (await stat(".git")).isDirectory() ? "folder" : "file";
}

const notCloneRefusal = worktreeRefusal({ dotGit: await readDotGit() });
if (notCloneRefusal !== undefined) {
  console.error(notCloneRefusal);
  process.exit(1);
}

if (!(await dockerAnswers())) {
  console.error(dockerMissingMessage(currentPlatform().os));
  process.exit(1);
}

const dataFolder = await statfs(dockerDataFolder(currentPlatform().os, homedir()));
const refusal = freeSpaceRefusal({ bytesFree: dataFolder.bavail * dataFolder.bsize, bytesNeeded });
if (refusal !== undefined) {
  console.error(refusal);
  process.exit(1);
}

const actBinary = await pinnedBinary(act, await pinnedVersionFile(act).text());
// An empty GITHUB_TOKEN stops act from borrowing the one `gh auth token` would give it, and an unmounted
// Docker socket keeps the job's container off the host's Docker. With its cache server off, act can't restore
// a cache from an earlier run, such as a Bun cache with no `bun` in it. A bridge network gives each job its own
// ports, as its own GitHub runner would. A project .actrc can't set any of these.
const run = Bun.spawn(
  [
    actBinary,
    "--secret",
    "GITHUB_TOKEN=",
    "--container-daemon-socket",
    "-",
    "--no-cache-server",
    "--network",
    "bridge",
    ...process.argv.slice(2),
  ],
  {
    stdio: ["inherit", "inherit", "inherit"],
  },
);
// Ctrl-C and SIGTERM reach act too, so the script outlives act and still cleans up after it.
process.on("SIGINT", () => {});
process.on("SIGTERM", () => {});
const actExitCode = await run.exited;
await removeEverythingActLeft(currentPlatform().os, homedir());
process.exit(actExitCode);
