import { oneOf } from "./one-of.ts";
import type { Environment } from "./required-environment.ts";
import { siteTestRuns, type SiteTestRun } from "./site-test-projects.ts";

function isSiteTestRun(run: string): run is SiteTestRun {
  return siteTestRuns.includes(run);
}

export function siteTestRun(environment: Environment): SiteTestRun {
  const run = environment.SITE_TEST_RUN ?? "Developer change";
  if (!isSiteTestRun(run)) {
    throw new Error(`SITE_TEST_RUN is "${run}", which isn't ${oneOf(siteTestRuns.map((run) => `"${run}"`))}`);
  }
  return run;
}
