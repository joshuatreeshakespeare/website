import { describeFrontMatterProblem, validateFrontMatter } from "../harness/front-matter.ts";
import { readFrontMatter } from "../harness/read-front-matter.ts";

const problems = Object.entries(await readFrontMatter("content")).flatMap(([page, frontMatter]) =>
  validateFrontMatter(frontMatter).map((problem) => describeFrontMatterProblem(page, problem)),
);
if (problems.length > 0) {
  console.error(problems.join("\n"));
  process.exit(1);
}
