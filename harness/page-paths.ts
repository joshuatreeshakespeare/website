export function pagePath(filePath: string): string {
  return `/${filePath.replace(/index\.html$/, "")}`;
}

export function pagePaths(filePaths: string[]): string[] {
  return filePaths.filter((filePath) => filePath.endsWith(".html")).map(pagePath);
}

export function pageUrl(page: string, siteUrl: string | URL): string {
  return new URL(page.slice(1), siteUrl).href;
}
