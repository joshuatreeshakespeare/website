import type { Gh } from "./gh.ts";

export async function readLatestReleaseTag(repository: string, gh: Gh): Promise<string> {
  const release = JSON.parse(await gh(["api", `repos/${repository}/releases/latest`])) as { tag_name: string };
  return release.tag_name;
}
