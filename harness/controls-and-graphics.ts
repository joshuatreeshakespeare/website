import { nonTextThreshold, type ForcedState, type PairOnPage, type PseudoElement } from "./color-blindness.ts";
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

export type Shape = { fill: string; stroke: string; strokeWidth: string };

export type DrawnBy = { border: BorderSides } | { outline: Line } | { shape: Shape };

// backgrounds lists the computed background colors of the element and its ancestors, nearest first.
export type GraphicOnPage = {
  selector: string;
  state?: ForcedState;
  pseudoElement?: PseudoElement;
  drawnBy: DrawnBy;
  backgrounds: string[];
};

function shapeDrawings({ fill, stroke, strokeWidth }: Shape): Drawing[] {
  return [
    ...(fill === "none" ? [] : [{ part: "fill", color: fill }]),
    ...(stroke === "none" || strokeWidth === "0px" ? [] : [{ part: "stroke", color: stroke }]),
  ];
}

function drawings({ drawnBy }: GraphicOnPage): Drawing[] {
  if ("border" in drawnBy) return visibleBorders(drawnBy.border);
  if ("outline" in drawnBy) return isDrawn(drawnBy.outline) ? [{ part: "outline", color: drawnBy.outline.color }] : [];
  return shapeDrawings(drawnBy.shape);
}

// An element's own border or outline is drawn at its edge or outside it, so the background beside it is its parent's.
export function isDrawnOutside({ pseudoElement, drawnBy }: GraphicOnPage): boolean {
  return pseudoElement === undefined && !("shape" in drawnBy);
}

function backgroundsBeside(graphic: GraphicOnPage): string[] {
  return isDrawnOutside(graphic) ? graphic.backgrounds.slice(1) : graphic.backgrounds;
}

export function graphicColorPairs(page: string, graphics: GraphicOnPage[]): PairOnPage[] {
  return graphics.flatMap((graphic) =>
    drawings(graphic).map(({ part, color }) => ({
      page,
      selector: graphic.selector,
      ...(graphic.state === undefined ? {} : { state: graphic.state }),
      ...(graphic.pseudoElement === undefined ? {} : { pseudoElement: graphic.pseudoElement }),
      part,
      pair: { foreground: hexColor(color), background: backgroundBeside(backgroundsBeside(graphic)) },
      threshold: nonTextThreshold,
    })),
  );
}
