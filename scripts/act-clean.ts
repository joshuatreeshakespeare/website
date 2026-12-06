import { homedir } from "node:os";
import { removeEverythingActLeft } from "../harness/act-docker.ts";
import { currentPlatform } from "../harness/platform.ts";

await removeEverythingActLeft(currentPlatform().os, homedir());
