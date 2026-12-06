import { dockerMissingMessage } from "../harness/docker-missing.ts";
import { act } from "../harness/act-release.ts";
import { currentPlatform } from "../harness/platform.ts";
import { pinnedBinary, pinnedVersionFile } from "../harness/pinned-binary.ts";

const docker = await Bun.$`docker info`.quiet().nothrow();
if (docker.exitCode !== 0) {
  console.error(dockerMissingMessage(currentPlatform().os));
  process.exit(1);
}

const actBinary = await pinnedBinary(act, await pinnedVersionFile(act).text());
// An empty GITHUB_TOKEN stops act from borrowing the one `gh auth token` would give it, and an unmounted
// Docker socket keeps the job's container off the host's Docker. A project .actrc can't set either.
const run = Bun.spawn(
  [actBinary, "--secret", "GITHUB_TOKEN=", "--container-daemon-socket", "-", ...process.argv.slice(2)],
  {
    stdio: ["inherit", "inherit", "inherit"],
  },
);
process.exit(await run.exited);
