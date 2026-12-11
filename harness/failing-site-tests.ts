import type { JSONReport, JSONReportSuite } from "@playwright/test/reporter";

export type FailingSiteTest = { project: string; test: string };

function failingIn(suite: JSONReportSuite, path: string[]): FailingSiteTest[] {
  const suitePath = [...path, suite.title];
  const ownFailures = suite.specs.flatMap((spec) =>
    spec.tests
      .filter(({ status }) => status === "unexpected")
      .map(({ projectName }) => ({ project: projectName, test: [...suitePath, spec.title].join(" › ") })),
  );
  return [...ownFailures, ...(suite.suites ?? []).flatMap((child) => failingIn(child, suitePath))];
}

export function failingSiteTests(report: JSONReport): FailingSiteTest[] {
  return report.suites.flatMap((suite) => failingIn(suite, []));
}

export function siteTestRunErrors(report: JSONReport): string[] {
  return report.errors.map(({ message }) => String(message).replace(/\n[\s\S]*/, ""));
}
