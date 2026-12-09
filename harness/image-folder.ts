import type { ScreenWidth } from "./visual-change-screens.ts";

export function imageFolder(page: string, width: ScreenWidth): string {
  const name = page.replace(/^\/|\/$/g, "").replaceAll("/", "-") || "home";
  return `${width}/${name}`;
}
