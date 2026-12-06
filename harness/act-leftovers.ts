export function namesActGave(listing: string): string[] {
  return listing.split("\n").filter((name) => name.startsWith("act-"));
}
