import { expect, test } from "@playwright/test";
import { menuButton } from "./site-menu-steps.ts";
import { unsearchableSite, workshopPage } from "./sites.ts";

const homePage = unsearchableSite.url;
const aboutPage = new URL("about/", homePage).href;

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ media: "print" });
});

test("the site menu doesn't print", async ({ page }) => {
  await page.goto(homePage);

  await expect(menuButton(page)).toBeHidden();
});

test("the banner doesn't print", async ({ page }) => {
  await page.goto(homePage);

  await expect(page.getByAltText("A fixture banner of a painted desert")).toBeHidden();
});

test("the carousel's controls don't print", async ({ page }) => {
  await page.goto(workshopPage);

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

test("a link to another site written in a page prints its address", async ({ page }) => {
  await page.goto(aboutPage);

  await expect(page.getByRole("link", { name: /^A page on another site/ })).toHaveAccessibleName(
    "A page on another site (https://example.org/fixture-other-site)",
  );
});

test("a link to another site by its protocol-relative address prints its address", async ({ page }) => {
  await page.goto(aboutPage);

  await expect(page.getByRole("link", { name: /^Another site by its protocol-relative address/ })).toHaveAccessibleName(
    "Another site by its protocol-relative address (//example.org/fixture-protocol-relative)",
  );
});

test("a link to the site by its full address prints no address", async ({ page }) => {
  await page.goto(aboutPage);

  await expect(page.getByRole("link", { name: /^The Fixture home page/ })).toHaveAccessibleName(
    "The Fixture home page by its full address",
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
  await page.goto(workshopPage);

  await expect(page.getByRole("link", { name: "The first fixture photo" })).toBeHidden();
});

test("the carousel's photo prints", async ({ page }) => {
  await page.goto(workshopPage);

  await expect(page.getByRole("list", { name: "Photos" }).getByAltText("The first fixture photo")).toBeVisible();
});
