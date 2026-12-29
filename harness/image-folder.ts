export function imageFolder(page: string, screen: string): string {
  const name = page.replace(/^\/|\/$/g, "").replaceAll("/", "-") || "home";
  return `${screen}/${name}`;
}
