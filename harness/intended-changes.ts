const heading = "## Intended changes";
const listedPage = /^- `(\/[^`]*)`/;

function sectionLines(description: string): string[] {
  const lines = description.replace(/<!--[\s\S]*?-->/g, "").split(/\r?\n/);
  const start = lines.indexOf(heading) + 1;
  if (start === 0) {
    return [];
  }
  const length = lines.slice(start).findIndex((line) => line.startsWith("#"));
  return lines.slice(start, length === -1 ? undefined : start + length);
}

export function parseIntendedChanges(description: string): string[] {
  return sectionLines(description)
    .map((line) => listedPage.exec(line)?.[1])
    .filter((page) => page !== undefined);
}
