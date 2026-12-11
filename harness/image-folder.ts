export function imageFolder(page: string, width: string): string {
  const name = page.replace(/^\/|\/$/g, "").replaceAll("/", "-") || "home";
  return `${width}/${name}`;
}
