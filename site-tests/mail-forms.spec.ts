import { expect, test, type Page } from "@playwright/test";
import { test as emailTest } from "./caught-emails.ts";
import { unsearchableSite } from "./sites.ts";

const homePage = unsearchableSite.url;

function nextEmail(page: Page): Promise<string> {
  return page.waitForRequest((request) => request.url().startsWith("mailto:")).then((request) => request.url());
}

emailTest("the Contact Us form emails the contact setting every field", async ({ page, caughtEmails }) => {
  await page.goto(homePage);
  const contactUs = page.getByRole("region", { name: "Contact Us" });
  await contactUs.getByLabel("Name").fill("Ann Example");
  await contactUs.getByLabel("Email*").fill("ann@example.org");
  await contactUs.getByLabel("Message").fill("Hello there");

  await contactUs.getByRole("button", { name: "Send" }).click();

  await expect
    .poll(caughtEmails)
    .toEqual([
      "mailto:fixture-contact@example.org?subject=Contact%20Us&body=Name%3A%20Ann%20Example%0D%0AEmail%3A%20ann%40example.org%0D%0AMessage%3A%20Hello%20there",
    ]);
});

test("the home page's Subscribe form emails the contact setting the visitor's email", async ({ page }) => {
  await page.goto(homePage);
  const subscribe = page.getByRole("region", { name: "Subscribe" });
  await subscribe.getByLabel("Email").fill("ann@example.org");
  const email = nextEmail(page);

  await subscribe.getByRole("button", { name: "Sign up" }).click();

  expect(await email).toBe("mailto:fixture-contact@example.org?subject=Subscribe&body=Email%3A%20ann%40example.org");
});

test("the Subscribe page's form emails the contact setting the visitor's email", async ({ page }) => {
  await page.goto(new URL("subscribe/", homePage).href);
  await page.getByLabel("Email").fill("ann@example.org");
  const email = nextEmail(page);

  await page.getByRole("button", { name: "Join our mailing list" }).click();

  expect(await email).toBe("mailto:fixture-contact@example.org?subject=Subscribe&body=Email%3A%20ann%40example.org");
});

test("the auditions page's form emails the contact setting about audition info", async ({ page }) => {
  await page.goto(new URL("romeo-%26-juliet-auditions", homePage).href);
  await page.getByLabel("Email*").fill("ann@example.org");
  const email = nextEmail(page);

  await page.getByRole("button", { name: "Send" }).click();

  expect(new URL(await email).searchParams.get("subject")).toBe("Sign Up for Audition Info");
});

test("a form with no email asks for one instead of sending", async ({ page }) => {
  await page.goto(homePage);
  const contactUs = page.getByRole("region", { name: "Contact Us" });

  await contactUs.getByRole("button", { name: "Send" }).click();

  await expect(contactUs.getByLabel("Email*")).toHaveJSProperty("validity.valueMissing", true);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the Contact Us form still emails the contact setting", async ({ page }) => {
    await page.goto(homePage);
    const contactUs = page.getByRole("region", { name: "Contact Us" });
    await contactUs.getByLabel("Email*").fill("ann@example.org");
    await contactUs.getByLabel("Message").fill("Hello there");
    const email = nextEmail(page);

    await contactUs.getByRole("button", { name: "Send" }).click();

    const { searchParams } = new URL(await email);
    expect([searchParams.get("subject"), searchParams.get("body")]).toEqual(["Contact Us", "Hello there"]);
  });
});

const markupAsTextPage = new URL("markup-as-text/", homePage).href;

test("a form's heading shows markup as text", async ({ page }) => {
  await page.goto(markupAsTextPage);

  await expect(page.locator(".mail-form-heading")).toHaveText("<em>Write</em> to us");
});

test("a form's button shows markup as text", async ({ page }) => {
  await page.goto(markupAsTextPage);

  await expect(page.getByRole("region", { name: "Markup in a button" }).getByRole("button")).toHaveText(
    "Sign <b>up</b>",
  );
});
