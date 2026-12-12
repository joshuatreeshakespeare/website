import type { Page } from "@playwright/test";

export function menuButton(page: Page) {
  return page.locator("summary", { hasText: "Menu" });
}

export function siteMenu(page: Page) {
  return page.getByRole("navigation", { name: "Site" });
}
