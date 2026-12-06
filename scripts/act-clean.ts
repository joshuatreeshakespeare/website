import { homedir } from "node:os";
import { actCleanup } from "../harness/act-leftovers.ts";
import { dockerAnswers, removeEverythingActLeft } from "../harness/act-docker.ts";
import { dockerMissingMessage } from "../harness/docker-missing.ts";
import { currentPlatform } from "../harness/platform.ts";

const { os } = currentPlatform();
if (!actCleanup(os, homedir()).deleteColimaVm && !(await dockerAnswers())) {
  console.error(dockerMissingMessage(os));
  process.exit(1);
}

await removeEverythingActLeft(os, homedir());
