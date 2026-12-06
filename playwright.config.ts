import { defineConfig, devices } from "@playwright/test";
import { siteUrl, testSites } from "./site-tests/sites.ts";

export default defineConfig({
  testDir: "site-tests",
  forbidOnly: Boolean(process.env.CI),
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
  webServer: testSites.map((site) => ({
    command: `bun scripts/serve-test-site.ts ${site.name}`,
    url: siteUrl(site),
    reuseExistingServer: false,
  })),
});
