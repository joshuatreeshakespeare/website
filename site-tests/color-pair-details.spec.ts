import { expect, test, type Page } from "@playwright/test";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import type { PairOnPage } from "../harness/color-blindness.ts";
import type { PairDetails } from "../harness/failure-line-to-the-fix.ts";
import { colorPairDetailsReader } from "./color-pair-details.ts";

const standInStylesheet = `:root {
  --muted: #777777;
}

.plain {
  color: #777777;
}

.from-variable {
  color: var(--muted);
}

.above {
  height: 100px;
  background: #ffffff;
}

.below {
  height: 200px;
  background: #ffebcd;
}

.marked {
  position: relative;
  height: 20px;
  margin: 0;
}

.marked::after {
  position: absolute;
  top: 150px;
  width: 40px;
  height: 40px;
  border: 2px solid #777777;
  content: "";
}
`;

const standInPage =
  `<!doctype html><html lang="en"><head><title>Stand-in</title><link rel="stylesheet" href="css/stand-in.css"></head>` +
  `<body style="margin: 0"><section class="above"><p class="plain">Plain</p><p class="from-variable">From a variable</p>` +
  `<p class="marked">Marked</p></section><section class="below"></section></body></html>`;

// Chromium names a rule's lines only in a stylesheet served from an address, which setContent and page.route don't give.
const standInSite = createServer((request, response) => {
  const isStylesheet = request.url?.endsWith(".css") === true;
  response.setHeader("content-type", isStylesheet ? "text/css" : "text/html");
  response.end(isStylesheet ? standInStylesheet : standInPage);
});

function standInSiteUrl(server: Server): string {
  return `http://127.0.0.1:${(server.address() as AddressInfo).port}/`;
}

test.beforeAll(() => new Promise<void>((resolve) => standInSite.listen(0, "127.0.0.1", resolve)));

test.afterAll(() => new Promise<void>((resolve) => standInSite.close(() => resolve())));

async function detailsOnStandInPage(page: Page, pair: Omit<PairOnPage, "page" | "pair" | "threshold">) {
  await page.goto(standInSiteUrl(standInSite));
  const reader = await colorPairDetailsReader(page, standInSiteUrl(standInSite));
  const pairOnPage = { page: "/", pair: { foreground: "#777777", background: "#ffffff" }, threshold: 4.5, ...pair };
  const details: PairDetails = await reader.details(pairOnPage);
  await reader.close();
  return details;
}

test("names the stylesheet line of the rule that sets a pair's color", async ({ page }) => {
  const details = await detailsOnStandInPage(page, { selector: ".plain" });

  expect(details.foregroundRule).toEqual({ file: "static/css/stand-in.css", line: 6 });
});

test("names the stylesheet line that sets the CSS variable a pair's color comes from", async ({ page }) => {
  const details = await detailsOnStandInPage(page, { selector: ".from-variable" });

  expect(details.foregroundRule).toEqual({
    file: "static/css/stand-in.css",
    line: 10,
    variable: { name: "--muted", file: "static/css/stand-in.css", line: 2 },
  });
});

test("names the background behind a pseudo-element's own box, not its element's", async ({ page }) => {
  const details = await detailsOnStandInPage(page, {
    selector: ".marked",
    pseudoElement: "::after",
    part: { border: ["top", "right", "bottom", "left"] },
  });

  expect(details.backgroundRule).toEqual({ file: "static/css/stand-in.css", line: 20 });
});
