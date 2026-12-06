import { expect, test } from "@playwright/test";
import { unsearchableSite } from "./sites.ts";

for (const path of ["about/", "workshop/", "subscribe/"]) {
  test(`/${path} responds`, async ({ request }) => {
    const response = await request.get(new URL(path, unsearchableSite.url).href);

    expect(response.status()).toBe(200);
  });
}

test("/romeo-%26-juliet-auditions responds", async ({ request }) => {
  const response = await request.get(new URL("romeo-%26-juliet-auditions", unsearchableSite.url).href);

  expect(response.status()).toBe(200);
});
