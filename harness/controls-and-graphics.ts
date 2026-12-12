import { hexColor, opacity } from "./culori-color-vision.ts";

// The page's canvas is white wherever no element paints a background.
const canvas = "#ffffff";

export function backgroundBeside(backgrounds: string[]): string {
  const background = backgrounds.find((color) => opacity(color) > 0);
  return background === undefined ? canvas : hexColor(background);
}
