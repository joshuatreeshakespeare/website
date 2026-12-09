import { expect } from "@playwright/test";
import { test } from "./caught-emails.ts";
import { unsearchableSite } from "./sites.ts";

const homePage = unsearchableSite.url;

test("the Contact Us form emails the contact setting every field", async ({ page, caughtEmails }) => {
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

test("the home page's Subscribe form emails the contact setting the visitor's email", async ({
  page,
  caughtEmails,
}) => {
  await page.goto(homePage);
  const subscribe = page.getByRole("region", { name: "Subscribe" });
  await subscribe.getByLabel("Email").fill("ann@example.org");

  await subscribe.getByRole("button", { name: "Sign up" }).click();

  await expect
    .poll(caughtEmails)
    .toEqual(["mailto:fixture-contact@example.org?subject=Subscribe&body=Email%3A%20ann%40example.org"]);
});

test("the Subscribe page's form emails the contact setting the visitor's email", async ({ page, caughtEmails }) => {
  await page.goto(new URL("subscribe/", homePage).href);
  await page.getByLabel("Email").fill("ann@example.org");

  await page.getByRole("button", { name: "Join our mailing list" }).click();

  await expect
    .poll(caughtEmails)
    .toEqual(["mailto:fixture-contact@example.org?subject=Subscribe&body=Email%3A%20ann%40example.org"]);
});

test("the auditions page's form emails the contact setting about audition info", async ({ page, caughtEmails }) => {
  await page.goto(new URL("romeo-%26-juliet-auditions", homePage).href);
  await page.getByLabel("Email*").fill("ann@example.org");

  await page.getByRole("button", { name: "Send" }).click();

  await expect
    .poll(caughtEmails)
    .toEqual([
      "mailto:fixture-contact@example.org?subject=Sign%20Up%20for%20Audition%20Info&body=Name%3A%20%0D%0AEmail%3A%20ann%40example.org%0D%0AMessage%3A%20",
    ]);
});

test("a form with no email sends no email", async ({ page, caughtEmails }) => {
  await page.goto(homePage);
  const contactUs = page.getByRole("region", { name: "Contact Us" });

  await contactUs.getByRole("button", { name: "Send" }).click();

  expect(await caughtEmails()).toEqual([]);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the Contact Us form leaves the browser to email the contact setting its subject and message", async ({
    page,
  }) => {
    await page.goto(homePage);

    const contactUs = page.getByRole("region", { name: "Contact Us" });

    await expect(contactUs.locator("form")).toHaveAttribute("action", "mailto:fixture-contact@example.org");
    await expect(contactUs.locator("form")).toHaveAttribute("method", "get");
    await expect(contactUs.locator('input[name="subject"]')).toHaveValue("Contact Us");
    await expect(contactUs.getByLabel("Message")).toHaveAttribute("name", "body");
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
