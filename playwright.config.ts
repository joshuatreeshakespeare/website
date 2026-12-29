import { defineConfig } from "@playwright/test";
import { projectsFor } from "./harness/site-test-projects.ts";
import { siteTestRun } from "./harness/site-test-run.ts";
import { testSites } from "./site-tests/sites.ts";

export default defineConfig<{ wide: boolean }>({
  testDir: "site-tests",
  forbidOnly: Boolean(process.env.CI),
  expect: {
    toMatchAriaSnapshot: {
      pathTemplate: "{testDir}/{testFileName}-snapshots/{projectName}/{arg}{ext}",
      children: "deep-equal",
    },
  },
  projects: projectsFor(siteTestRun(process.env)),
  webServer: testSites.map((site) => ({
    command: `bun scripts/serve-test-site.ts ${site.name}`,
    url: site.url,
    reuseExistingServer: false,
  })),
});
