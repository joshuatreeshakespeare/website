import { describe, expect, test } from "bun:test";
import { dockerDataFolder, freeSpaceRefusal } from "./free-space.ts";

const gigabyte = 1_000_000_000;

describe("freeSpaceRefusal", () => {
  test("lets act run with at least the space it needs free", () => {
    const refusal = freeSpaceRefusal({ bytesFree: 15 * gigabyte, bytesNeeded: 15 * gigabyte });

    expect(refusal).toBeUndefined();
  });

  test("refuses with less free than act needs, saying how to free more", () => {
    const refusal = freeSpaceRefusal({ bytesFree: 9.6 * gigabyte, bytesNeeded: 15 * gigabyte });

    expect(refusal).toBe(
      "act needs 15.0 GB free to run a workflow, and Docker's folder has 9.6 GB free. `bun run act:clean` removes what act left in Docker; on a Mac, `colima delete --data` frees the whole Colima VM. See docs/agents/running-workflows-locally.md.",
    );
  });
});

describe("dockerDataFolder", () => {
  test("finds a Mac's Docker data in the home folder, where Colima keeps its VM", () => {
    const folder = dockerDataFolder("darwin", "/Users/editor");

    expect(folder).toBe("/Users/editor");
  });

  test("finds Linux's Docker data in Docker Engine's folder", () => {
    const folder = dockerDataFolder("linux", "/home/editor");

    expect(folder).toBe("/var/lib/docker");
  });
});
