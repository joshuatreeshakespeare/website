export function namesActGave(listing: string): string[] {
  return listing.split("\n").filter((name) => name.startsWith("act-"));
}

export function pinnedRunnerImages(actrc: string): string[] {
  return [...actrc.matchAll(/^-P \S+?=(\S+)$/gm)].map(([, image]) => image as string);
}
