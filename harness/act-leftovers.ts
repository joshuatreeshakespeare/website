import type { OperatingSystem } from "./platform.ts";

export function namesActGave(listing: string): string[] {
  return listing.split("\n").filter((name) => name.startsWith("act-"));
}

export function pinnedRunnerImages(actrc: string): string[] {
  return [...actrc.matchAll(/^-P \S+?=(\S+)$/gm)].map(([, image]) => image as string);
}

export type ActCleanup = { deleteColimaVm: boolean; cacheFolders: string[] };

export function actCleanup(os: OperatingSystem, homeFolder: string): ActCleanup {
  const actionCache = `${homeFolder}/.cache/act`;
  if (os !== "darwin") return { deleteColimaVm: false, cacheFolders: [actionCache] };
  return { deleteColimaVm: true, cacheFolders: [actionCache, `${homeFolder}/Library/Caches/colima`] };
}
