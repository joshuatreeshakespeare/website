import { defineConfig } from "@playwright/test";
import { screens, siteUrl, testSites } from "./site-tests/sites.ts";

export default defineConfig({
  testDir: "site-tests",
  forbidOnly: Boolean(process.env.CI),
  projects: [
    { name: "desktop", use: screens.desktop },
    { name: "mobile", use: screens.mobile },
  ],
  webServer: testSites.map((site) => ({
    command: `bun scripts/serve-test-site.ts ${site.name}`,
    url: siteUrl(site),
    reuseExistingServer: false,
  })),
});
