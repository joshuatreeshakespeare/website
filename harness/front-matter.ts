import { z } from "zod";

const text = z.string({ error: (issue) => (issue.input === undefined ? "is missing" : "should be text") });

const menu = z.union([z.string(), z.record(z.string(), z.record(z.string(), z.unknown()))], {
  error: "should name a menu or give its menu entries",
});

const frontMatterSchema = z
  .strictObject({
    title: text,
    description: text,
    image: text.optional(),
    imageAlt: text.optional(),
    menu: menu.optional(),
  })
  .refine((frontMatter) => frontMatter.image === undefined || frontMatter.imageAlt !== undefined, {
    path: ["imageAlt"],
    message: "is missing, to say what the image shows",
  });

function describeIssue(issue: z.core.$ZodIssue): string[] {
  if (issue.code === "unrecognized_keys") return issue.keys.map((key) => `${key} isn't a setting the site knows`);
  return [`${issue.path.join(".")} ${issue.message}`];
}

export function validateFrontMatter(frontMatter: unknown): string[] {
  const result = frontMatterSchema.safeParse(frontMatter);
  return result.success ? [] : result.error.issues.flatMap(describeIssue);
}

export function describeFrontMatterProblem(page: string, problem: string): string {
  return `${page}: ${problem}`;
}
