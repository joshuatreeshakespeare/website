import type { Gh } from "./gh.ts";

const marker = "<!-- performance-change-report -->\n";

export const performanceChangeReportArtifact = "performance-change-report";

export type RunArtifact = { name: string; expired: boolean };

export function performanceChangeComment(report: string): string {
  return marker + report;
}

export function isPerformanceChangeComment(body: string): boolean {
  return body.startsWith(marker);
}

export function hasPerformanceChangeReport(artifacts: readonly RunArtifact[]): boolean {
  return artifacts.some((artifact) => artifact.name === performanceChangeReportArtifact && !artifact.expired);
}

export async function readHasPerformanceChangeReport(gh: Gh, runId: string): Promise<boolean> {
  const { artifacts } = JSON.parse(
    await gh(["api", `repos/{owner}/{repo}/actions/runs/${runId}/artifacts?per_page=100`]),
  ) as { artifacts: RunArtifact[] };
  return hasPerformanceChangeReport(artifacts);
}
