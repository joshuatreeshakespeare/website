import { expect, test } from "@playwright/test";
import { siteUrl, unsearchableSite } from "./sites.ts";

test("an unknown address returns the 404 page", async ({ page }) => {
  const response = await page.goto(new URL("no-such-page/", siteUrl(unsearchableSite)).href);

  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Page Not Found");
});

test("an address under /m/ returns the 404 page", async ({ page }) => {
  const response = await page.goto(new URL("m/members/", siteUrl(unsearchableSite)).href);

  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Page Not Found");
});

test("the 404 page says the page can't be found", async ({ page }) => {
  await page.goto(new URL("no-such-page/", siteUrl(unsearchableSite)).href);

  await expect(page.getByRole("main")).toContainText("We can’t seem to find the page you’re looking for.");
});

test("the 404 page deep under /m/ links to the home page", async ({ page }) => {
  await page.goto(new URL("m/anything/deeper", siteUrl(unsearchableSite)).href);

  await page.getByRole("link", { name: "Go To Home Page" }).click();

  await expect(page).toHaveURL(siteUrl(unsearchableSite));
});

test("the 404 page deep under /m/ loads every file it asks for", async ({ page }) => {
  const failedRequests: string[] = [];
  page.on("response", (response) => {
    if (response.request().resourceType() !== "document" && !response.ok()) {
      failedRequests.push(response.url());
    }
  });

  await page.goto(new URL("m/anything/deeper", siteUrl(unsearchableSite)).href, { waitUntil: "networkidle" });

  expect(failedRequests).toEqual([]);
});
