import { browsersFor } from "../harness/site-test-projects.ts";
import { siteTestRun } from "../harness/site-test-run.ts";

console.log(browsersFor(siteTestRun(process.env)).join(" "));
