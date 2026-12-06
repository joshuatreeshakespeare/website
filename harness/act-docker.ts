import { namesActGave } from "./act-leftovers.ts";

export async function removeActLeftovers(): Promise<void> {
  const containers = namesActGave(await Bun.$`docker ps --all --format {{.Names}}`.text());
  if (containers.length > 0) await Bun.$`docker rm --force --volumes ${containers}`;
  const volumes = namesActGave(await Bun.$`docker volume ls --format {{.Name}}`.text());
  if (volumes.length > 0) await Bun.$`docker volume rm --force ${volumes}`;
}
