import { describe, expect, test } from "bun:test";
import { actCleanup, namesActGave, pinnedRunnerImages } from "./act-leftovers.ts";

describe("namesActGave", () => {
  test("picks act's containers out of `docker ps -a --format '{{.Names}}'`", () => {
    const containers = namesActGave("act-checks-checks-6f1d2c9a0b\nhopeful_turing\npostgres\n");

    expect(containers).toEqual(["act-checks-checks-6f1d2c9a0b"]);
  });

  test("picks act's volumes, its tool cache among them, out of `docker volume ls --format '{{.Name}}'`", () => {
    const volumes = namesActGave(
      "act-toolcache\nact-checks-checks-6f1d2c9a0b\nact-checks-checks-6f1d2c9a0b-env\npostgres-data\n",
    );

    expect(volumes).toEqual(["act-toolcache", "act-checks-checks-6f1d2c9a0b", "act-checks-checks-6f1d2c9a0b-env"]);
  });

  test("finds nothing in an empty listing", () => {
    const names = namesActGave("");

    expect(names).toEqual([]);
  });
});

describe("pinnedRunnerImages", () => {
  test("reads the runner image each platform flag in .actrc maps to", () => {
    const images = pinnedRunnerImages(
      "-P ubuntu-latest=ghcr.io/catthehacker/ubuntu:act-24.04@sha256:ec71379920ae\n--container-architecture linux/amd64\n",
    );

    expect(images).toEqual(["ghcr.io/catthehacker/ubuntu:act-24.04@sha256:ec71379920ae"]);
  });
});

describe("actCleanup", () => {
  test("deletes the Colima VM on a Mac, where it holds Docker's data", () => {
    const cleanup = actCleanup("darwin", "/Users/editor");

    expect(cleanup.deleteColimaVm).toBe(true);
  });

  test("leaves Docker Engine running on Linux, removing only what act made in it", () => {
    const cleanup = actCleanup("linux", "/home/editor");

    expect(cleanup.deleteColimaVm).toBe(false);
  });

  test("removes act's Action cache and Colima's image cache on a Mac", () => {
    const cleanup = actCleanup("darwin", "/Users/editor");

    expect(cleanup.cacheFolders).toEqual(["/Users/editor/.cache/act", "/Users/editor/Library/Caches/colima"]);
  });

  test("removes act's Action cache on Linux", () => {
    const cleanup = actCleanup("linux", "/home/editor");

    expect(cleanup.cacheFolders).toEqual(["/home/editor/.cache/act"]);
  });
});
