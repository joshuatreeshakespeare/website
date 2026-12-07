const marker = "<!-- performance-change-report -->\n";

export function performanceChangeComment(report: string): string {
  return marker + report;
}

export function isPerformanceChangeComment(body: string): boolean {
  return body.startsWith(marker);
}
