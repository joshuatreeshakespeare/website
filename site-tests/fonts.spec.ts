import { expect, test } from "@playwright/test";
import { siteUrl, unsearchableSite } from "./sites.ts";

test("every font the site declares loads", async ({ page }) => {
  await page.goto(siteUrl(unsearchableSite));

  const loadedFonts = await page.evaluate(async () => {
    const fonts = [...document.fonts];
    await Promise.allSettled(fonts.map((font) => font.load()));
    return fonts.filter((font) => font.status === "loaded").map((font) => `${font.family} ${font.weight}`);
  });

  expect(loadedFonts.sort()).toEqual([
    "Archivo Black 400",
    "Chunkfive 400",
    "Fredoka One 400",
    "Montserrat 400 700",
    "Poppins 300",
    "Poppins 400",
    "Poppins 600",
    "Poppins 700",
    "Quicksand 400 700",
    "Sofia 400",
  ]);
});
