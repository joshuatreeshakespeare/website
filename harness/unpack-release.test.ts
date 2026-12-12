import { describe, expect, test } from "bun:test";
import { randomBytes } from "node:crypto";
import { readdir, writeFile, mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { unpackPkg, unpackTarGz } from "./unpack-release.ts";
import { scratchFolders } from "./scratch-folders.ts";

const scratchFolder = scratchFolders();

async function standInReleaseFolder() {
  const folder = await scratchFolder("stand-in-release-");
  await mkdir(join(folder, "root"));
  for (const name of ["hugo", "README.md", "LICENSE"]) await writeFile(join(folder, "root", name), name);
  return folder;
}

async function standInLinuxArchive() {
  const folder = await standInReleaseFolder();
  await Bun.$`tar -czf ${folder}/release.tar.gz -C ${folder}/root hugo README.md LICENSE`;
  return Bun.file(join(folder, "release.tar.gz")).bytes();
}

async function standInCutShortLinuxArchive() {
  const folder = await scratchFolder("stand-in-release-");
  await writeFile(join(folder, "hugo"), randomBytes(4_000_000));
  await Bun.$`tar -czf ${folder}/release.tar.gz -C ${folder} hugo`;
  const archive = await Bun.file(join(folder, "release.tar.gz")).bytes();
  return archive.slice(0, archive.length / 2);
}

async function standInMacPackage() {
  const folder = await standInReleaseFolder();
  await Bun.$`pkgbuild --quiet --root ${folder}/root --identifier io.gohugo.hugo --version 0.171.1 --install-location /usr/local/bin ${folder}/release.pkg`;
  return Bun.file(join(folder, "release.pkg")).bytes();
}

describe("unpackTarGz", () => {
  test("installs only the hugo binary from a Linux release archive", async () => {
    const archive = await standInLinuxArchive();
    const destination = join(await scratchFolder("tools-"), "hugo/0.171.1");

    await unpackTarGz("hugo")("hugo_0.171.1_linux-amd64.tar.gz", archive, destination);

    expect(await readdir(destination)).toEqual(["hugo"]);
  });

  test("installs no hugo binary from a release archive cut short", async () => {
    const archive = await standInCutShortLinuxArchive();
    const destination = join(await scratchFolder("tools-"), "hugo/0.171.1");

    await expect(unpackTarGz("hugo")("hugo_0.171.1_linux-amd64.tar.gz", archive, destination)).rejects.toThrow(
      "tar couldn't unpack hugo_0.171.1_linux-amd64.tar.gz",
    );

    expect(await Bun.file(join(destination, "hugo")).exists()).toBe(false);
  });

  test("leaves no scratch folder beside the installed version", async () => {
    const archive = await standInLinuxArchive();
    const destination = join(await scratchFolder("tools-"), "hugo/0.171.1");

    await unpackTarGz("hugo")("hugo_0.171.1_linux-amd64.tar.gz", archive, destination);

    expect(await readdir(dirname(destination))).toEqual(["0.171.1"]);
  });

  test("leaves no scratch folder beside the install when the archive is cut short", async () => {
    const archive = await standInCutShortLinuxArchive();
    const destination = join(await scratchFolder("tools-"), "hugo/0.171.1");

    await expect(unpackTarGz("hugo")("hugo_0.171.1_linux-amd64.tar.gz", archive, destination)).rejects.toThrow(
      "tar couldn't unpack hugo_0.171.1_linux-amd64.tar.gz",
    );

    expect(await readdir(dirname(destination))).toEqual([]);
  });
});

describe("unpackPkg", () => {
  test.skipIf(process.platform !== "darwin")("installs only the hugo binary from a macOS release package", async () => {
    const releasePackage = await standInMacPackage();
    const destination = join(await scratchFolder("tools-"), "hugo/0.171.1");

    await unpackPkg("hugo")("hugo_0.171.1_darwin-universal.pkg", releasePackage, destination);

    expect(await readdir(destination)).toEqual(["hugo"]);
  });
});
