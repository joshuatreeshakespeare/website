import { nonTextThreshold, type PairOnPage } from "./color-blindness.ts";
import { elementOnPageText, type ElementOnPage, type ForcedState, type PseudoElement } from "./element-on-page.ts";
import { reviewUnderVisionEmulation } from "./unchecked-colors.ts";
import { colorOver, hexColor, opacity } from "./culori-color-vision.ts";

// The page's canvas is white wherever no element paints a background.
const canvas = "#ffffff";

// A layer is the computed background-color and background-image of an element painted behind a graphic.
export type Layer = { color: string; image: string };

export type Backdrop = { color: string } | "image or gradient";

// layers runs from the nearest, painted last, to the farthest; the first opaque color hides everything behind it.
export function backgroundBeside(layers: Layer[]): Backdrop {
  const opaque = layers.findIndex(({ color, image }) => image === "none" && opacity(color) === 1);
  const showing = opaque === -1 ? layers : layers.slice(0, opaque + 1);
  if (showing.some(({ image }) => image !== "none")) return "image or gradient";
  return { color: showing.reduceRight((behind, { color }) => colorOver(color, behind), canvas) };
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

// layers holds the background of the element the graphic is drawn in, and the layers painted behind that element on
// screen, nearest first.
export type GraphicOnPage = {
  selector: string;
  state?: ForcedState;
  pseudoElement?: PseudoElement;
  drawnBy: DrawnBy;
  layers: { ofElement: Layer; behind: Layer[] };
};

function shapeDrawings({ fill, stroke, strokeWidth }: Shape): Drawing[] {
  return [
    ...(fill === "none" ? [] : [{ part: "fill", color: fill }]),
    ...(stroke === "none" || strokeWidth === "0px" ? [] : [{ part: "stroke", color: stroke }]),
  ];
}

function drawings({ drawnBy }: Pick<GraphicOnPage, "drawnBy">): Drawing[] {
  if ("border" in drawnBy) return visibleBorders(drawnBy.border);
  if ("outline" in drawnBy) return isDrawn(drawnBy.outline) ? [{ part: "outline", color: drawnBy.outline.color }] : [];
  return shapeDrawings(drawnBy.shape);
}

const shapeParts = ["fill", "stroke"];

// An element's own border or outline is drawn at its edge or outside it, so the background beside it is its parent's.
export function isDrawnOutside({ part, pseudoElement }: Pick<ElementOnPage, "part" | "pseudoElement">): boolean {
  return part !== undefined && pseudoElement === undefined && !shapeParts.includes(part);
}

type DrawingOnPage = { elementOnPage: ElementOnPage; color: string; backdrop: Backdrop };

function drawingsOnPage(page: string, graphics: GraphicOnPage[]): DrawingOnPage[] {
  return graphics.flatMap(({ selector, state, pseudoElement, layers, ...graphic }) =>
    drawings(graphic).map(({ part, color }) => {
      const elementOnPage = {
        page,
        selector,
        ...(state === undefined ? {} : { state }),
        ...(pseudoElement === undefined ? {} : { pseudoElement }),
        part,
      };
      const behind = isDrawnOutside(elementOnPage) ? layers.behind : [layers.ofElement, ...layers.behind];
      return { elementOnPage, color, backdrop: backgroundBeside(behind) };
    }),
  );
}

export function graphicColorPairs(page: string, graphics: GraphicOnPage[]): PairOnPage[] {
  return drawingsOnPage(page, graphics).flatMap(({ elementOnPage, color, backdrop }) =>
    backdrop === "image or gradient"
      ? []
      : [
          {
            ...elementOnPage,
            pair: { foreground: hexColor(color), background: backdrop.color },
            threshold: nonTextThreshold,
          },
        ],
  );
}

export function graphicsOverImagesOrGradients(page: string, graphics: GraphicOnPage[]): string[] {
  return drawingsOnPage(page, graphics)
    .filter(({ backdrop }) => backdrop === "image or gradient")
    .map(
      ({ elementOnPage }) =>
        `${elementOnPageText(elementOnPage)}: drawn over a background image or gradient, which no color check measures. ` +
        reviewUnderVisionEmulation,
    );
}

// The declarations, shorthands first, any of which may set the color of a Color pair's part.
export function propertiesSettingColor(part: string | undefined): string[] {
  if (part === undefined) return ["color"];
  if (shapeParts.includes(part)) return [part];
  if (part === "outline") return ["outline", "outline-color"];
  const borderSides = part === "border" ? sides.map((side) => `border-${side}`) : part.split(" and ");
  return ["border", "border-color", ...borderSides.flatMap((side) => [side, `${side}-color`])];
}

// Shapes that only decorate, which WCAG 1.4.11 doesn't hold to 3:1.
const decorativeShapes = [
  { selector: ".site-footer", pseudoElement: "::before" },
  { selector: ".mail-send button", pseudoElement: "::before" },
  { selector: ".mail-send button", pseudoElement: "::after" },
];

export const decorativeShapeSelectors = [...new Set(decorativeShapes.map(({ selector }) => selector))];

// A pseudo-element's element, indexed among every element in document order.
export type DrawnPseudoElement = { element: number; pseudoElement: PseudoElement };

// selectorsMatched are the decorative shapes' selectors its element matches.
export type PseudoElementStyle = DrawnPseudoElement & { content: string; display: string; selectorsMatched: string[] };

function isDecorative({ pseudoElement, selectorsMatched }: PseudoElementStyle): boolean {
  return decorativeShapes.some(
    (shape) => shape.pseudoElement === pseudoElement && selectorsMatched.includes(shape.selector),
  );
}

function insertsContent({ content, display }: PseudoElementStyle): boolean {
  return !["none", "normal"].includes(content) && display !== "none";
}

export function drawnPseudoElements(styles: PseudoElementStyle[]): DrawnPseudoElement[] {
  return styles
    .filter((style) => insertsContent(style) && !isDecorative(style))
    .map(({ element, pseudoElement }) => ({ element, pseudoElement }));
}
