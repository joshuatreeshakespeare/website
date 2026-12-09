import { expect, test } from "@playwright/test";
import { unsearchableSite } from "./sites.ts";

const homePage = unsearchableSite.url;

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ media: "print" });
});

test("the site menu doesn't print", async ({ page }) => {
  await page.goto(homePage);

  await expect(page.locator("summary", { hasText: "Menu" })).toBeHidden();
});

test("the banner doesn't print", async ({ page }) => {
  await page.goto(homePage);

  await expect(page.getByAltText("A fixture banner of a painted desert")).toBeHidden();
});

test("the carousel's controls don't print", async ({ page }) => {
  await page.goto(new URL("workshop/", homePage).href);

  await expect(page.getByRole("button", { name: "Next photo" })).toBeHidden();
});

test("no mail form prints", async ({ page }) => {
  await page.goto(homePage);

  await expect(page.locator("form[data-mail-form]").filter({ visible: true })).toHaveCount(0);
});

test("a link that leaves the site prints its address", async ({ page }) => {
  await page.goto(homePage);

  await expect(page.getByRole("contentinfo").getByRole("link", { name: /^Donate/ })).toHaveAccessibleName(
    "Donate (https://www.zeffy.com/en-US/donation-form/fixture-donation)",
  );
});

test("an email link prints only its address", async ({ page }) => {
  await page.goto(new URL("romeo-%26-juliet-auditions", homePage).href);

  await expect(page.getByRole("link", { name: /^Sign Up Now/ })).toHaveAccessibleName(
    "Sign Up Now (fixture-contact@example.org)",
  );
});

test("an email link whose text is its address prints no second address", async ({ page }) => {
  await page.goto(homePage);

  await expect(page.getByRole("contentinfo").getByRole("link", { name: /^fixture-contact/ })).toHaveAccessibleName(
    "fixture-contact@example.org",
  );
});

test("a contact link whose text is its address prints no second address", async ({ page }) => {
  await page.goto(homePage);

  await expect(page.getByRole("main").getByRole("link", { name: /^fixture-contact/ })).toHaveAccessibleName(
    "fixture-contact@example.org",
  );
});

test("the carousel's thumbnails don't print", async ({ page }) => {
  await page.goto(new URL("workshop/", homePage).href);

  await expect(page.getByRole("link", { name: "The first fixture photo" })).toBeHidden();
});

test("the carousel's photo prints", async ({ page }) => {
  await page.goto(new URL("workshop/", homePage).href);

  await expect(page.getByRole("list", { name: "Photos" }).getByAltText("The first fixture photo")).toBeVisible();
});
