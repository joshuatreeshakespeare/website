import { expect, type Locator, type Page } from "@playwright/test";
import { pageUrl } from "../harness/page-paths.ts";
import { goToThirdPhoto } from "./carousel-steps.ts";
import { pressTab } from "./keyboard-steps.ts";
import { builtPagePaths, pageJudgedTestSites, siteTag, unsearchableSite, workshopPage } from "./sites.ts";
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

test("Enter on the menu button opens the site menu", async ({ page }) => {
  await page.goto(homePage);
  await page.locator("summary", { hasText: "Menu" }).focus();

  await page.keyboard.press("Enter");

  await expect(page.getByRole("navigation", { name: "Site" })).toBeVisible();
});

test("Enter on the close button closes the site menu", async ({ page }) => {
  await page.goto(homePage);
  await page.locator("summary", { hasText: "Menu" }).focus();
  await page.keyboard.press("Enter");

  await page.keyboard.press("Enter");

  await expect(page.getByRole("navigation", { name: "Site" })).toBeHidden();
});

test("the skip link moves focus to the main content", async ({ page, browserName }) => {
  await page.goto(homePage);
  await pressTab(page, browserName);

  await page.keyboard.press("Enter");

  await expect(page.getByRole("main")).toBeFocused();
});

test("the carousel shows its first photo", async ({ page }) => {
  await page.goto(workshopPage);
  const photos = page.getByRole("list", { name: "Photos" });

  await photos.scrollIntoViewIfNeeded();

  await expect(photos.getByAltText("The first fixture photo")).toBeInViewport();
});

test("reaching the third photo by this width's controls scrolls the carousel to it", async ({ page, wide }) => {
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

const mailForms = [
  {
    name: "the Contact Us form",
    page: homePage,
    form: (page: Page) => page.getByRole("region", { name: "Contact Us" }).locator("form"),
    subject: "Contact Us",
    bodyLabel: "Message",
  },
  {
    name: "the home page's Subscribe form",
    page: homePage,
    form: (page: Page) => page.getByRole("region", { name: "Subscribe" }).locator("form"),
    subject: "Subscribe",
    bodyLabel: "Email",
  },
  {
    name: "the Subscribe page's form",
    page: new URL("subscribe/", homePage).href,
    form: (page: Page) => page.getByRole("main").locator("form"),
    subject: "Subscribe",
    bodyLabel: "Email",
  },
  {
    name: "the auditions page's form",
    page: new URL("romeo-%26-juliet-auditions", homePage).href,
    form: (page: Page) => page.getByRole("main").locator("form"),
    subject: "Sign Up for Audition Info",
    bodyLabel: "Message",
  },
];

for (const mailForm of mailForms) {
  test(`${mailForm.name} leaves the browser to email the contact with the ${mailForm.subject} subject`, async ({
    page,
  }) => {
    await page.goto(mailForm.page);

    const { action, method, subject } = await emailFallback(mailForm.form(page));

    expect({ action, method, subject }).toEqual({
      action: "mailto:fixture-contact@example.org",
      method: "get",
      subject: mailForm.subject,
    });
  });

  test(`${mailForm.name} sends its ${mailForm.bodyLabel} field as the email's body`, async ({ page }) => {
    await page.goto(mailForm.page);

    const { bodyLabel } = await emailFallback(mailForm.form(page));

    expect(bodyLabel).toBe(mailForm.bodyLabel);
  });
}
