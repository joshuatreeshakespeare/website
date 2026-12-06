import { expect, test } from "@playwright/test";
import { HtmlValidate } from "html-validate";
import { pageUrl } from "../harness/page-paths.ts";
import { builtPagePaths, realSite, siteUrl, unsearchableSite } from "./sites.ts";

const htmlValidate = new HtmlValidate({ extends: ["html-validate:recommended"] });

for (const site of [unsearchableSite, realSite]) {
  for (const path of builtPagePaths(site)) {
    test(`${site.name} site's ${path}'s HTML passes html-validate`, async ({ request }) => {
      const response = await request.get(pageUrl(path, siteUrl(site)));

      const { results } = await htmlValidate.validateString(await response.text(), path);

      expect(
        results.flatMap(({ messages }) =>
          messages.map(({ line, ruleId, message }) => `line ${line}: ${ruleId}: ${message}`),
        ),
      ).toEqual([]);
    });
  }
}
