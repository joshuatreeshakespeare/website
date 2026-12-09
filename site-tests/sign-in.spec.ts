import { expect } from "@playwright/test";
import { test } from "./phone-test.ts";
import { unsearchableSite } from "./sites.ts";

test("the header's sign-in link goes to /m/", async ({ page, phone }) => {
  test.skip(phone, "Phones sign in from the drawer, as on the Old site");
  await page.goto(unsearchableSite.url);

  await page.getByRole("banner").getByRole("link", { name: "Sign in" }).click();

  await expect(page).toHaveURL(new URL("m/", unsearchableSite.url).href);
});
