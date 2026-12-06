import { describe, expect, test } from "bun:test";
import { reportBrokenLinks } from "./report-broken-links.ts";

const brokenLinks = [{ url: "https://www.zeffy.com/gone", pages: ["/"], problem: "HTTP 404" }];
const body =
  "The weekly `check-outside-links` workflow found these outside links broken:\n\n- https://www.zeffy.com/gone (HTTP 404) on `/`\n";

function standInGh(openIssues: { number: number; title: string }[] = []) {
  const commands: string[] = [];
  const gh = async (args: string[]) => {
    commands.push(`gh ${args.join(" ")}`);
    return args[1] === "list"
      ? JSON.stringify(openIssues)
      : "https://github.com/joshuatreeshakespeare/website/issues/40\n";
  };
  return { gh, commands };
}

describe("reportBrokenLinks", () => {
  test("opens an issue listing the broken links", async () => {
    const { gh, commands } = standInGh();

    await reportBrokenLinks(brokenLinks, gh);

    expect(commands.slice(-1)).toEqual([`gh issue create --title Broken outside links --body ${body}`]);
  });

  test("comments on the open broken links issue instead of opening another", async () => {
    const { gh, commands } = standInGh([
      { number: 38, title: "Broken outside links in the footer" },
      { number: 40, title: "Broken outside links" },
    ]);

    await reportBrokenLinks(brokenLinks, gh);

    expect(commands.slice(-1)).toEqual([`gh issue comment 40 --body ${body}`]);
  });

  test("opens nothing when no link is broken", async () => {
    const { gh, commands } = standInGh();

    await reportBrokenLinks([], gh);

    expect(commands).toEqual([]);
  });
});
