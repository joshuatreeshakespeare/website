import { describe, expect, test } from "bun:test";
import { openPinBump } from "./open-pin-bump.ts";

const change = {
  branch: "bump-bun-1.4.6",
  title: "Bump Bun from 1.4.5 to 1.4.6",
  body: "Bumps the pinned Bun from 1.4.5 to 1.4.6.",
  files: { ".bun-version": "1.4.6\n" },
};

function standInOutside({ remoteBranches = "", failing = "" } = {}) {
  const commands: string[] = [];
  const written: Record<string, string> = {};
  const outputs: Record<string, string> = {
    "git ls-remote --heads": remoteBranches,
    "gh pr create": "https://github.com/joshuatreeshakespeare/website/pull/30\n",
    "gh issue create": "https://github.com/joshuatreeshakespeare/website/issues/31\n",
  };
  const run = (program: string) => async (args: string[]) => {
    const command = `${program} ${args.join(" ")}`;
    commands.push(command);
    if (failing !== "" && command.startsWith(failing)) throw new Error(`${failing} failed: HTTP 403`);
    return outputs[`${program} ${args.slice(0, 2).join(" ")}`] ?? "";
  };
  const writeFile = async (path: string, contents: string) => {
    written[path] = contents;
  };
  return { outside: { git: run("git"), gh: run("gh"), writeFile }, commands, written };
}

describe("openPinBump", () => {
  test("pushes a commit of the pinned files on the bump's branch", async () => {
    const { outside, commands } = standInOutside();

    await openPinBump(change, outside);

    expect(commands.filter((command) => command.startsWith("git"))).toEqual([
      "git ls-remote --heads origin bump-bun-1.4.6",
      "git switch --create bump-bun-1.4.6",
      "git add .bun-version",
      "git commit --message Bump Bun from 1.4.5 to 1.4.6",
      "git push origin bump-bun-1.4.6",
      "git switch -",
    ]);
  });

  test("writes the pinned files", async () => {
    const { outside, written } = standInOutside();

    await openPinBump(change, outside);

    expect(written).toEqual({ ".bun-version": "1.4.6\n" });
  });

  test("opens a pull request from the bump's branch into main", async () => {
    const { outside, commands } = standInOutside();

    await openPinBump(change, outside);

    expect(commands).toContain(
      "gh pr create --base main --head bump-bun-1.4.6 --title Bump Bun from 1.4.5 to 1.4.6 --body Bumps the pinned Bun from 1.4.5 to 1.4.6.",
    );
  });

  test("starts checks on the bump's branch after opening the pull request", async () => {
    const { outside, commands } = standInOutside();

    await openPinBump(change, outside);

    expect(commands.slice(-1)).toEqual(["gh workflow run checks.yml --ref bump-bun-1.4.6"]);
  });

  test("leaves a bump alone when its branch is already on origin", async () => {
    const { outside, commands } = standInOutside({
      remoteBranches: "4f2c1a9e8b7d6c5f4e3d2c1b0a9f8e7d6c5b4a39\trefs/heads/bump-bun-1.4.6\n",
    });

    await openPinBump(change, outside);

    expect(commands).toEqual(["git ls-remote --heads origin bump-bun-1.4.6"]);
  });

  test("opens an issue naming the failure when it can't open the pull request", async () => {
    const { outside, commands } = standInOutside({ failing: "gh pr create" });

    await expect(openPinBump(change, outside)).rejects.toThrow("gh pr create failed: HTTP 403");

    expect(commands).toContain(
      "gh issue create --title Couldn't open the pull request to bump Bun from 1.4.5 to 1.4.6 --body The weekly `bump-pins` workflow couldn't open the pull request on branch bump-bun-1.4.6:\n\ngh pr create failed: HTTP 403",
    );
  });

  test("fails after opening the issue", async () => {
    const { outside } = standInOutside({ failing: "git push" });

    const opening = openPinBump(change, outside);

    await expect(opening).rejects.toThrow("git push failed: HTTP 403");
  });
});
