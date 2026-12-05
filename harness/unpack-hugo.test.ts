import { describe, expect, test } from "bun:test";
import { mkdtemp, readdir, writeFile, mkdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { unpackPkg, unpackTarGz } from "./unpack-hugo.ts";

async function standInReleaseFolder() {
  const folder = await mkdtemp(join(tmpdir(), "stand-in-release-"));
  await mkdir(join(folder, "root"));
  for (const name of ["hugo", "README.md", "LICENSE"]) await writeFile(join(folder, "root", name), name);
  return folder;
}

async function standInLinuxArchive() {
  const folder = await standInReleaseFolder();
  await Bun.$`tar -czf ${folder}/release.tar.gz -C ${folder}/root hugo README.md LICENSE`;
  return Bun.file(join(folder, "release.tar.gz")).bytes();
}

async function standInMacPackage() {
  const folder = await standInReleaseFolder();
  await Bun.$`pkgbuild --quiet --root ${folder}/root --identifier io.gohugo.hugo --version 0.171.1 --install-location /usr/local/bin ${folder}/release.pkg`;
  return Bun.file(join(folder, "release.pkg")).bytes();
}

describe("unpackTarGz", () => {
  test("installs only the hugo binary from a Linux release archive", async () => {
    const archive = await standInLinuxArchive();
    const destination = join(await mkdtemp(join(tmpdir(), "tools-")), "hugo/0.171.1");

    await unpackTarGz("hugo_0.171.1_linux-amd64.tar.gz", archive, destination);

    expect(await readdir(destination)).toEqual(["hugo"]);
  });
});

describe("unpackPkg", () => {
  test.skipIf(process.platform !== "darwin")("installs only the hugo binary from a macOS release package", async () => {
    const releasePackage = await standInMacPackage();
    const destination = join(await mkdtemp(join(tmpdir(), "tools-")), "hugo/0.171.1");

    await unpackPkg("hugo_0.171.1_darwin-universal.pkg", releasePackage, destination);

    expect(await readdir(destination)).toEqual(["hugo"]);
  });
});
