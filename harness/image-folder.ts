import type { ScreenWidth } from "./visual-change-report.ts";

export function imageFolder(page: string, width: ScreenWidth): string {
  const name = page.replace(/^\/|\/$/g, "").replaceAll("/", "-") || "home";
  return `${width}/${name}`;
}
