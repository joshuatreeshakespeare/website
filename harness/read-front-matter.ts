import { join } from "node:path";

const frontMatterBlock = /^---\r?\n([\s\S]*?)\r?\n---/;
const tomlFrontMatterStart = /^\+\+\+\r?\n/;

function frontMatterYaml(page: string, markdown: string): string {
  if (tomlFrontMatterStart.test(markdown)) {
    throw new Error(`${page}: the settings at the top must be YAML between --- lines`);
  }
  return frontMatterBlock.exec(markdown)?.[1] ?? "";
}

function parseFrontMatter(page: string, markdown: string): unknown {
  const yaml = frontMatterYaml(page, markdown);
  try {
    return Bun.YAML.parse(yaml) ?? {};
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
