import { dockerMissingMessage } from "../harness/docker-missing.ts";
import { pinnedRunnerImages } from "../harness/act-leftovers.ts";
import { removeActLeftovers, removeImages } from "../harness/act-docker.ts";
import { currentPlatform } from "../harness/platform.ts";

const docker = await Bun.$`docker info`.quiet().nothrow();
if (docker.exitCode !== 0) {
  console.error(dockerMissingMessage(currentPlatform().os));
  process.exit(1);
}

await removeActLeftovers();
await removeImages(pinnedRunnerImages(await Bun.file(".actrc").text()));
