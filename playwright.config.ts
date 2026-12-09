import { defineConfig } from "@playwright/test";
import { projectsFor, siteTestChangeKind } from "./harness/site-test-projects.ts";
import { testSites } from "./site-tests/sites.ts";

export default defineConfig<{ phone: boolean }>({
  testDir: "site-tests",
  forbidOnly: Boolean(process.env.CI),
  projects: projectsFor(siteTestChangeKind(process.env)),
  webServer: testSites.map((site) => ({
    command: `bun scripts/serve-test-site.ts ${site.name}`,
    url: site.url,
    reuseExistingServer: false,
  })),
});
