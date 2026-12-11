import { expect, type Locator } from "@playwright/test";
import { pageUrl } from "../harness/page-paths.ts";
import { goToThirdPhoto } from "./carousel-steps.ts";
import { builtPagePaths, pageJudgedTestSites, siteTag, unsearchableSite } from "./sites.ts";
import { test } from "./width-test.ts";

for (const site of pageJudgedTestSites) {
  for (const path of builtPagePaths(site)) {
    test(`${site.name} site's ${path} shows its main content`, { tag: siteTag(site) }, async ({ page }) => {
      await page.goto(pageUrl(path, site.url));

      const main = page.getByRole("main");
      await expect(main).toBeVisible();
      await expect(main).toHaveText(/\S/, { useInnerText: true });
    });
  }
}

const homePage = unsearchableSite.url;

test("the site menu opens", async ({ page }) => {
  await page.goto(homePage);

  await page.locator("summary", { hasText: "Menu" }).click();

  await expect(page.getByRole("navigation", { name: "Site" }).getByRole("link", { name: "About" })).toBeVisible();
});

const workshopPage = new URL("workshop/", homePage).href;

test("the carousel shows its first photo", async ({ page }) => {
  await page.goto(workshopPage);
  const photos = page.getByRole("list", { name: "Photos" });

  await photos.scrollIntoViewIfNeeded();

  await expect(photos.getByAltText("The first fixture photo")).toBeInViewport();
});

test("the screen's own way to the third photo scrolls the carousel to it", async ({ page, wide }) => {
  await page.goto(workshopPage);

  await goToThirdPhoto(page, wide);

  await expect(page.getByRole("list", { name: "Photos" }).getByAltText("The third fixture photo")).toBeInViewport({
    ratio: 1,
  });
});

async function emailFallback(form: Locator) {
  const bodyField = form.locator('[name="body"]');
  return {
    action: await form.getAttribute("action"),
    method: await form.getAttribute("method"),
    subject: await form.locator('[name="subject"]').inputValue(),
    bodyLabel: await form.locator(`label[for="${await bodyField.getAttribute("id")}"]`).textContent(),
  };
}

test("the Contact Us form leaves the browser to email the contact with the Contact Us subject", async ({ page }) => {
  await page.goto(homePage);

  const { action, method, subject } = await emailFallback(
    page.getByRole("region", { name: "Contact Us" }).locator("form"),
  );

  expect({ action, method, subject }).toEqual({
    action: "mailto:fixture-contact@example.org",
    method: "get",
    subject: "Contact Us",
  });
});

test("the Contact Us form sends the visitor's message as the email's body", async ({ page }) => {
  await page.goto(homePage);

  const { bodyLabel } = await emailFallback(page.getByRole("region", { name: "Contact Us" }).locator("form"));

  expect(bodyLabel).toBe("Message");
});

test("the home page's Subscribe form leaves the browser to email the contact setting the visitor's email", async ({
  page,
}) => {
  await page.goto(homePage);

  const fallback = await emailFallback(page.getByRole("region", { name: "Subscribe" }).locator("form"));

  expect(fallback).toEqual({
    action: "mailto:fixture-contact@example.org",
    method: "get",
    subject: "Subscribe",
    bodyLabel: "Email",
  });
});

test("the Subscribe page's form leaves the browser to email the contact setting the visitor's email", async ({
  page,
}) => {
  await page.goto(new URL("subscribe/", homePage).href);

  const fallback = await emailFallback(page.getByRole("main").locator("form"));

  expect(fallback).toEqual({
    action: "mailto:fixture-contact@example.org",
    method: "get",
    subject: "Subscribe",
    bodyLabel: "Email",
  });
});

test("the auditions page's form leaves the browser to email the contact setting about audition info", async ({
  page,
}) => {
  await page.goto(new URL("romeo-%26-juliet-auditions", homePage).href);

  const fallback = await emailFallback(page.getByRole("main").locator("form"));

  expect(fallback).toEqual({
    action: "mailto:fixture-contact@example.org",
    method: "get",
    subject: "Sign Up for Audition Info",
    bodyLabel: "Message",
  });
});
