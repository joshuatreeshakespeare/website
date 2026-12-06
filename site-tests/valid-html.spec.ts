import { expect, test } from "@playwright/test";
import { HtmlValidate } from "html-validate";
import { pageUrl } from "../harness/page-paths.ts";
import { builtPagePaths, siteUrl, unsearchableSite } from "./sites.ts";

const htmlValidate = new HtmlValidate({ extends: ["html-validate:recommended"] });

test("every page's HTML passes html-validate", async ({ request }) => {
  for (const path of builtPagePaths(unsearchableSite)) {
    const response = await request.get(pageUrl(path, siteUrl(unsearchableSite)));

    const { results } = await htmlValidate.validateString(await response.text(), path);

    expect
      .soft(
        results.flatMap(({ messages }) =>
          messages.map(({ line, ruleId, message }) => `line ${line}: ${ruleId}: ${message}`),
        ),
        path,
      )
      .toEqual([]);
  }
});
