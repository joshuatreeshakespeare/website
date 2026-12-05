import { describe, expect, test } from "bun:test";
import { mkdir, mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { readBuiltSite } from "./read-built-site.ts";

async function standInBuiltSite() {
  const folder = await mkdtemp(join(tmpdir(), "public-"));
  await mkdir(join(folder, "about"));
  await writeFile(join(folder, "about", "index.html"), "<h1>About</h1>");
  await writeFile(join(folder, "about", "cast.jpg"), "not really a picture");
  return folder;
}

describe("readBuiltSite", () => {
  test("maps each built file to its HTML, leaving other files empty", async () => {
    const folder = await standInBuiltSite();

    const site = await readBuiltSite(folder);

    expect(site).toEqual({ "about/index.html": "<h1>About</h1>", "about/cast.jpg": "" });
  });
});
