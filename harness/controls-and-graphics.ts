import { hexColor, opacity } from "./culori-color-vision.ts";

// The page's canvas is white wherever no element paints a background.
const canvas = "#ffffff";

export function backgroundBeside(backgrounds: string[]): string {
  const background = backgrounds.find((color) => opacity(color) > 0);
  return background === undefined ? canvas : hexColor(background);
}

export type Line = { style: string; width: string; color: string };

const sides = ["top", "right", "bottom", "left"] as const;

export type BorderSides = Record<(typeof sides)[number], Line>;

export type Drawing = { part: string; color: string };

export function isDrawn({ style, width, color }: Line): boolean {
  return !["none", "hidden"].includes(style) && width !== "0px" && opacity(color) > 0;
}

export function visibleBorders(borderSides: BorderSides): Drawing[] {
  const drawnSides = sides.filter((side) => isDrawn(borderSides[side]));
  const sidesOfColors = Map.groupBy(drawnSides, (side) => borderSides[side].color);
  return [...sidesOfColors].map(([color, sidesOfColor]) => ({
    part: sidesOfColor.length === sides.length ? "border" : sidesOfColor.map((side) => `border-${side}`).join(" and "),
    color,
  }));
}
