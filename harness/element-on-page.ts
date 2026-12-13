export const forcedStates = ["hover", "focus-visible"] as const;

export type ForcedState = (typeof forcedStates)[number];

export type PseudoElement = "::before" | "::after";

export const borderSides = ["top", "right", "bottom", "left"] as const;

export type BorderSide = (typeof borderSides)[number];

export type Part = "fill" | "stroke" | "outline" | { border: BorderSide[] };

// part names what a control or graphic draws in the Color pair's color, such as its border; text has none.
export type ElementOnPage = {
  page: string;
  selector: string;
  state?: ForcedState;
  pseudoElement?: PseudoElement;
  part?: Part;
};

export function elementOnPageText({ page, selector, state, pseudoElement, part }: ElementOnPage): string {
  const stateText = state === undefined ? "" : `:${state}`;
  const partName = part === undefined ? "" : ` ${partText(part)}`;
  return `${page} ${selector}${stateText}${pseudoElement ?? ""}${partName}`;
}

export function partText(part: Part): string {
  if (typeof part === "string") return part;
  if (part.border.length === borderSides.length) return "border";
  return part.border.map((side) => `border-${side}`).join(" and ");
}
