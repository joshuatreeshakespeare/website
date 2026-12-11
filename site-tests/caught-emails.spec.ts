import { expect } from "@playwright/test";
import { test } from "./caught-emails.ts";
import { unsearchableSite } from "./sites.ts";

const nativeMailFormPage = new URL("native-mail-form/", unsearchableSite.url).href;

test("catches the email a mailto: form opens when the browser submits it", async ({ page, caughtEmails }) => {
  await page.route(nativeMailFormPage, (route) =>
    route.fulfill({
      contentType: "text/html",
      body: '<form action="mailto:fixture-contact@example.org" method="get"><input name="subject" value="Hello there"><button>Send</button></form>',
    }),
  );
  await page.goto(nativeMailFormPage);

  await page.getByRole("button", { name: "Send" }).click();

  await expect.poll(caughtEmails).toEqual(["mailto:fixture-contact@example.org?subject=Hello%20there"]);
});
