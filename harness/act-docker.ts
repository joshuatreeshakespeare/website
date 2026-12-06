import { rm } from "node:fs/promises";
import { actCleanup, namesActGave, pinnedRunnerImages } from "./act-leftovers.ts";
import type { OperatingSystem } from "./platform.ts";

export async function dockerAnswers(): Promise<boolean> {
  return (await Bun.$`docker info`.quiet().nothrow()).exitCode === 0;
}

export async function removeEverythingActLeft(os: OperatingSystem, homeFolder: string): Promise<void> {
  const cleanup = actCleanup(os, homeFolder);
  if (cleanup.deleteColimaVm) {
    await Bun.$`colima delete --force --data`;
  } else {
    await removeActLeftovers();
    await removeImages(pinnedRunnerImages(await Bun.file(".actrc").text()));
  }
  for (const folder of cleanup.cacheFolders) await rm(folder, { recursive: true, force: true });
}

async function removeActLeftovers(): Promise<void> {
  const containers = namesActGave(await Bun.$`docker ps --all --format {{.Names}}`.text());
  if (containers.length > 0) await Bun.$`docker rm --force --volumes ${containers}`;
  const volumes = namesActGave(await Bun.$`docker volume ls --format {{.Name}}`.text());
  if (volumes.length > 0) await Bun.$`docker volume rm --force ${volumes}`;
}

async function removeImages(images: string[]): Promise<void> {
  for (const image of images) {
    const pulled = await Bun.$`docker image inspect ${image}`.quiet().nothrow();
    if (pulled.exitCode === 0) await Bun.$`docker image rm ${image}`;
  }
}
