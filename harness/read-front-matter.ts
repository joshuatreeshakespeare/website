import { join } from "node:path";

const frontMatterBlock = /^---\n([\s\S]*?)\n---/;

function parseFrontMatter(page: string, markdown: string): unknown {
  try {
    return Bun.YAML.parse(frontMatterBlock.exec(markdown)?.[1] ?? "") ?? {};
  } catch (error) {
    throw new Error(`${page}: the settings at the top can't be read`, { cause: error });
  }
}

export async function readFrontMatter(folder: string): Promise<Record<string, unknown>> {
  const frontMatter: Record<string, unknown> = {};
  for await (const filePath of new Bun.Glob("**/*.md").scan(folder)) {
    const page = join(folder, filePath);
    frontMatter[page] = parseFrontMatter(page, await Bun.file(page).text());
  }
  return frontMatter;
}
