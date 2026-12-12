export const forcedStates = ["hover", "focus-visible"] as const;

export type ForcedState = (typeof forcedStates)[number];

export type PseudoElement = "::before" | "::after";

// part names what a control or graphic draws in the Color pair's color, such as its border; text has none.
export type ElementOnPage = {
  page: string;
  selector: string;
  state?: ForcedState;
  pseudoElement?: PseudoElement;
  part?: string;
};

export function elementOnPageText({ page, selector, state, pseudoElement, part }: ElementOnPage): string {
  const stateText = state === undefined ? "" : `:${state}`;
  const partText = part === undefined ? "" : ` ${part}`;
  return `${page} ${selector}${stateText}${pseudoElement ?? ""}${partText}`;
}
