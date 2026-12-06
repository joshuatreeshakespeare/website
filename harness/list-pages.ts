import { parsePageList, type ListedPage } from "./content-change-pages.ts";

export async function listPages(hugo: string, args: string[] = []): Promise<ListedPage[]> {
  return parsePageList(await Bun.$`${hugo} list all ${args}`.text());
}
