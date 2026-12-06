import type { OperatingSystem } from "./platform.ts";

export function dockerDataFolder(os: OperatingSystem, homeFolder: string): string {
  return os === "linux" ? "/var/lib/docker" : homeFolder;
}

export type FreeSpace = { bytesFree: number; bytesNeeded: number };

const gigabyte = 1_000_000_000;

function gigabytes(bytes: number): string {
  return `${(bytes / gigabyte).toFixed(1)} GB`;
}

export function freeSpaceRefusal({ bytesFree, bytesNeeded }: FreeSpace): string | undefined {
  if (bytesFree >= bytesNeeded) return undefined;
  return [
    `act needs ${gigabytes(bytesNeeded)} free to run a workflow, and Docker's folder has ${gigabytes(bytesFree)} free.`,
    "`bun run act:clean` removes what act left in Docker; on a Mac, `colima delete --data` frees the whole Colima VM.",
    "See docs/agents/running-workflows-locally.md.",
  ].join(" ");
}
