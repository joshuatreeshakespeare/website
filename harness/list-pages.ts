import type { ListedPage } from "./content-change-pages.ts";

const field = /("(?:[^"]|"")*"|[^,]*)(?:,|$)/g;

function fieldsOf(line: string): string[] {
  return [...line.matchAll(field)].map(([, value = ""]) =>
    value.startsWith('"') ? value.slice(1, -1).replaceAll('""', '"') : value,
  );
}

export function parsePageList(pageList: string): ListedPage[] {
  const rows = pageList
    .split("\n")
    .slice(1)
    .filter((line) => line !== "")
    .map(fieldsOf);
  const homePermalink = rows.find((row) => row[8] === "home")?.[7] ?? "";
  return rows.map((row) => ({ source: row[0] ?? "", page: `/${(row[7] ?? "").slice(homePermalink.length)}` }));
}

export async function listPages(hugo: string, args: string[] = []): Promise<ListedPage[]> {
  return parsePageList(await Bun.$`${hugo} list all ${args}`.text());
}
