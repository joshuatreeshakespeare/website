import { describe, expect, test } from "bun:test";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { readFrontMatter } from "./read-front-matter.ts";
import { scratchFolders } from "./scratch-folders.ts";

const scratchFolder = scratchFolders();

async function standInContent(files: Record<string, string>) {
  const folder = await scratchFolder("content-");
  await mkdir(join(folder, "about"));
  for (const [path, text] of Object.entries(files)) await writeFile(join(folder, path), text);
  return folder;
}

describe("readFrontMatter", () => {
  test("maps each page to its parsed front matter", async () => {
    const folder = await standInContent({
      "about/index.md": "---\ntitle: About\ndescription: Who we are.\n---\n\nWe are a company.\n",
      "about/cast.jpg": "not really a picture",
    });

    const frontMatter = await readFrontMatter(folder);

    expect(frontMatter).toEqual({ [join(folder, "about/index.md")]: { title: "About", description: "Who we are." } });
  });

  test("reads a page without front matter as having no settings", async () => {
    const folder = await standInContent({ "about/index.md": "We are a company.\n" });

    const frontMatter = await readFrontMatter(folder);

    expect(frontMatter).toEqual({ [join(folder, "about/index.md")]: {} });
  });

  test("names the page whose front matter can't be read", async () => {
    const folder = await standInContent({ "about/index.md": "---\ntitle: About: us\n---\n" });

    const reading = readFrontMatter(folder);

    await expect(reading).rejects.toThrow(`${join(folder, "about/index.md")}: the settings at the top can't be read`);
  });

  test("reads front matter with Windows line endings", async () => {
    const folder = await standInContent({
      "about/index.md": "---\r\ntitle: About\r\n---\r\n\r\nWe are a company.\r\n",
    });

    const frontMatter = await readFrontMatter(folder);

    expect(frontMatter).toEqual({ [join(folder, "about/index.md")]: { title: "About" } });
  });

  test("refuses TOML front matter, asking for YAML between --- lines", async () => {
    const folder = await standInContent({ "about/index.md": '+++\ntitle = "About"\n+++\n' });

    const reading = readFrontMatter(folder);

    await expect(reading).rejects.toThrow(
      `${join(folder, "about/index.md")}: the settings at the top must be YAML between --- lines`,
    );
  });
});
